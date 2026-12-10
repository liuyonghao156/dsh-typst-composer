'use strict'

// This file is also copied verbatim to a job as its independent CLI verifier.
const fs = require('node:fs/promises')
const path = require('node:path')
const crypto = require('node:crypto')
const zlib = require('node:zlib')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const exec = promisify(execFile)
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex')

async function input(output, rel, limit = 64 * 1024 * 1024) {
  if (typeof rel !== 'string' || /[\\:\x00-\x1f]/.test(rel) || rel.split('/').some(x => !x || x === '.' || x === '..')) throw new Error(`Invalid job path: ${rel}`)
  const file = path.join(output, rel)
  const stat = await fs.lstat(file)
  if (!stat.isFile() || stat.size > limit || await fs.realpath(file) !== file) throw new Error(`Invalid job file: ${rel}`)
  return fs.readFile(file)
}

async function typst(args, cwd) {
  const bins = process.platform === 'darwin' ? ['typst', '/opt/homebrew/bin/typst', '/usr/local/bin/typst'] : ['typst']
  for (const bin of bins) {
    try { return await exec(bin, args, { cwd, timeout: 180000, maxBuffer: 2 * 1024 * 1024, windowsHide: true }) }
    catch (e) { if (e.code !== 'ENOENT') throw new Error((e.stderr || e.message).slice(-12000)) }
  }
  throw new Error('Typst CLI is unavailable. Install the engine version recorded in manifest.json.')
}

// Typst's RGB/RGBA 8-bit PNGs use the five standard adaptive row filters.
function pixels(png) {
  const width = png.readUInt32BE(16), height = png.readUInt32BE(20)
  const channels = ({ 2: 3, 6: 4 })[png[25]], compressed = []
  if (!channels || png[24] !== 8 || png[28] !== 0 || width * height > 16000000) throw new Error('Unsupported comparison raster format or size')
  for (let p = 8; p + 12 <= png.length;) {
    const n = png.readUInt32BE(p)
    if (png.toString('ascii', p + 4, p + 8) === 'IDAT') compressed.push(png.subarray(p + 8, p + 8 + n))
    p += n + 12
  }
  const stride = width * channels, raw = zlib.inflateSync(Buffer.concat(compressed), { maxOutputLength: (stride + 1) * height })
  if (raw.length !== (stride + 1) * height) throw new Error('Incomplete comparison raster')
  const decoded = Buffer.alloc(stride * height)
  for (let y = 0, src = 0, dst = 0; y < height; y++) {
    const filter = raw[src++]
    if (filter > 4) throw new Error('Unknown PNG filter')
    for (let x = 0; x < stride; x++, dst++, src++) {
      const left = x >= channels ? decoded[dst - channels] : 0
      const above = y ? decoded[dst - stride] : 0
      let prediction = 0
      if (filter === 1) prediction = left
      if (filter === 2) prediction = above
      if (filter === 3) prediction = (left + above) >>> 1
      if (filter === 4) {
        const diagonal = y && x >= channels ? decoded[dst - stride - channels] : 0
        const p = left + above - diagonal, a = Math.abs(p - left), b = Math.abs(p - above), c = Math.abs(p - diagonal)
        prediction = a <= b && a <= c ? left : b <= c ? above : diagonal
      }
      decoded[dst] = raw[src] + prediction
    }
  }
  return { width, height, channels, decoded }
}

function compareRaster(a, b) {
  if (a.equals(b)) return { match: true, method: 'raster', changedPixels: 0 }
  const ref = pixels(a), act = pixels(b)
  if (ref.width !== act.width || ref.height !== act.height) return { match: false, reason: 'raster-size', expectedSize: [ref.width, ref.height], actualSize: [act.width, act.height] }
  let changed = 0, x0 = ref.width, x1 = -1, y0 = ref.height, y1 = -1
  for (let i = 0; i < ref.width * ref.height; i++) {
    let differs = false
    for (let c = 0; c < 4; c++) {
      const a = c < ref.channels ? ref.decoded[i * ref.channels + c] : 255
      const b = c < act.channels ? act.decoded[i * act.channels + c] : 255
      if (a !== b) { differs = true; break }
    }
    if (!differs) continue
    const x = i % ref.width, y = Math.floor(i / ref.width)
    x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); changed++
  }
  return { match: changed === 0, method: 'raster', changedPixels: changed, size: [ref.width, ref.height], bounds: changed ? [x0, y0, x1, y1] : null }
}

function geometry(bytes) {
  const tag = bytes.toString('utf8', 0, 8192).match(/<svg\b[^>]*>/)?.[0] || ''
  return ['width', 'height', 'viewBox'].map(k => tag.match(new RegExp(`\\b${k}="([^"]+)"`))?.[1] || '').join('|')
}

// Query the labeled, laid-out raw body itself. Comparing inside Typst keeps long
// paragraphs out of the query output and includes exact whitespace and line ends.
async function textRanges(output, build, items, composition) {
  const checks = items.filter(item => item.kind === 'text')
  if (!checks.length) return new Map()
  const indices = checks.map(item => item.index)
  if (indices.some(i => !Number.isSafeInteger(i) || i < 1 || i > items.length)) throw new Error('Invalid text item index')
  const query = `#include "/main.typ"
#context {
  let items = json("/composition.json").draft.items
  let results = (${indices.join(',')},).map(i => {
    let bodies = query(label("composer-text-" + str(i)))
    let ends = query(label("composer-end-" + str(i)))
    let body = bodies.at(0, default: none)
    (index: i, literal: bodies.len() == 1 and body.func() == raw and body.text == items.at(i - 1).text,
     first: if body != none { body.location().page() }, last: if ends.len() == 1 { ends.first().location().page() })
  })
  [#metadata(results)<composer-verification-text>]
}`
  const file = `${build}/query-text.typ`
  await fs.writeFile(path.join(output, file), query, { flag: 'wx' })
  const { stdout } = await typst(['query', '--root', '.', '--package-path', 'packages', '--package-cache-path', `${build}/cache`, file, '<composer-verification-text>', '--field', 'value', '--one'], output)
  const ranges = new Map(JSON.parse(stdout).map(row => [row.index, row]))
  for (const item of checks) {
    const frozen = composition?.draft?.items[item.index - 1]
    if (frozen?.kind !== 'text' || frozen.id !== item.compositionItemId || typeof frozen.text !== 'string' || !ranges.has(item.index)) throw new Error(`Missing frozen text for item ${item.index}`)
  }
  return ranges
}

// Prefer text from the actual final PDF when the local system can extract it.
// Layout can introduce wrapping, ligatures or soft breaks. The separate raw
// check above holds every original space and newline to exact equality.
async function pdfPageText(pdf) {
  const options = { timeout: 60000, maxBuffer: 32 * 1024 * 1024 }
  try {
    const { stdout } = await exec('pdftotext', ['-raw', '-enc', 'UTF-8', pdf, '-'], options)
    return stdout.split('\f')
  } catch { /* PDFKit also ships with macOS, including machines without Poppler. */ }
  if (process.platform !== 'darwin') return null
  const reader = 'ObjC.import("PDFKit");function run(a){const d=$.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));return JSON.stringify(Array.from({length:Number(d.pageCount)},(_,i)=>ObjC.unwrap(d.pageAtIndex(i).string)||""))}'
  try { return JSON.parse((await exec('/usr/bin/osascript', ['-l', 'JavaScript', '-e', reader, pdf], options)).stdout) }
  catch { return null }
}

const visibleText = text => text.normalize('NFKC').replace(/[\s\u00ad\u200b\u202a-\u202e\u2066-\u2069]/gu, '')

async function verifyJob({ output }) {
  let build, pdf = null, engine, stages = []
  try {
    output = await fs.realpath(output)
    const manifest = JSON.parse(await input(output, 'manifest.json', 8 * 1024 * 1024))
    if (manifest.version !== 1 || !Array.isArray(manifest.items) || manifest.items.length > 500 || !manifest.items.length) throw new Error('Invalid job manifest')
    build = path.basename(await fs.mkdtemp(path.join(output, 'check-')))
    // Older jobs store wrapper/body paths and have no separate frozen composition.
    let composition
    if (manifest.composition) {
      const bytes = await input(output, manifest.composition)
      if (sha(bytes) !== manifest.compositionSha256) throw new Error('Frozen composition changed')
      composition = JSON.parse(bytes)
    }
    const selected = composition?.draft?.items
    if (selected?.some(item => item.kind === 'text') && (selected.length !== manifest.items.length || selected.some((row, i) => {
      const item = manifest.items[i]
      return row.id !== item.compositionItemId || item.index !== i + 1 || (row.kind === 'text') !== (item.kind === 'text')
    }))) throw new Error('Manifest item order differs from the frozen composition')
    const sourceStages = manifest.items.filter(item => item.kind !== 'text').flatMap(item => item.stages)
    const textCount = manifest.items.filter(item => item.kind === 'text').length
    if (sourceStages.length + textCount === 0 || sourceStages.length + textCount > 2000) throw new Error('Invalid stage count')
    for (const source of manifest.sources) {
      for (const f of source.files) if (sha(await input(output, `snapshots/${source.id}/${f.path}`)) !== f.sha256) throw new Error(`Source snapshot changed: ${source.id}/${f.path}`)
    }
    for (const [file, digest] of Object.entries(manifest.packages)) if (sha(await input(output, file)) !== digest) throw new Error(`Package snapshot changed: ${file}`)
    for (const stage of sourceStages) if (sha(await input(output, stage.reference)) !== stage.sha256) throw new Error(`Reference changed: ${stage.reference}`)
    await input(output, 'main.typ')
    engine = (await typst(['--version'], output)).stdout.trim()
    const compile = async (entry, out, options = []) => typst(['compile', '--root', '.', '--package-path', 'packages', '--package-cache-path', `${build}/cache`, '--diagnostic-format', 'short', ...options, entry, out], output)
    const dependencyFile = `${build}/dependencies.json`
    await compile('main.typ', `${build}/presentation.pdf`, ['--deps', dependencyFile])
    const dependencies = JSON.parse(await input(output, dependencyFile, 8 * 1024 * 1024)).inputs
    if (!Array.isArray(dependencies)) throw new Error('Typst did not report its dependency list')
    const nonPortable = [], embeddedReferences = []
    const stageHashes = new Set(sourceStages.map(stage => stage.sha256))
    for (const file of dependencies) {
      const rel = path.relative(output, await fs.realpath(path.resolve(output, file)))
      if (rel === '..' || rel.startsWith('..' + path.sep) || path.isAbsolute(rel) || rel.startsWith(build + path.sep)) nonPortable.push(file)
      else if (rel.startsWith('references' + path.sep) || (/\.svg$/i.test(rel) && stageHashes.has(sha(await input(output, rel.split(path.sep).join('/')))))) embeddedReferences.push(rel)
    }
    // Keep an immutable per-check PDF and atomically publish the latest successful build.
    const latest = path.join(output, 'presentation.pdf')
    const staged = path.join(output, build, 'publish.pdf')
    await fs.copyFile(path.join(output, build, 'presentation.pdf'), staged)
    await fs.rename(staged, latest)
    pdf = 'presentation.pdf'
    await compile('main.typ', `${build}/actual-{p}.svg`)
    const actual = (await fs.readdir(path.join(output, build))).map(name => /^actual-(\d+)\.svg$/.exec(name)).filter(Boolean).sort((a, b) => Number(a[1]) - Number(b[1]))
    const ranges = await textRanges(output, build, manifest.items, composition)
    const extracted = textCount ? await pdfPageText(latest) : null
    const expected = [], textChecks = []
    for (const item of manifest.items) {
      if (item.kind !== 'text') {
        for (const stage of item.stages) expected.push({ index: item.index, title: item.title, source: item.source, slideId: item.slideId,
          compositionItemId: item.compositionItemId, snapshotFile: item.snapshotFile, anchor: item.anchor, wrapper: item.wrapper, body: item.body, ...stage })
        continue
      }
      const target = composition.draft.items[item.index - 1].text
      const { literal, first, last } = ranges.get(item.index)
      const located = Number.isInteger(first) && Number.isInteger(last) && first > 0 && last >= first && last <= actual.length
      const start = expected.length + 1
      let pageCount = located ? last - first + 1 : 1
      if (!first && !last) {
        // A deleted item may leave no physical page at all. Keep the following
        // item at its observed position when its start can be identified.
        const next = manifest.items[item.index]
        const nextReference = next?.stages?.[0]
        if (start > actual.length || ranges.get(next?.index)?.first === start ||
            (nextReference && sha(await input(output, `${build}/${actual[start - 1][0]}`)) === nextReference.sha256)) pageCount = 0
      }
      const ordered = located && first === start
      const wanted = visibleText(target)
      const rendered = extracted && located ? visibleText(extracted.slice(first - 1, last).join('')) : null
      const pdfMatch = rendered === null ? null : wanted ? rendered.includes(wanted) : rendered === ''
      let match = ordered && literal && pdfMatch !== false
      const method = extracted ? 'literal-body-and-pdf-text' : 'literal-body-and-svg-glyphs'
      let reason = !located ? 'missing-text-range' : !ordered ? 'text-page-order' : !literal ? 'literal-text-changed' : pdfMatch === false ? 'rendered-text-changed' : undefined
      if (match && !extracted && wanted) {
        let glyphs = false
        for (let p = first - 1; p < last && !glyphs; p++) glyphs = (await input(output, `${build}/${actual[p][0]}`)).includes('class="typst-text"')
        if (!glyphs) { match = false; reason = 'no-rendered-text' }
      }
      textChecks.push({ index: item.index, compositionItemId: item.compositionItemId, firstPage: first, lastPage: last, literalMatch: literal, pdfTextMatch: pdfMatch, method, match, reason })
      for (let j = 0; j < pageCount; j++) expected.push({ kind: 'text', index: item.index, compositionItemId: item.compositionItemId, stage: j + 1, method, match, reason })
    }
    const checkImages = [], rasterStages = []
    for (const [i, src] of expected.entries()) {
      const { sha256, ...meta } = src
      const stage = { match: false, ...meta, expectedPage: i + 1, actual: actual[i] ? `${build}/${actual[i][0]}` : null }
      stages.push(stage)
      if (!stage.actual) { stage.match = false; stage.reason = 'missing-stage'; continue }
      if (stage.kind === 'text') continue
      const svg = await input(output, stage.actual)
      if (sha(svg) === sha256) { Object.assign(stage, { match: true, method: 'identical-svg' }); continue }
      const original = await input(output, stage.reference)
      if (geometry(svg) !== geometry(original)) { stage.reason = 'page-geometry'; stage.expectedGeometry = geometry(original); stage.actualGeometry = geometry(svg); continue }
      // Rasterizing both SVGs through the same Typst version removes harmless
      // serialization and glyph-ID differences. Strict pixel comparison still
      // reports changes to counters, equations, layout and subtle glyphs.
      checkImages.push(stage.reference, stage.actual)
      rasterStages.push(stage)
    }
    if (checkImages.length) {
      // Bound each compiler invocation even when many distinct files differ.
      for (let offset = 0; offset < checkImages.length; offset += 40) {
        const images = checkImages.slice(offset, offset + 40)
        const content = images.map(file => `#image(${JSON.stringify('/' + file)})`).join('\n#pagebreak()\n')
        const doc = `${build}/raster-${offset}.typ`
        await fs.writeFile(path.join(output, doc), `#set page(width: auto, height: auto, margin: 0pt)\n${content}\n`, { flag: 'wx' })
        await compile(doc, `${build}/raster-${offset}-{p}.png`, ['--ppi', '96'])
        for (let j = 0; j < images.length; j += 2) {
          const [a, b] = await Promise.all([1, 2].map(n => input(output, `${build}/raster-${offset}-${j + n}.png`)))
          Object.assign(rasterStages[(offset + j) / 2], compareRaster(a, b))
        }
      }
    }
    const extras = actual.slice(expected.length).map(m => `${build}/${m[0]}`)
    const differences = stages.filter(s => !s.match).length
    const status = differences || textChecks.some(check => !check.match) || extras.length || nonPortable.length || embeddedReferences.length ? 'review' : 'complete'
    let message = status === 'complete' ? `All ${expected.length} stages match.` : `${differences} of ${expected.length} expected stages differ or are missing; ${extras.length} extra stages.`
    if (textCount) {
      const matchingSources = stages.filter(s => s.kind !== 'text' && s.match).length
      const matchingText = textChecks.filter(check => check.match).length
      const sourceMessage = sourceStages.length ? `${matchingSources}/${sourceStages.length} source stages match. ` : ''
      message = `${sourceMessage}${matchingText}/${textCount} text items verified. ${actual.length} rendered pages, ${extras.length} extra.`
    }
    if (nonPortable.length) message += ` ${nonPortable.length} dependencies must be supplied locally for independent compilation.`
    if (embeddedReferences.length) message += ` Full-stage references are embedded in the presentation; review source editability.`
    return await save({ status, message, expectedStages: expected.length, actualStages: actual.length, ...(textCount ? { sourceStages: sourceStages.length, textChecks } : {}), extras, nonPortable, embeddedReferences })
  } catch (e) {
    return await save({ status: 'error', message: e.message })
  }
  async function save(result) {
    const report = build ? `${build}/report.json` : null
    const value = { ...result, pdf, report, engine, stages }
    if (report) {
      try { await fs.writeFile(path.join(output, report), JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }) }
      catch (e) { return { ...value, status: 'error', message: `${value.message} Unable to write report: ${e.message}`, report: null } }
    }
    return value
  }
}

module.exports = { verifyJob }
if (require.main === module) verifyJob({ output: __dirname }).then(result => {
  console.log(JSON.stringify(result, null, 2))
  process.exitCode = ({ complete: 0, review: 2, error: 1 })[result.status]
})
