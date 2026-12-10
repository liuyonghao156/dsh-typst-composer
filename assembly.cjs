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

// An explicit page retains empty entries. Unboxed markup can flow across pages,
// including user-specified page breaks, with physical locations on both ends.
const textPageLayout = `
#let composer-text-page(start-label, end-label, auto-fit: true, body) = page(width: 720pt, height: 405pt,
  margin: 36pt, header: none, footer: none, numbering: none, fill: white)[
  #set text(size: 22pt, fill: black)
  #set par(leading: 0.5em, justify: false)
  #metadata(none)#start-label
  #if auto-fit {
    context {
      let sized(size) = { set text(size: size); body }
      let size = (30pt, 26pt, 22pt, 18pt, 16pt).find(s => measure(sized(s), width: 648pt).height <= 331pt)
      if size != none { sized(size) }
      else if measure(sized(16pt), width: 312pt).height <= 650pt { columns(2, gutter: 24pt, sized(16pt)) }
      else { sized(16pt) }
    }
  } else { body }
  #metadata(none)#end-label
]
`

function agentPrompt({ output }) {
  return `Finish the current editable main.typ in ${JSON.stringify(path.resolve(output))}. Follow composition.json in target order, including duplicates, empty pages and all reveals. Preserve authored Typst markup exactly between its comments and retain the start/end labels. For each distinct source/theme, check the prepared scoped setup once against its frozen entry and section. Follow transitive imports only for missing or conflicting definitions. Keep theme rules, fonts, macros, page settings, counters and notes in their source scope. Only document metadata is global. Resolve TODOs using the source pages in manifest.json.\n\nRun node verify.cjs to compile and check physical page count and text. Skip visual inspection. Fix only reported issues, rerunning that command as needed. For invalid authored markup, stop and report the text item number and diagnostic. Preserve frozen inputs and the verifier. Give a brief outcome.`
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
  return { files, documents: new Map(), meta: { id, sourceId, origin: deck.root, entry, snapshotDir, revision: deck.revision, engine: deck.engine, files: [...files.values()], external } }
}

function stagesFor(slide) {
  return slide.stages.map((stage, i) => {
    if (!Number.isSafeInteger(stage.page) || stage.page <= 0 || (i && stage.page !== slide.stages[i - 1].page + 1)) throw new Error(`Invalid physical stage in ${slide.id}`)
    if (stage.sha256 !== undefined && !/^[a-f0-9]{64}$/.test(stage.sha256)) throw new Error(`Invalid stage digest in ${slide.id}`)
    return { stage: i + 1, sourcePage: stage.page, ...(stage.sha256 && { sha256: stage.sha256 }) }
  })
}

function projectPath(source, file, literal) {
  if (literal.startsWith('@') || /[\\:\x00-\x1f]/.test(literal)) return null
  const target = path.posix.normalize(literal.startsWith('/') ? literal.slice(1) : path.posix.join(path.posix.dirname(file), literal))
  return source.files.has(target) ? target : null
}

// Only rebase literal file arguments that resolve to a verified project input.
// Imported modules stay in their original directories, with their relative imports intact.
function relocate(text, source, file) {
  const literals = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|(`+)[\s\S]*?\1|\\[\s\S]|"(?:\\[\s\S]|[^"\\])*"|((?:\b(?:import|include)\s+|\b(?:image|read|csv|json|yaml|toml|xml|cbor|bibliography)\s*\(\s*))"([^"\n\\]+)"/g
  return text.replace(literals, (match, rawFence, call, literal) => {
    const target = call && projectPath(source, file, literal)
    // main.typ sits beside snapshots, even when an editor opens a larger workspace.
    return target ? call + quote(`${source.meta.snapshotDir}/${target}`) : match
  })
}

// Read standalone declarations from the gaps between renderer-proven slide calls.
// An unfamiliar top-level expression ends the scan of that gap. Its frozen source
// is available to the editing agent without pulling an unselected slide into main.
function collectSetup(gap, firstByte, declarations) {
  const trivia = /(?:\s+|\/\/[^\n]*|\/\*[\s\S]*?\*\/)+/y
  const directive = /#(?:let|set|show|import|include)\b/y
  const tokens = /\\[\s\S]|\/\/[^\n]*|\/\*[\s\S]*?\*\/|(`+)[\s\S]*?\1|"(?:\\[\s\S]|[^"\\])*"|[;\n()[\]{}]/g
  let byteOffset = firstByte
  for (let pos = 0; pos < gap.length;) {
    trivia.lastIndex = pos
    const prefix = trivia.exec(gap)
    if (prefix) { pos = trivia.lastIndex; byteOffset += Buffer.byteLength(prefix[0]) }
    directive.lastIndex = pos
    if (!directive.exec(gap)) break
    tokens.lastIndex = directive.lastIndex
    const stack = []
    let token, end = gap.length
    while ((token = tokens.exec(gap))) {
      const [value] = token
      if (!stack.length && (value === '\n' || value === ';')) {
        end = value === ';' ? tokens.lastIndex : token.index
        break
      }
      if (value === stack.at(-1)) stack.pop()
      else if (value === '[') stack.push(']')
      else if (stack.at(-1) !== ']' && value === '(') stack.push(')')
      else if (stack.at(-1) !== ']' && value === '{') stack.push('}')
    }
    if (stack.length) break
    const text = gap.slice(pos, end)
    declarations.push({ offset: byteOffset, text })
    byteOffset += Buffer.byteLength(text)
    pos = end
  }
}

async function documentFor(output, source, deck, file) {
  if (source.documents.has(file)) return source.documents.get(file)
  const bytes = await fs.readFile(path.join(output, source.meta.snapshotDir, relative(file)))
  const anchors = deck.slides.map(s => s.anchor).filter(a => a?.file === file && Number.isSafeInteger(a.startByte) &&
    Number.isSafeInteger(a.endByte) && a.startByte >= 0 && a.startByte < a.endByte && a.endByte <= bytes.length).sort((a, b) => a.startByte - b.startByte)
  const setup = []
  let start = 0
  for (const { startByte, endByte } of anchors) {
    if (startByte < start) continue
    collectSetup(bytes.toString('utf8', start, startByte), start, setup)
    start = endByte
  }
  collectSetup(bytes.toString('utf8', start), start, setup)
  const document = { bytes, setup, firstSlide: anchors[0]?.startByte ?? bytes.length }
  source.documents.set(file, document)
  return document
}

function localSetup(document, until, source, file) {
  // PDF title, author, date, etc. apply to the document as a whole. The composed
  // document owns that metadata. Page, font and show rules belong to their source.
  return document.setup.filter(d => d.offset < until && !/^#(?:set\s+document\b|include\b)/.test(d.text))
    .map(d => relocate(d.text, source, file)).join('\n')
}

async function materialFor(output, source, deck, slide) {
  const { entry } = source.meta
  const root = await documentFor(output, source, deck, entry)
  const anchor = slide.anchor
  if (!anchor || !source.files.has(anchor.file)) {
    if (deck.slides.length === 1 && slide.stages.length === 1) {
      let after = 0
      const parts = []
      for (const { text, offset } of root.setup) {
        if (!/^#set\s+document\b/.test(text)) continue
        parts.push(root.bytes.toString('utf8', after, offset))
        after = offset + Buffer.byteLength(text)
      }
      parts.push(root.bytes.toString('utf8', after))
      return { setup: '', text: relocate(parts.join(''), source, entry), file: entry, location: 'complete single-page source' }
    }
    return { setup: localSetup(root, root.firstSlide, source, entry), file: entry }
  }
  const file = anchor.file, { startByte, endByte } = anchor
  const doc = await documentFor(output, source, deck, file)
  if (!Number.isSafeInteger(startByte) || !Number.isSafeInteger(endByte) || startByte < 0 || endByte <= startByte || endByte > doc.bytes.length) return { setup: '', file }
  const body = doc.bytes.subarray(startByte, endByte)
  if (!isUtf8(body)) return { setup: '', file }
  const settings = []
  if (file !== entry) {
    const include = root.setup.find(d => {
      const literal = /^#include\s+"([^"\\\n]+)"/.exec(d.text)?.[1]
      return literal && projectPath(source, entry, literal) === file
    })
    settings.push(localSetup(root, include?.offset ?? root.firstSlide, source, entry))
    if (!include) settings.push(`// TODO: Check how ${quote(entry)} includes ${quote(file)} and recover any intermediate setup.`)
  }
  settings.push(localSetup(doc, startByte, source, file))
  return { setup: settings.filter(Boolean).join('\n'), file, text: relocate(body.toString('utf8'), source, file), location: `UTF-8 bytes [${startByte}, ${endByte})` }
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
  // Include every saved item and source revision in the namespace. A delimiter
  // copied from an earlier draft (even into another item) cannot frame this one.
  const frozen = JSON.stringify(composition, null, 2) + '\n'
  const compositionSha256 = hash(frozen)
  if (selected.some(item => item?.kind === 'text')) main.push(textPageLayout)
  let run = null, totalStages = 0, mainBytes = Buffer.byteLength(main.join(''))
  function append(block) {
    mainBytes += Buffer.byteLength(block)
    if (mainBytes > 64 * MiB) throw new Error('Combined main.typ exceeds the verifier’s 64 MiB input limit')
    main.push(block)
  }
  await fs.mkdir(path.join(output, 'packages'))
  for (const [i, item] of items.entries()) {
    const { deck } = item, selection = selected[i], index = i + 1
    if (typeof selection?.id !== 'string' || !selection.id || seen.has(selection.id)) throw new Error(`Invalid composition item ${index}`)
    seen.add(selection.id)
    if (selection.kind === 'text') {
      if (item.kind !== 'text' || item.id !== selection.id || typeof item.text !== 'string' || item.text !== selection.text) throw new Error(`Frozen text mismatch at item ${index}`)
      if (!item.text.isWellFormed()) throw new Error(`Text item ${index} contains an unpaired UTF-16 surrogate`)
      if (run) { append('\n]\n'); run = null }
      const textMarker = hash(JSON.stringify([compositionSha256, item.id]))
      // Typst cannot measure page breaks or page rules inside a container. Leave
      // executable markup on the normal page flow, where its macros can use both.
      const fitOption = item.text.includes('#') ? ', auto-fit: false' : ''
      append(`\n// Target ${index} · text item ${quote(item.id)}\n#composer-text-page(<composer-start-${index}>, <composer-end-${index}>${fitOption})[\n// composer-text-begin ${textMarker}\n${item.text}\n// composer-text-end ${textMarker}\n]\n`)
      selections.push({ index, kind: 'text', compositionItemId: item.id, textMarker, body: 'main.typ', stages: [] })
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
    const stages = stagesFor(slide)
    const { setup, file, text, location } = await materialFor(output, source, deck, slide)
    const snapshotFile = `${source.meta.snapshotDir}/${file}`
    // Reuse a theme only while both the source and its effective declarations
    // match. Put the break outside the theme so it cannot become a Touying slide.
    if (!slide.anchor || run?.source !== source || run.file !== file || run.setup !== setup) {
      if (run) append('\n]\n')
      if (i) append('\n#pagebreak(weak: true)\n')
      append(`\n// Scoped setup for ${quote(snapshotFile)}\n#[\n${setup}\n`)
      run = { source, file, setup }
    }
    const locator = `Target ${index} · item ${quote(selection.id)} · source ${source.meta.id} · slide ${quote(slide.id)} · pages ${stages.map(s => s.sourcePage).join(', ')}`
    const stub = `Reconstruct target ${index} from ${snapshotFile} (source page ${stages[0].sourcePage}).`
    if (text === undefined) job.warnings.push(stub)
    const block = `\n// ${locator}\n// ${quote(snapshotFile)} · ${location || 'TODO: locate the selected page in this frozen project'}\n${text ?? `#panic(${quote(stub)})`}\n`
    append(block)
    // Keep legacy report readers pointing at the actual editable file.
    selections.push({ index, compositionItemId: selection.id, source: source.meta.id, sourceId: selection.sourceId, revision: selection.revision,
      slideId: slide.id, title: slide.title, mapping: slide.mapping, anchor: slide.anchor ?? null, snapshotFile,
      wrapper: 'main.typ', body: 'main.typ', mode: text === undefined ? 'needs-reconstruction' : 'editable', stages })
  }
  if (run) append('\n]\n')
  const manifest = { version: 2, entry: 'main.typ', title: String(title || 'Typst presentation'), composition: 'composition.json', compositionSha256,
    sources: [...sources.values()].map(s => s.meta), packages: Object.fromEntries(job.packages), items: selections, warnings: job.warnings }
  await put(output, 'composition.json', frozen)
  await put(output, 'main.typ', main.join(''))
  await put(output, 'manifest.json', JSON.stringify(manifest, null, 2) + '\n')
  await put(output, 'verify.cjs', await fs.readFile(path.join(__dirname, 'assembly-verify.cjs')))
  return { output, entry: 'main.typ', composition: 'composition.json', manifest: 'manifest.json', warnings: job.warnings, slides: selections.length, stages: totalStages }
}

module.exports = { prepareJob, verifyJob, agentPrompt }
