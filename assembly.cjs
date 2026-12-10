'use strict'

const fs = require('node:fs/promises')
const path = require('node:path')
const os = require('node:os')
const crypto = require('node:crypto')
const { isUtf8 } = require('node:buffer')
const { verifyJob } = require('./assembly-verify.cjs')

const MiB = 1024 * 1024
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
// Quote both Typst string literals and single-line provenance comments safely.
const quote = value => '"' + value.replace(/["\\\x00-\x1f\x7f-\x9f\u2028\u2029]/g, c => `\\u{${c.codePointAt(0).toString(16)}}`) + '"'

function relative(value) {
  if (typeof value !== 'string' || !value || /[\\:\x00-\x1f]/.test(value) || value.split('/').some(x => !x || x === '.' || x === '..')) {
    throw new Error(`Expected a project-relative file path: ${value}`)
  }
  return value
}

async function readBounded(root, file, budget) {
  const realRoot = await fs.realpath(root)
  const target = path.join(realRoot, relative(file))
  if (await fs.realpath(target) !== target) throw new Error(`Symbolic link in input: ${file}`)
  const fd = await fs.open(target, 'r')
  try {
    const stat = await fd.stat()
    if (!stat.isFile() || stat.size > 64 * MiB || stat.size > budget.remaining) throw new Error(`Input size or type unsupported: ${file}`)
    budget.remaining -= stat.size
    const bytes = await fd.readFile()
    if (bytes.length !== stat.size) throw new Error(`File changed during snapshot: ${file}`)
    return bytes
  } finally { await fd.close() }
}

async function put(root, file, data) {
  const target = path.join(root, relative(file))
  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(target, data, { flag: 'wx' })
}

function packageLocation(file) {
  if (!path.isAbsolute(file)) return null
  const home = os.homedir()
  const base = [process.env.TYPST_PACKAGE_PATH, process.env.TYPST_PACKAGE_CACHE_PATH,
    path.join(home, 'Library', 'Caches', 'typst', 'packages'), path.join(home, 'Library', 'Application Support', 'typst', 'packages'),
    path.join(process.env.XDG_CACHE_HOME || path.join(home, '.cache'), 'typst', 'packages'),
    path.join(process.env.XDG_DATA_HOME || path.join(home, '.local/share'), 'typst', 'packages'),
    ...[process.env.APPDATA, process.env.LOCALAPPDATA].filter(Boolean).map(x => path.join(x, 'typst', 'packages'))]
  for (const root of base.filter(Boolean)) {
    const rel = path.relative(root, file).split(path.sep).join('/')
    if (/^[a-z][\w-]*\/[a-z][\w-]*\/\d+\.\d+\.\d+(?:-[\w.-]+)?\/.+/i.test(rel)) return { root, rel: relative(rel) }
  }
  return null
}

// Keep the tagged raw element as the editable, queryable literal. Only its
// typesetting changes. Long tokens can wrap; very long bodies flow to more pages.
const textPageLayout = String.raw`
#let composer-text-page(body, end-label) = page(width: 720pt, height: 405pt,
  margin: 36pt, header: none, footer: none, numbering: none, fill: white)[
  #set text(fill: black, hyphenate: false, ligatures: false)
  #set par(leading: 0.5em, justify: false)
  #show raw: set text(font: "New Computer Modern", size: 1em)
  #show raw.line: line => text(line.text.replace(regex("[!-~]{36,}"),
    word => word.text.clusters().chunks(16).map(chunk => chunk.join("")).join("\u{200b}")))
  #context {
    let sized(size) = { set text(size: size); body }
    let size = (30pt, 26pt, 22pt, 18pt, 16pt).find(size =>
      measure(sized(size), width: 648pt).height <= 331pt)
    if size != none {
      sized(size)
    } else if measure(sized(16pt), width: 312pt).height <= 650pt {
      columns(2, gutter: 24pt, sized(16pt))
    } else {
      sized(16pt)
    }
  }
  #metadata(none)#end-label
]
`

function agentPrompt({ output }) {
  return `Finish the attached main.typ in place in the job directory ${JSON.stringify(path.resolve(output))}. It contains the selected source passages in rough form. The second attachment, composition.json, is the exact saved composition. Its draft.items fixes the target order, including duplicates. manifest.json maps each item ID and source revision to its frozen source files, original byte anchor and reference stages.

Compile main.typ in this directory with the recorded Typst engine, --root . and --package-path packages. Use the source fonts from the frozen project or original environment. If the project needs font search paths, set TYPST_FONT_PATHS for compilation and verification. Repair the compilation in main.typ: recover setup, theme rules, fonts, macros, relative imports and assets from snapshots/ as needed. Resolve each TODO locator from its frozen source and indicated original pages. Keep every selected slide editable in main.typ and preserve its original theme, aspect ratio, equations, notes and animation stages. Reference SVGs are for comparison only.

For every text item keep its exact input (including whitespace, punctuation and literal Typst markup) in its requested position, including empty or repeated entries. Never abridge, rewrite or summarize its text. Keep the labeled raw body and its end marker when adjusting the typography. Keep short and medium entries on one slide; very long entries may flow across consecutive pages for readability. Keep them separate from source slide stages.

Run node verify.cjs. Inspect its independent report, repair discrepancies in target order and rerun verification. Preserve composition.json, manifest.json, snapshots, pinned packages and reference SVGs, and the verification script. Work within this job directory. Return the project, PDF and report paths and the verification status; identify any unresolved items, missing fonts or visual differences.`
}

// Keep one verified copy of the project's source tree and its pinned package inputs.
async function freezeSource(job, id, sourceId, deck, renderDir) {
  const { output, budget, packages, warnings } = job
  const entry = relative(deck.entry), snapshotDir = `snapshots/${id}`
  const snapshot = path.join(renderDir, 'sources')
  if (await fs.realpath(snapshot) !== snapshot) throw new Error(`Invalid source snapshot root for ${entry}`)
  const files = new Map(), external = []
  if (!Array.isArray(deck.dependencies) || deck.dependencies.length > 5000) throw new Error('Missing or excessive dependency list')
  for (const dep of deck.dependencies) {
    let root, rel, dest
    const loc = dep.kind === 'package' && packageLocation(dep.path)
    if (dep.kind === 'project') {
      root = snapshot; rel = relative(dep.path); dest = `${snapshotDir}/${rel}`
    } else if (loc) {
      root = loc.root; rel = loc.rel; dest = `packages/${rel}`
      if (packages.has(dest)) {
        if (packages.get(dest) === dep.sha256) continue
        dest = `package-variants/${id}/${rel}`
        warnings.push(`${id}: conflicting bytes for pinned package ${rel}. Its verified alternative is in ${dest}.`)
      }
    } else if (dep.kind === 'external' || dep.kind === 'package') {
      external.push({ name: path.basename(dep.path), origin: dep.path, sha256: dep.sha256 })
      continue
    } else throw new Error(`Unknown dependency category: ${dep.kind}`)
    const bytes = await readBounded(root, rel, budget)
    if (hash(bytes) !== dep.sha256) throw new Error(`Frozen dependency hash mismatch: ${rel}`)
    await put(output, dest, bytes)
    if (loc) packages.set(dest, dep.sha256)
    else files.set(rel, { path: rel, sha256: dep.sha256 })
  }
  if (!files.has(entry)) throw new Error(`Entry absent from frozen dependency list: ${entry}`)
  if (external.length) warnings.push(`${id}: ${external.length} external dependencies are recorded in the manifest and require the originating environment.`)
  return { files, references: new Map(), meta: { id, sourceId, origin: deck.root, entry, snapshotDir, revision: deck.revision, engine: deck.engine, files: [...files.values()], external } }
}

async function stagesFor(job, source, slide, renderDir) {
  const stages = []
  for (const stage of slide.stages) {
    if (!Number.isSafeInteger(stage.page) || stage.page <= 0 || !/\.svg$/i.test(stage.svg)) throw new Error(`Invalid reference stage in ${slide.id}`)
    let ref = source.references.get(stage.page)
    if (!ref) {
      const bytes = await readBounded(renderDir, relative(stage.svg), job.budget)
      const sha256 = hash(bytes)
      if (stage.sha256 && stage.sha256 !== sha256) throw new Error(`Reference hash mismatch for ${source.meta.id} page ${stage.page}`)
      if (!/<svg[\s>]/.test(bytes.subarray(0, 2048).toString('utf8'))) throw new Error(`Invalid SVG for original page ${stage.page}`)
      const reference = `references/${source.meta.id}/page-${stage.page}.svg`
      await put(job.output, reference, bytes)
      ref = { sourcePage: stage.page, reference, sha256 }
      source.references.set(stage.page, ref)
    } else if (stage.sha256 && ref.sha256 !== stage.sha256) throw new Error(`Inconsistent hashes for ${source.meta.id} page ${stage.page}`)
    stages.push({ stage: stages.length + 1, ...ref })
  }
  return stages
}

// Byte offsets are recorded by the renderer against UTF-8 snapshot files. Do not
// infer declarations, slide boundaries or wrappers when assembling a rough draft.
async function passage(output, source, anchor, prefix = false) {
  if (!anchor || !source.files.has(anchor.file)) return null
  const { startByte, endByte } = anchor
  if (!Number.isSafeInteger(startByte) || !Number.isSafeInteger(endByte) || startByte < 0 || endByte <= startByte) return null
  const snapshotFile = `${source.meta.snapshotDir}/${anchor.file}`
  const bytes = await fs.readFile(path.join(output, snapshotFile))
  if (endByte > bytes.length) return null
  const segment = bytes.subarray(startByte, endByte)
  if (!isUtf8(segment)) return null
  return { snapshotFile, text: (prefix ? bytes.subarray(0, startByte) : segment).toString('utf8') }
}

async function prepareJob({ output, title, items, composition }) {
  if (!Array.isArray(items) || !items.length || items.length > 500) throw new Error('A job must contain 1–500 selected slides')
  const selected = composition?.draft?.items
  if (!composition?.schema || !Number.isSafeInteger(composition.revision) || !Array.isArray(selected) || selected.length !== items.length) throw new Error('Expected the frozen stored composition for these selections')
  if (!(await fs.lstat(output)).isDirectory() || (await fs.readdir(output)).length) throw new Error('Expected an existing empty job directory')
  output = await fs.realpath(output)
  const job = { output, budget: { remaining: 384 * MiB }, packages: new Map(), warnings: [] }
  const sources = new Map(), selections = [], seen = new Set()
  const main = [`#set document(title: ${quote(String(title || 'Typst presentation'))})\n`]
  const hasTextPages = selected.some(item => item.kind === 'text')
  if (hasTextPages) main.push(textPageLayout)
  let totalStages = 0, mainBytes = Buffer.byteLength(main.join(''))
  function append(block) {
    mainBytes += Buffer.byteLength(block)
    if (mainBytes > 64 * MiB) throw new Error('Combined main.typ exceeds the verifier’s 64 MiB input limit')
    main.push(block)
  }
  await fs.mkdir(path.join(output, 'packages'))
  for (const [i, item] of items.entries()) {
    const { deck } = item, selection = selected[i], index = i + 1
    if (!selection?.id || seen.has(selection.id)) throw new Error(`Invalid composition item ${index}`)
    seen.add(selection.id)
    if (selection.kind === 'text') {
      if (item.kind !== 'text' || item.id !== selection.id || typeof item.text !== 'string' || item.text !== selection.text) throw new Error(`Frozen text mismatch at item ${index}`)
      // Leave actual line breaks in the editable Typst string. Escape each line as data.
      const literal = item.text.split('\n').map(line => quote(line).slice(1, -1)).join('\n')
      append(`\n// Target ${index} · text item ${quote(item.id)}\n#composer-text-page([#raw("${literal}", block: true)<composer-text-${index}>], <composer-end-${index}>)\n`)
      selections.push({ index, kind: 'text', compositionItemId: item.id, body: 'main.typ', stages: [] })
      if (++totalStages > 2000) throw new Error('A job exceeds the 2000 stage limit')
      continue
    }
    const slide = deck?.slides.find(s => s.id === selection.slideId)
    if (!slide || item.slide?.id !== selection.slideId || deck.revision !== selection.revision || !selection.sourceId) throw new Error(`Frozen composition mismatch at item ${index}`)
    if (!Array.isArray(slide.stages) || !slide.stages.length) throw new Error(`Missing reference stages for item ${index}`)
    totalStages += slide.stages.length
    if (totalStages > 2000) throw new Error('A job exceeds the 2000 rendered stage limit')
    const renderDir = await fs.realpath(item.renderDir)
    const key = JSON.stringify([selection.sourceId, selection.revision])
    if (!sources.has(key)) sources.set(key, await freezeSource(job, `source-${sources.size + 1}`, selection.sourceId, deck, renderDir))
    const source = sources.get(key)
    const first = deck.slides[0]
    // A document-wide theme (for example Touying) would wrap a following text page
    // as a source slide. Scope each contiguous source run in a mixed composition.
    const sameSource = other => other?.sourceId === selection.sourceId && other.revision === selection.revision
    const beginsRun = !sameSource(selected[i - 1])
    if (hasTextPages && beginsRun) append('\n#[\n')
    if ((hasTextPages ? beginsRun : i === 0) && first.stages[0]?.page === 1 && first.anchor?.file === deck.entry) {
      const earliest = deck.slides.reduce((anchor, { anchor: next }) =>
        next?.file === deck.entry && next.startByte < anchor.startByte ? next : anchor, first.anchor)
      const prefix = await passage(output, source, earliest, true)
      if (prefix?.text) {
        const setup = `\n// Preamble from ${quote(prefix.snapshotFile)} · UTF-8 bytes [0, ${earliest.startByte})\n${prefix.text}\n`
        append(setup)
      }
    }
    const stages = await stagesFor(job, source, slide, renderDir)
    const original = await passage(output, source, slide.anchor)
    const snapshotFile = original?.snapshotFile || `${source.meta.snapshotDir}/${source.meta.entry}`
    let text = original?.text
    let location = original && `UTF-8 bytes [${slide.anchor.startByte}, ${slide.anchor.endByte})`
    if (!original && deck.slides.length === 1 && stages.length === 1) {
      text = await fs.readFile(path.join(output, snapshotFile), 'utf8')
      location = 'complete entry for this single-page source'
    }
    const locator = `Target ${index} · item ${quote(selection.id)} · source ${source.meta.id} · slide ${quote(slide.id)} · pages ${stages.map(s => s.sourcePage).join(', ')}`
    const stub = `Reconstruct target ${index} from ${snapshotFile} (source page ${stages[0].sourcePage}).`
    if (text === undefined) job.warnings.push(stub)
    const block = `\n// ${locator}\n// ${quote(snapshotFile)} · ${location || 'TODO: locate the selected page in this frozen project'}\n${text ?? `#panic(${quote(stub)})`}\n`
    append(block)
    if (hasTextPages && !sameSource(selected[i + 1])) append('\n]\n')
    // Keep legacy report readers pointing at the actual editable file.
    selections.push({ index, compositionItemId: selection.id, source: source.meta.id, sourceId: selection.sourceId, revision: selection.revision,
      slideId: slide.id, title: slide.title, mapping: slide.mapping, anchor: slide.anchor ?? null, snapshotFile,
      wrapper: 'main.typ', body: 'main.typ', mode: text === undefined ? 'needs-reconstruction' : 'editable', stages })
  }
  const frozen = JSON.stringify(composition, null, 2) + '\n'
  const manifest = { version: 1, entry: 'main.typ', title: String(title || 'Typst presentation'), composition: 'composition.json', compositionSha256: hash(frozen),
    sources: [...sources.values()].map(s => s.meta), packages: Object.fromEntries(job.packages), items: selections, warnings: job.warnings }
  await put(output, 'composition.json', frozen)
  await put(output, 'main.typ', main.join(''))
  await put(output, 'manifest.json', JSON.stringify(manifest, null, 2) + '\n')
  await put(output, 'verify.cjs', await fs.readFile(path.join(__dirname, 'assembly-verify.cjs')))
  return { output, entry: 'main.typ', composition: 'composition.json', manifest: 'manifest.json', warnings: job.warnings, slides: selections.length, stages: totalStages }
}

module.exports = { prepareJob, verifyJob, agentPrompt }
