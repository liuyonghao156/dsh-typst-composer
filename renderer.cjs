'use strict';

const fs = require('node:fs/promises');
const { constants, createReadStream } = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { execFile } = require('node:child_process');
const { promisify } = require('node:util');
const { explicitCalls, withMarkers } = require('./renderer-anchors.cjs');
const execute = promisify(execFile);

function problem(code, message) {
  return Object.assign(new Error(message), { code });
}

function contained(root, target) {
  const rel = path.relative(root, target);
  return rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel);
}

function relative(root, target) {
  return path.relative(root, target).split(path.sep).join('/');
}

async function hashFile(file) {
  const digest = crypto.createHash('sha256');
  for await (const chunk of createReadStream(file)) digest.update(chunk);
  return digest.digest('hex');
}

function cancelled(signal) {
  if (signal?.aborted) throw problem('ABORT_ERR', '已取消导入。');
}

async function findTypst(signal) {
  const candidates = ['typst'];
  if (process.platform === 'darwin') candidates.push('/opt/homebrew/bin/typst', '/usr/local/bin/typst');
  for (const bin of candidates) {
    cancelled(signal);
    try {
      const { stdout } = await execute(bin, ['--version'], { signal, timeout: 15000, encoding: 'utf8' });
      return { bin, version: stdout.trim() };
    } catch (err) {
      cancelled(signal);
      if (err.code !== 'ENOENT') throw problem('TYPST_ENGINE', `不能启动 Typst：${err.message}`);
    }
  }
  throw problem('TYPST_MISSING', '未找到本机 typst 可执行文件，请安装支持 compile --deps 的 Typst CLI。');
}

async function run(bin, args, cwd, signal) {
  cancelled(signal);
  try {
    return await execute(bin, args, { cwd, signal, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  } catch (err) {
    cancelled(signal);
    const detail = String(err.stderr || err.message).trim().slice(0, 4500);
    throw problem('TYPST_COMPILE', `Typst ${args[0]} 失败：${detail}`);
  }
}

async function compile(bin, root, entry, target, signal, discoverOnly = false) {
  const args = ['compile', '--root', root, '--diagnostic-format', 'short', '--format', 'svg', '--deps', '-'];
  if (discoverOnly) args.push('--pages', '1');
  const result = await run(bin, [...args, path.resolve(root, entry), target], root, signal);
  let inputs;
  try { inputs = JSON.parse(result.stdout).inputs; } catch { /* checked below */ }
  if (!Array.isArray(inputs) || inputs.some(x => typeof x !== 'string')) {
    throw problem('TYPST_DEPENDENCIES', '无法读取 Typst --deps 的 JSON 输入文件清单。');
  }
  return { inputs, diagnostics: result.stderr.trim() };
}

function dependency(root, file) {
  const abs = path.resolve(root, file);
  if (contained(root, abs)) return { path: relative(root, abs), kind: 'project' };
  const packageRoots = [process.env.TYPST_PACKAGE_PATH, process.env.TYPST_PACKAGE_CACHE_PATH].filter(Boolean);
  const packaged = /(?:^|[\\/])packages[\\/][^\\/]+[\\/][^\\/]+[\\/]\d+\.\d+\.\d+/.test(abs) ||
    packageRoots.some(dir => contained(path.resolve(dir), abs));
  return { path: abs, kind: packaged ? 'package' : 'external' };
}

async function snapshot(root, entry, inputs, dest, signal) {
  const project = new Set([entry]);
  for (const input of inputs) {
    const dep = dependency(root, input);
    if (dep.kind === 'project') project.add(dep.path);
  }
  for (const file of project) {
    cancelled(signal);
    const original = path.join(root, file);
    if (!contained(root, await fs.realpath(original))) {
      throw problem('SOURCE_OUTSIDE_ROOT', `项目依赖 ${file} 是指向项目根以外的符号链接。`);
    }
    const copy = path.join(dest, file);
    await fs.mkdir(path.dirname(copy), { recursive: true });
    await fs.copyFile(original, copy, constants.COPYFILE_FICLONE);
  }
}

async function dependenciesAt(root, inputs, signal) {
  const found = new Map();
  for (const input of inputs) {
    cancelled(signal);
    const dep = dependency(root, input);
    if (found.has(dep.path)) continue;
    dep.sha256 = await hashFile(path.resolve(root, dep.path));
    found.set(dep.path, dep);
  }
  return [...found.values()].sort((a, b) => a.path < b.path ? -1 : a.path > b.path ? 1 : 0);
}

async function renderedPages(dir, signal) {
  const pages = [];
  for (const name of await fs.readdir(dir)) {
    const match = /^page-([1-9]\d*)\.svg$/.exec(name);
    if (!match) continue;
    cancelled(signal);
    pages.push({ page: Number(match[1]), svg: `stages/${name}`, sha256: await hashFile(path.join(dir, name)) });
  }
  pages.sort((a, b) => a.page - b.page);
  if (!pages.length || pages.some((stage, i) => stage.page !== i + 1)) {
    throw problem('TYPST_PAGES', 'Typst 未生成从第 1 页开始的连续 SVG 页面。');
  }
  return pages;
}

function physical(stage) {
  return { id: `page-${stage.page}`, title: `Page ${stage.page}`, mapping: 'physical-only', anchor: null, stages: [stage] };
}

async function mapLogicalPages({ bin, entry, sources, scratch, deps, pages, signal, warnings }) {
  const probe = path.join(scratch, 'probe');
  const label = `renderer-${crypto.randomUUID()}`;
  const callsById = new Map();
  await fs.cp(sources, probe, { recursive: true, mode: constants.COPYFILE_FICLONE });
  for (const dep of deps) {
    if (dep.kind !== 'project' || !dep.path.endsWith('.typ')) continue;
    cancelled(signal);
    const filename = path.join(probe, dep.path);
    const text = await fs.readFile(filename, 'utf8');
    const calls = explicitCalls(text, dep.path);
    if (!calls.length) continue;
    for (const call of calls) callsById.set(call.id, call);
    await fs.writeFile(filename, withMarkers(text, calls, label));
  }
  if (!callsById.size) {
    warnings.push('未找到可独立定位的显式 #slide 调用，已按物理页导入。');
    return pages.map(physical);
  }
  let records, probePages;
  try {
    const { stdout } = await run(bin, ['query', '--root', probe, '--diagnostic-format', 'short', '--field', 'value',
      path.resolve(probe, entry), `<${label}>`], probe, signal);
    records = JSON.parse(stdout);
    if (!Array.isArray(records) || !records.length) throw new Error('未查到页标记');
    const probeOutput = path.join(scratch, 'probe-pages');
    await fs.mkdir(probeOutput);
    await compile(bin, probe, entry, path.join(probeOutput, 'page-{p}.svg'), signal);
    probePages = await renderedPages(probeOutput, signal);
    if (probePages.length !== pages.length) throw new Error('源码探测改变了物理页数');
  } catch (err) {
    cancelled(signal);
    warnings.push(`无法验证显式幻灯片与物理页的映射，已保留原始物理页。${err.message}`);
    return pages.map(physical);
  }
  const byPage = new Map();
  for (const rec of records) {
    if (!Number.isInteger(rec?.page) || !callsById.has(rec.id)) continue;
    // A duplicate marker is ambiguous, including two uses of the same call.
    byPage.set(rec.page, byPage.has(rec.page) ? null : rec);
  }
  const slides = [];
  const occurrences = new Map();
  for (let i = 0; i < pages.length;) {
    const rec = byPage.get(i + 1);
    const end = rec?.next ?? pages.length + 1;
    if (rec?.begin === i + 1 && Number.isInteger(end) && end > rec.begin && end <= pages.length + 1) {
      const stages = pages.slice(i, end - 1);
      const matched = stages.every(stage => {
        const other = byPage.get(stage.page);
        return other?.id === rec.id && other.begin === rec.begin && other.next === rec.next &&
          probePages[stage.page - 1].sha256 === stage.sha256;
      });
      if (matched) {
        const call = callsById.get(rec.id);
        const count = (occurrences.get(rec.id) ?? 0) + 1;
        occurrences.set(rec.id, count);
        const id = count === 1 ? rec.id : `${rec.id}-${count}`;
        slides.push({ id, title: call.title || `Slide ${slides.length + 1}`, mapping: 'explicit', anchor: call.anchor, stages });
        i = end - 1;
        continue;
      }
    }
    slides.push(physical(pages[i++]));
  }
  const unmatched = slides.filter(s => s.mapping === 'physical-only').map(s => s.stages[0].page);
  if (unmatched.length) warnings.push(`物理页 ${unmatched.join(', ')} 的边界、源码锚点或视觉一致性未获验证，已标为 physical-only。`);
  return slides;
}

// Remove only directories created by this import. The parent and basename
// checks keep error recovery scoped even if the caller passes unusual paths.
async function removeOwned(parent, target, names) {
  const resolved = path.resolve(target);
  if (path.dirname(resolved) !== path.resolve(parent) || !names.includes(path.basename(resolved))) {
    throw problem('RENDERER_CLEANUP', `临时目录位置无效：${resolved}`);
  }
  await fs.rm(resolved, { recursive: true, force: true });
}

async function importDeck({ root, entry, outDir, signal } = {}) {
  if (![root, entry, outDir].every(x => typeof x === 'string' && x.trim())) {
    throw problem('RENDERER_INPUT', '导入需要 root、entry 和 outDir。');
  }
  cancelled(signal);
  const inputRoot = path.resolve(root);
  const entryPath = path.resolve(inputRoot, entry);
  root = await fs.realpath(inputRoot);
  if (!contained(inputRoot, entryPath) || !contained(root, await fs.realpath(entryPath)) || !(await fs.stat(entryPath)).isFile()) {
    throw problem('RENDERER_INPUT', '请选择项目根目录以内的 Typst 入口文件。');
  }
  entry = relative(inputRoot, entryPath);
  const { bin, version: engine } = await findTypst(signal);
  await fs.mkdir(outDir, { recursive: true });
  const output = await fs.realpath(outDir);
  if ((await fs.readdir(output)).length) throw problem('OUTPUT_NOT_EMPTY', '导入需要专用的空输出目录。');
  // Exclusive creation also prevents simultaneous reuse of an empty output.
  const stagesDir = path.join(output, 'stages');
  const sources = path.join(output, 'sources');
  await fs.mkdir(stagesDir);
  let ownSources = false;
  let scratch;
  let success = false;
  try {
    await fs.mkdir(sources);
    ownSources = true;
    scratch = await fs.mkdtemp(path.join(os.tmpdir(), 'typst-composer-renderer-'));
    const discovery = await compile(bin, root, entry, path.join(scratch, 'discover-{p}.svg'), signal, true);
    await snapshot(root, entry, discovery.inputs, sources, signal);
    const actual = await compile(bin, sources, entry, path.join(stagesDir, 'page-{p}.svg'), signal);
    const deps = await dependenciesAt(sources, actual.inputs, signal);
    const pages = await renderedPages(stagesDir, signal);
    const warnings = actual.diagnostics ? [actual.diagnostics.replaceAll(sources + path.sep, '').slice(0, 4500)] : [];
    const slides = await mapLogicalPages({ bin, entry, sources, scratch, deps, pages, signal, warnings });
    const revision = crypto.createHash('sha256').update(JSON.stringify([1, engine, entry, deps, pages.map(p => p.sha256)])).digest('hex');
    cancelled(signal);
    success = true;
    return { version: 1, root, entry, revision, engine, dependencies: deps, slides, warnings };
  } finally {
    if (scratch) await removeOwned(os.tmpdir(), scratch, [path.basename(scratch)]);
    if (!success) {
      if (ownSources) await removeOwned(output, sources, ['sources']);
      await removeOwned(output, stagesDir, ['stages']);
    }
  }
}

module.exports = { importDeck };
