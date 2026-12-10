'use strict'

// Copied verbatim to each job as verify.cjs. Uses only Node and local CLI tools.
const fs = require('node:fs/promises')
const { createReadStream } = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const crypto = require('node:crypto')
const { execFile } = require('node:child_process')
const { promisify } = require('node:util')
const exec = promisify(execFile)
const MiB = 1024 * 1024
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex')
const digest = value => sha(JSON.stringify(value))
const HEX = /^[a-f0-9]{64}$/
const RECEIPT = 'verification-latest.json'

function relative(rel) {
  if (typeof rel !== 'string' || /[\\:\x00-\x1f]/.test(rel) || rel.split('/').some(x => !x || x === '.' || x === '..')) throw new Error(`Invalid job path: ${rel}`)
  return rel
}

async function checkedFile(root, rel, limit) {
  const file = path.join(root, relative(rel))
  const stat = await fs.lstat(file)
  if (!stat.isFile() || stat.size > limit || await fs.realpath(file) !== file) throw new Error(`Invalid job file: ${rel}`)
  return file
}

async function input(root, rel, limit = 64 * MiB) {
  return fs.readFile(await checkedFile(root, rel, limit))
}

async function hashFile(root, rel, limit = 64 * MiB) {
  const hash = crypto.createHash('sha256')
  for await (const bytes of createReadStream(await checkedFile(root, rel, limit))) hash.update(bytes)
  return hash.digest('hex')
}

async function publishJson(job, destination, obj) {
  const tmp = path.join(job.output, job.build, `publish-${crypto.randomUUID()}.json`)
  await fs.writeFile(tmp, JSON.stringify(obj) + '\n', { flag: 'wx' })
  await fs.rename(tmp, path.join(job.output, relative(destination)))
}

async function typstBin(output) {
  for (const bin of process.platform === 'darwin' ? ['typst', '/opt/homebrew/bin/typst', '/usr/local/bin/typst'] : ['typst']) {
    try { return { bin, engine: (await exec(bin, ['--version'], { cwd: output, timeout: 15000 })).stdout.trim() } }
    catch (err) { if (err.code !== 'ENOENT') throw err }
  }
  throw new Error('Could not find Typst. Use the CLI version recorded in manifest.json.')
}

async function runTypst(job, command, args, root = '.', packages = 'packages') {
  const options = ['--root', root, '--package-path', packages, '--package-cache-path', `${job.build}/package-cache`, '--diagnostic-format', 'short']
  try {
    return await exec(job.bin, [command, ...options, ...args], { cwd: job.output, timeout: 180000, maxBuffer: 8 * MiB, windowsHide: true })
  } catch (err) {
    throw new Error(`Typst ${command} failed${err.killed ? ' (timed out)' : ''}: ${String(err.stderr || err.message).trim().slice(0, 12000)}`)
  }
}

function depsOf(stdout) {
  const files = JSON.parse(stdout).inputs
  if (!Array.isArray(files) || files.some(x => typeof x !== 'string')) throw new Error('Invalid Typst --deps output')
  return files
}

const pdfKitScript = String.raw`ObjC.import('PDFKit'); function run(a) {
  const d = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(a[0]));
  const n = Number(d.pageCount); if (!(n > 0)) throw Error('Unreadable PDF or empty page tree');
  const indices = a[1] ? a[1].split(',').map(v => Number(v) - 1) : Array.from({length:n}, (_,i) => i);
  return JSON.stringify(indices.map(i => {
    if (!(i >= 0 && i < n)) throw Error('Requested page ' + (i + 1) + ' outside the PDF (' + n + ' pages)');
    const p = d.pageAtIndex(i), box = p.boundsForBox(0), text = ObjC.unwrap(p.string) || '';
    const lines = text.trim().split(/\r\n?|\n/);
    const margins = [lines[0], lines[lines.length - 1]].map((line, edge) => {
      line = line.trim();
      if (!/^(?:page\s+)?\d+(?:\s*(?:\/|of)\s*\d+)?$/i.test(line)) return null;
      const pos = edge ? text.lastIndexOf(line) : text.indexOf(line);
      const bounds = p.selectionForRange($.NSMakeRange(pos, line.length)).boundsForPage(p);
      const y = (bounds.origin.y - box.origin.y + bounds.size.height / 2) / box.size.height;
      return y < 0.05 ? 'bottom' : y > 0.95 ? 'top' : null;
    });
    return {text, margins, size:[box.size.width,box.size.height]};
  }));
}`

async function extractPdf(file, required, numbers) {
  const methods = required ? [required] : process.platform === 'darwin' ? ['PDFKit', 'pdftotext'] : ['pdftotext']
  const failures = []
  for (const method of methods) {
    try {
      const opts = { timeout: 120000, maxBuffer: 64 * MiB, windowsHide: true }
      let pages
      if (method === 'PDFKit') {
        const { stdout } = await exec('/usr/bin/osascript', ['-l', 'JavaScript', '-e', pdfKitScript, file, numbers?.join(',') || ''], opts)
        pages = JSON.parse(stdout)
        if (!Array.isArray(pages) || !pages.length || pages.some(p => typeof p.text !== 'string' || !p.size?.every(Number.isFinite))) throw new Error('Invalid PDFKit output')
      } else {
        const { stdout } = await exec('pdftotext', ['-raw', '-enc', 'UTF-8', file, '-'], opts)
        const chunks = stdout.split('\f')
        if (chunks.length < 2 || chunks.pop() !== '') throw new Error('Missing physical-page delimiters in pdftotext output')
        if (numbers?.some(n => n > chunks.length)) throw new Error(`Original physical page outside the ${chunks.length}-page PDF`)
        pages = (numbers ? numbers.map(n => chunks[n - 1]) : chunks).map(text => ({ text })) // empty pages retain their positions
      }
      return { method, pages }
    } catch (err) { failures.push(`${method}: ${String(err.stderr || err.message).trim().slice(0, 400)}`) }
  }
  throw new Error(`Cannot extract per-page PDF text. Supply working ${methods.join(' or ')}. ${failures.join(' | ')}`)
}

const visible = text => text.normalize('NFKC').replace(/[\s\u00ad\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff\ufffc]/gu, '')
const displayText = text => visible(text).replace(/[“”]/gu, '"').replace(/[‘’]/gu, "'")

// A theme can freeze or restart its slide counter. PDFKit locates isolated
// numbers in the outer page margin. Without positions, accept explicit page
// labels or the actual physical page number. Body and equation numerals stay exact.
function pager(line, page, margin) {
  const match = /^(?:(page)\s+)?(\d+)(?:\s*(\/|of)\s*(\d+))?$/i.exec(line.normalize('NFKC').trim())
  if (!match || margin === null || (!margin && !match[1] && Number(match[2]) !== page)) return null
  return `${margin || 'edge'}-${(match[1] || '').toLowerCase()}#${(match[3] || '').toLowerCase()}`
}

function compareSource(ref, act, sourcePage, targetPage) {
  if (!act) return { match: false, reason: 'missing-target-page' }
  if (ref.size && act.size && ref.size.some((v, i) => Math.abs(v - act.size[i]) > 0.02)) {
    return { match: false, reason: 'page-size-changed', expectedSize: ref.size, actualSize: act.size }
  }
  const expected = visible(ref.text), rendered = visible(act.text)
  if (!expected && !rendered) return { match: true, method: 'structure-only', detail: 'Both physical pages have no extractable text.' }
  if (expected === rendered) return { match: true, method: 'page-text' }
  const left = ref.text.trim().split(/\r\n?|\n/), right = act.text.trim().split(/\r\n?|\n/)
  for (const edge of [0, -1]) {
    const a = left.at(edge), b = right.at(edge)
    if (!a || !b) continue
    const style = pager(a, sourcePage, ref.margins?.at(edge))
    if (style && style === pager(b, targetPage, act.margins?.at(edge))) {
      if (edge === 0) { left.shift(); right.shift() } else { left.pop(); right.pop() }
    }
  }
  const body = visible(left.join(''))
  if (body && body === visible(right.join(''))) return { match: true, method: 'page-text-with-pagination' }
  let offset = 0
  while (offset < expected.length && expected[offset] === rendered[offset]) offset++
  const from = Math.max(0, offset - 30), to = offset + 100
  return { match: false, reason: !expected ? 'unexpected-text-on-empty-source-page' : !rendered ? 'missing-rendered-source-text' : 'source-page-text-changed',
    offset, expectedSnippet: expected.slice(from, to), actualSnippet: rendered.slice(from, to) }
}

async function loadFrozen(output) {
  const manifestBytes = await input(output, 'manifest.json', 8 * MiB)
  const manifest = JSON.parse(manifestBytes)
  if (manifest.version !== 2) throw new Error('This verifier needs manifest version 2. For an older job run its own verify.cjs.')
  if (manifest.entry !== 'main.typ' || !Array.isArray(manifest.items) || !manifest.items.length || manifest.items.length > 500 || !Array.isArray(manifest.sources)) throw new Error('Invalid job manifest')
  const composition = await input(output, manifest.composition)
  if (sha(composition) !== manifest.compositionSha256) throw new Error('Frozen composition changed')
  const selected = JSON.parse(composition).draft?.items
  if (!Array.isArray(selected) || selected.length !== manifest.items.length) throw new Error('Manifest items differ from the frozen composition')
  const sources = new Map(), files = new Map()
  for (const source of manifest.sources) {
    if (!/^source-[1-9]\d*$/.test(source.id) || sources.has(source.id) || source.snapshotDir !== `snapshots/${source.id}` || !Array.isArray(source.files)) throw new Error('Invalid frozen source identity')
    relative(source.entry)
    for (const f of source.files) files.set(`${source.snapshotDir}/${relative(f.path)}`, f.sha256)
    if (!files.has(`${source.snapshotDir}/${source.entry}`)) throw new Error(`Entry is missing from ${source.id}`)
    sources.set(source.id, source)
  }
  for (const [file, hash] of Object.entries(manifest.packages)) {
    if (!/^(?:packages\/|package-variants\/source-[1-9]\d*\/)/.test(relative(file))) throw new Error(`Invalid frozen package path: ${file}`)
    files.set(file, hash)
  }
  for (const [file, hash] of files) {
    if (!HEX.test(hash) || await hashFile(output, file) !== hash) throw new Error(`Frozen dependency changed: ${file}`)
  }
  let stageCount = 0
  for (const [i, item] of manifest.items.entries()) {
    const row = selected[i], text = row.kind === 'text', source = sources.get(item.source)
    if (!row.id || row.id !== item.compositionItemId || item.index !== i + 1 || text !== (item.kind === 'text')) throw new Error(`Frozen item order differs at item ${i + 1}`)
    if (text) {
      if (typeof row.text !== 'string' || !HEX.test(item.textMarker) || item.body !== 'main.typ') throw new Error(`Invalid frozen markup for item ${item.index}`)
      stageCount++
    } else {
      if (!source || source.sourceId !== row.sourceId || source.revision !== row.revision || item.sourceId !== row.sourceId || item.revision !== row.revision || item.slideId !== row.slideId) throw new Error(`Frozen source differs at item ${item.index}`)
      if (!Array.isArray(item.stages) || !item.stages.length || item.stages.some((s, j) => s.stage !== j + 1 || !Number.isSafeInteger(s.sourcePage) || s.sourcePage < 1)) throw new Error(`Invalid stages at item ${item.index}`)
      stageCount += item.stages.length
    }
  }
  if (stageCount > 2000) throw new Error('Too many selected stages')
  return { manifest, selected, files, sources, manifestSha: sha(manifestBytes) }
}

async function reusableReport(job) {
  try {
    const receipt = JSON.parse(await input(job.output, RECEIPT, MiB))
    if (receipt.context !== job.context || !/^check-[\w-]+\/report\.json$/.test(receipt.report)) return null
    const bytes = await input(job.output, receipt.report)
    if (sha(bytes) !== receipt.reportSha) return null
    const result = JSON.parse(bytes)
    if (result.inputFingerprint !== receipt.context || result.report !== receipt.report || result.pdf !== 'presentation.pdf' || !['complete', 'review'].includes(result.status)) return null
    if (await hashFile(job.output, result.pdf, Infinity) !== result.pdfSha256) return null
    for (const [file, hash] of Object.entries(result.dependencies)) {
      if ((job.files.get(file) || await hashFile(job.output, file)) !== hash) return null
    }
    return { ...result, reused: true }
  } catch { return null } // a missing or stale receipt always leads to a fresh check
}

async function textRanges(job) {
  const indices = job.manifest.items.filter(item => item.kind === 'text').map(item => item.index)
  if (!indices.length) return new Map()
  // One batched layout query for both physical endpoints. It does not generate
  // any pages, images, or additional target PDF. Physical page() ignores counters.
  const probe = `${job.build}/text-ranges.typ`
  const query = `#include "/main.typ"\n#context {\n  let locate(label-name) = {\n    let items = query(label(label-name))\n    if items.len() == 1 and items.first().func() == metadata { items.first().location().page() }\n  }\n  let values = (${indices.join(',')},).map(i => (i, locate("composer-start-" + str(i)), locate("composer-end-" + str(i))))\n  [#metadata(values)<composer-check-ranges>]\n}\n`
  await fs.writeFile(path.join(job.output, probe), query, { flag: 'wx' })
  const result = await runTypst(job, 'query', [probe, '<composer-check-ranges>', '--field', 'value', '--one'])
  return new Map(JSON.parse(result.stdout).map(([i, first, last]) => [i, { first, last }]))
}

// Comments, drawing primitives, and spacing can legitimately emit no text.
// Restrict this allowance to calls without content bodies or arbitrary nested code.
function layoutOnly(text) {
  const code = text.replace(/"(?:\\.|[^"\\])*"|\/\*[\s\S]*?\*\/|\/\/[^\r\n]*/g, token => token.startsWith('"') ? '""' : '')
  if (!code.trim()) return true
  const simple = code.replace(/\b(?:rgb|cmyk|luma|hsl|oklab|oklch)\([^()\[\]{}#]*\)/g, 'color')
  return /^(?:\s*#(?:rect|circle|ellipse|square|line|polygon|image|h|v|pagebreak|colbreak|parbreak)\s*\([^()\[\]{}#]*\)\s*)+$/.test(simple)
}

// Ordinary prose is checked against the PDF. For inline math the surrounding
// prose must survive in order and each equation must contribute extracted text.
// Arbitrary Typst code has no general string-to-glyph mapping.
function compareAuthored(text, extracted) {
  const rendered = displayText(extracted)
  const structureOnly = { method: 'exact-markup-and-layout', structureOnly: true, pdfTextMatch: null }
  if (text.trim() && !rendered && layoutOnly(text)) return structureOnly
  const markup = /[#*_`\\<>@\[\]]|(?:^|\n)\s*(?:[-+=/]|\d+\.)\s|\/\//u
  const literal = part => displayText(part.replace(/---/g, '—').replace(/--/g, '–').replace(/\.\.\./g, '…').replace(/~/g, ' '))
  if (!text.includes('$') && !markup.test(text)) return { method: 'markup-and-pdf-prose', pdfTextMatch: rendered === literal(text) }
  const parts = text.split('$')
  if (parts.length > 1 && parts.length % 2 === 1 && parts.every((p, i) => i % 2 || !markup.test(p))) {
    const hasGlyphs = eq => /[\p{L}\p{N}]/u.test(eq.replace(/\b(?:frac|binom|sqrt|root|overline|underline|hat|vec|cancel|lr)\b/g, '')) || /[+\-=*<>]/.test(eq)
    let cursor = 0, checkedFormula = false
    for (let i = 0; i < parts.length; i += 2) {
      const prose = literal(parts[i])
      const requireGlyph = i > 0 && hasGlyphs(parts[i - 1])
      if (requireGlyph) checkedFormula = true
      const from = cursor + (requireGlyph ? 1 : 0)
      const at = i === parts.length - 1 ? rendered.length - prose.length : rendered.indexOf(prose, from)
      if (at < from || (i === 0 && at !== 0) || !rendered.startsWith(prose, at)) return { method: 'markup-inline-math-and-pdf-prose', pdfTextMatch: false }
      cursor = at + prose.length
    }
    return !rendered && !checkedFormula ? structureOnly : { method: 'markup-inline-math-and-pdf-prose', pdfTextMatch: true }
  }
  return { method: 'markup-and-rendered-text-presence', pdfTextMatch: Boolean(rendered) }
}

function checkText(job, item, start, pages, range) {
  const wanted = job.selected[item.index - 1].text
  const begin = `// composer-text-begin ${item.textMarker}\n`, end = `\n// composer-text-end ${item.textMarker}\n`
  const pos = job.main.indexOf(begin), stop = job.main.indexOf(end, pos + begin.length)
  const literalMatch = pos >= 0 && (pos === 0 || job.main[pos - 1] === '\n') && stop >= 0 &&
    job.main.indexOf(begin, pos + 1) < 0 && job.main.indexOf(end) === stop && job.main.indexOf(end, stop + 1) < 0 && job.main.slice(pos + begin.length, stop) === wanted
  const { first = null, last = null } = range || {}
  const located = Number.isSafeInteger(first) && Number.isSafeInteger(last) && first > 0 && last >= first && last <= pages.length
  const rendered = located ? compareAuthored(wanted, pages.slice(first - 1, last).map(p => p.text).join('\n')) : { pdfTextMatch: null }
  const reason = !located ? 'missing-or-ambiguous-text-markers' : first !== start ? 'text-page-order' : !literalMatch ? 'editable-markup-changed' : rendered.pdfTextMatch !== true && !rendered.structureOnly ? 'rendered-authored-text-changed' : null
  return { index: item.index, compositionItemId: item.compositionItemId, firstPage: first, lastPage: last, pageCount: located ? last - first + 1 : 1, literalMatch, ...rendered, match: !reason, reason }
}

async function baseline(job, source, numbers, extractor) {
  const key = digest([job.environment, source, job.manifest.packages, numbers, extractor])
  const cache = `.composer-baseline-${key}.json`
  try {
    const record = JSON.parse(await input(job.output, cache, 128 * MiB))
    if (record.key === key && Array.isArray(record.pages) && record.pages.length === numbers.length && digest(record.pages) === record.checksum) return { pages: record.pages, cached: true }
  } catch { /* rebuild unreadable or interrupted caches */ }
  if (source.external?.length) throw new Error(`The source has ${source.external.length} external dependencies outside its frozen project.`)
  if (source.engine && source.engine !== job.engine) throw new Error(`Frozen source requires ${source.engine}; current engine is ${job.engine}.`)
  let packages = 'packages'
  const variantPrefix = `package-variants/${source.id}/`
  if (Object.keys(job.manifest.packages).some(x => x.startsWith(variantPrefix))) {
    packages = `${job.build}/packages-${source.id}`
    const overlay = new Map()
    for (const loc of Object.keys(job.manifest.packages)) if (loc.startsWith('packages/')) overlay.set(loc.slice(9), loc)
    for (const loc of Object.keys(job.manifest.packages)) if (loc.startsWith(variantPrefix)) overlay.set(loc.slice(variantPrefix.length), loc)
    for (const [rel, loc] of overlay) {
      const dest = path.join(job.output, packages, rel)
      await fs.mkdir(path.dirname(dest), { recursive: true })
      await fs.copyFile(path.join(job.output, loc), dest)
    }
  }
  const pdf = `${job.build}/${source.id}.pdf`
  // Typst drops the PDF structure tree for --pages subsets. Keep the same
  // tagged reading order as the target, including figures and inline math.
  const args = ['--deps', '-', `${source.snapshotDir}/${source.entry}`, pdf]
  const { stdout } = await runTypst(job, 'compile', args, source.snapshotDir, packages)
  for (const dep of depsOf(stdout)) {
    const absolute = path.resolve(job.output, dep)
    const rel = path.relative(job.output, absolute).split(path.sep).join('/')
    const overlay = packages !== 'packages' && rel.startsWith(packages + '/')
    const frozen = job.files.has(rel) && (rel.startsWith(`${source.snapshotDir}/`) || rel.startsWith('packages/'))
    if ((!overlay && !frozen) || await fs.realpath(absolute) !== absolute) throw new Error(`Original source read a dependency outside its frozen inputs: ${dep}`)
    if (!overlay && (await fs.stat(absolute)).ctimeMs > job.started + 1) throw new Error(`Frozen dependency changed during verification: ${rel}. Run the check again.`)
  }
  const { pages } = await extractPdf(path.join(job.output, pdf), extractor, numbers)
  if (pages.length !== numbers.length) throw new Error(`Requested original physical pages ${numbers.join(',')}; extracted ${pages.length} pages.`)
  await publishJson(job, cache, { key, checksum: digest(pages), pages })
  return { pages, cached: false }
}

function brief(result) {
  const failures = [
    ...(result.sourceErrors || []).map(e => `${e.source}: ${e.message}`),
    ...(result.textChecks || []).filter(s => !s.match).map(s => `item ${s.index}: ${s.reason}`),
    ...(result.stages || []).filter(s => s.kind !== 'text' && !s.match).map(s => `page ${s.expectedPage}, ${s.source} p${s.sourcePage}: ${s.reason}`),
  ]
  return { status: result.status, message: result.message.slice(0, 1200), pdf: result.pdf, report: result.report,
    ...(failures.length ? { mismatches: failures.slice(0, 5).map(x => x.slice(0, 280)) } : {}) }
}

async function verifyJob({ output, reuse = true }) {
  const job = { output, started: Date.now() }, result = { stages: [], textChecks: [], sourceErrors: [], pdf: null, report: null }
  try {
    job.output = await fs.realpath(output)
    Object.assign(job, await loadFrozen(job.output), await typstBin(job.output))
    const mainBytes = await input(job.output, 'main.typ')
    job.main = mainBytes.toString('utf8')
    result.engine = job.engine
    // The installed Host and standalone CLI validate the same verifier revision.
    const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => /^(TYPST_(FONT_PATHS|IGNORE_SYSTEM_FONTS|IGNORE_EMBEDDED_FONTS|FEATURES)|SOURCE_DATE_EPOCH|TZ)$/.test(key)).sort())
    job.environment = digest([sha(await fs.readFile(__filename)), job.engine, process.platform, os.release(), env, new Date().toLocaleDateString('en-CA')])
    job.context = digest([job.environment, job.manifestSha, sha(mainBytes)])
    if (reuse) {
      const previous = await reusableReport(job)
      if (previous) return previous
    }
    job.build = path.basename(await fs.mkdtemp(path.join(job.output, 'check-')))
    result.report = `${job.build}/report.json`
    result.inputFingerprint = job.context
    const checkedPdf = `${job.build}/presentation.pdf`
    const compiled = await runTypst(job, 'compile', ['--deps', '-', 'main.typ', checkedPdf])
    const deps = Object.create(null), nonPortable = []
    for (const dep of depsOf(compiled.stdout)) {
      const absolute = path.resolve(job.output, dep)
      const rel = path.relative(job.output, absolute).split(path.sep).join('/')
      if (path.isAbsolute(rel) || rel === '..' || rel.startsWith('../') || /^check-[^/]+\//.test(rel) || await fs.realpath(absolute) !== absolute) { nonPortable.push(dep); continue }
      const stat = await fs.stat(absolute)
      if (stat.ctimeMs > job.started + 1) throw new Error(`Input changed during target compilation: ${rel}. Run the check again.`)
      deps[rel] = job.files.get(rel) || await hashFile(job.output, rel)
    }
    if (deps['main.typ'] !== sha(mainBytes)) throw new Error('main.typ changed during verification. Run the check again.')
    result.dependencies = deps
    result.nonPortable = nonPortable
    const referenceHashes = new Set(job.manifest.items.flatMap(item => item.stages || []).map(stage => stage.sha256).filter(hash => HEX.test(hash)))
    result.embeddedReferences = Object.entries(deps).filter(([file, hash]) => file.startsWith('references/') || referenceHashes.has(hash)).map(([file]) => file)
    if (compiled.stderr.trim()) result.compileDiagnostics = compiled.stderr.trim().slice(0, 12000)
    result.pdfSha256 = await hashFile(job.output, checkedPdf, Infinity)
    const staged = path.join(job.output, job.build, 'publish.pdf')
    await fs.copyFile(path.join(job.output, checkedPdf), staged)
    await fs.rename(staged, path.join(job.output, 'presentation.pdf'))
    result.pdf = 'presentation.pdf'
    result.checkedPdf = checkedPdf
    const { pages, method } = await extractPdf(path.join(job.output, checkedPdf))
    result.extractor = method
    result.actualStages = pages.length
    const ranges = await textRanges(job)
    const baselines = new Map()
    result.baselines = []
    for (const source of job.sources.values()) {
      const numbers = [...new Set(job.manifest.items.filter(item => item.source === source.id).flatMap(item => item.stages.map(s => s.sourcePage)))].sort((a, b) => a - b)
      if (!numbers.length) continue
      try {
        const found = await baseline(job, source, numbers, method)
        baselines.set(source.id, new Map(numbers.map((n, i) => [n, found.pages[i]])))
        result.baselines.push({ source: source.id, originalPages: numbers, cached: found.cached })
      } catch (err) { result.sourceErrors.push({ source: source.id, message: err.message }) }
    }
    for (const item of job.manifest.items) {
      const first = result.stages.length + 1
      const base = { index: item.index, compositionItemId: item.compositionItemId }
      if (item.kind === 'text') {
        const check = checkText(job, item, first, pages, ranges.get(item.index))
        result.textChecks.push(check)
        for (let j = 0; j < check.pageCount; j++) result.stages.push({ ...base, kind: 'text', stage: j + 1, expectedPage: first + j, match: check.match, method: check.method, reason: check.reason })
      } else {
        for (const stage of item.stages) {
          const expectedPage = result.stages.length + 1
          const ref = baselines.get(item.source)?.get(stage.sourcePage)
          const check = ref ? compareSource(ref, pages[expectedPage - 1], stage.sourcePage, expectedPage) : { match: false, reason: 'source-baseline-unavailable' }
          result.stages.push({ ...base, ...stage, kind: 'source', source: item.source, slideId: item.slideId, expectedPage, ...check })
        }
      }
    }
    result.expectedStages = result.stages.length
    result.extraPages = Math.max(0, result.actualStages - result.expectedStages)
    const sourceStages = result.stages.filter(x => x.kind === 'source')
    result.sourceStages = sourceStages.length
    result.structuralOnly = sourceStages.filter(x => x.method === 'structure-only').length
    const matches = sourceStages.filter(x => x.match).length - result.structuralOnly
    const textMatches = result.textChecks.filter(x => x.match).length
    result.markupOnly = result.textChecks.filter(x => x.match && x.structureOnly).length
    result.status = result.stages.every(s => s.match) && result.actualStages === result.expectedStages && !nonPortable.length && !result.embeddedReferences.length ? 'complete' : 'review'
    result.message = `${result.actualStages}/${result.expectedStages} physical pages. Source stages: ${matches} text-matched, ${result.structuralOnly} structure-only, ${sourceStages.length - matches - result.structuralOnly} unverified or different. Authored items: ${textMatches}/${result.textChecks.length} verified.`
    if (result.markupOnly) result.message += ` ${result.markupOnly} authored item(s) verified by markup and physical range only.`
    if (result.embeddedReferences.length) result.message += ` ${result.embeddedReferences.length} full reference stage(s) embedded in target dependencies.`
    if (nonPortable.length) result.message += ` ${nonPortable.length} dependencies outside the portable project (see report).`
    if (result.sourceErrors.length) result.message += ` ${result.sourceErrors.length} original source baseline(s) unavailable.`
  } catch (err) {
    result.status = 'error'
    result.message = err.message
  }
  try {
    if (!job.build) {
      job.build = path.basename(await fs.mkdtemp(path.join(job.output, 'check-')))
      result.report = `${job.build}/report.json`
    }
    const bytes = JSON.stringify(result, null, 2) + '\n'
    await fs.writeFile(path.join(job.output, result.report), bytes, { flag: 'wx' })
    if (result.status !== 'error' && !result.nonPortable.length && !result.sourceErrors.length) {
      await publishJson(job, RECEIPT, { context: job.context, report: result.report, reportSha: sha(bytes) })
    }
  } catch (err) { return { ...result, status: 'error', message: `${result.message} Could not publish verification: ${err.message}` } }
  return result
}

module.exports = { verifyJob }
if (require.main === module) verifyJob({ output: __dirname, reuse: false }).then(result => {
  console.log(JSON.stringify(brief(result), null, 2))
  process.exitCode = ({ complete: 0, review: 2, error: 1 })[result.status]
})
