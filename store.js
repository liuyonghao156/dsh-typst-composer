import fs from 'node:fs/promises'
import { createReadStream } from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { createHash, randomUUID } from 'node:crypto'
import renderer from './renderer.cjs'
import assembly from './assembly.cjs'

const digest = value => createHash('sha256').update(value).digest('hex')
const hex = value => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value)
const within = (root, file) => file === root || file.startsWith(root.endsWith(path.sep) ? root : root + path.sep)
const emptyDraft = () => ({ title: '', panes: Array.from({ length: 2 }, () => ({ tabs: [], active: null })), items: [] })
const bootId = randomUUID()

function requireValue(ok, message, status = 400) {
  if (!ok) throw Object.assign(new Error(message), { status })
}

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(file, 'utf8')) }
  catch (err) { if (err.code === 'ENOENT' && fallback !== undefined) return fallback; throw err }
}

async function atomicJson(file, value) {
  const temp = file + '.' + randomUUID() + '.tmp'
  try {
    await fs.writeFile(temp, JSON.stringify(value, null, 2) + '\n', { flag: 'wx', mode: 0o600 })
    await fs.rename(temp, file)
  } finally { await fs.rm(temp, { force: true }) }
}

async function checkedDir(dir) {
  try {
    requireValue(await fs.realpath(dir) === dir, '编排器目录包含意外的符号链接。')
  } catch (err) {
    if (err.code !== 'ENOENT') throw err
    await checkedDir(path.dirname(dir))
    try { await fs.mkdir(dir) } catch (e) { if (e.code !== 'EEXIST') throw e }
    requireValue(await fs.realpath(dir) === dir, '编排器目录包含意外的符号链接。')
  }
  return dir
}

function validateDraft(draft) {
  requireValue(draft && typeof draft.title === 'string' && draft.title.length <= 300, '讲稿名称无效。')
  requireValue(Array.isArray(draft.panes) && draft.panes.length === 2 && Array.isArray(draft.items), '草稿格式无效。')
  const panes = draft.panes.map(({ tabs, active }) => {
    requireValue(Array.isArray(tabs) && tabs.every(hex) && new Set(tabs).size === tabs.length && (active === null || tabs.includes(active)), '来源标签无效。')
    return { tabs, active }
  })
  const seen = new Set()
  const items = draft.items.map(item => {
    const { id, kind, text, sourceId, revision, slideId } = item ?? {}
    requireValue(typeof id === 'string' && id && !seen.has(id), '目标页 ID 缺失或重复。')
    seen.add(id)
    if (kind === 'text') {
      requireValue(typeof text === 'string', '新建页需要文本内容，可以留空。')
      return { id, kind, text }
    }
    requireValue(kind === undefined && hex(sourceId) && hex(revision) && typeof slideId === 'string' && slideId, '目标页引用无效。')
    return { id, sourceId, revision, slideId }
  })
  return { title: draft.title, panes, items }
}

export class ComposerStore {
  constructor(cwd) {
    this.cwd = cwd
    this.home = path.join(cwd, '.typst-composer')
    this.cache = path.join(this.home, 'sources')
    this.jobsDir = path.join(this.home, 'jobs')
    this.draftFile = path.join(this.home, 'draft.json')
    this.lock = Promise.resolve()
    this.rendering = new Map()
    this.signatures = new Map()
    this.activeJobs = new Map()
    this.deckCache = new Map()
  }

  locked(op) {
    const next = this.lock.then(op)
    this.lock = next.catch(() => {})
    return next
  }

  async assertSafeHome() {
    try { requireValue(await fs.realpath(this.home) === this.home, '草稿目录指向工作区外部。') }
    catch (err) { if (err.code !== 'ENOENT') throw err }
  }

  draft() { return readJson(this.draftFile, { schema: 1, revision: 0, draft: emptyDraft() }) }

  async load() {
    const [state, jobs] = await Promise.all([this.draft(), this.jobs()])
    return { cwd: this.cwd, revision: state.revision, draft: state.draft, jobs }
  }

  async save(revision, value) {
    const draft = validateDraft(value)
    return this.locked(async () => {
      await checkedDir(this.home)
      const prev = await this.draft()
      requireValue(prev.revision === revision, '草稿已在另一个窗口更改，请重新载入。', 409)
      // Pinned references are checked even when a source tab has been closed.
      await Promise.all([...new Set(draft.panes.flatMap(p => p.tabs))].map(id => this.sourceInfo(id)))
      for (const item of draft.items) await this.item(item)
      const state = { schema: 1, revision: revision + 1, draft }
      await atomicJson(this.draftFile, state)
      return { revision: state.revision }
    })
  }

  async browse(dir = this.cwd) {
    const root = await fs.realpath(path.resolve(this.cwd, dir || '.'))
    const list = await fs.readdir(root, { withFileTypes: true })
    const names = entries => entries.map(e => e.name).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    return { dir: root, parent: root === path.dirname(root) ? null : path.dirname(root),
      folders: names(list.filter(e => e.isDirectory() && !e.name.startsWith('.'))),
      files: names(list.filter(e => e.isFile() && /\.typ$/i.test(e.name))) }
  }

  async sourceInfo(id) {
    requireValue(hex(id), '无效的来源 ID。')
    return readJson(path.join(this.cache, id, 'latest.json'))
  }

  async readDeck(id, revision) {
    requireValue(hex(id) && hex(revision), '来源版本无效。')
    const key = `${id}/${revision}`
    if (this.deckCache.has(key)) return this.deckCache.get(key)
    const dir = path.join(this.cache, id, revision)
    requireValue(await fs.realpath(dir) === dir, '来源快照路径无效。')
    const result = { deck: await readJson(path.join(dir, 'deck.json')), renderDir: dir }
    requireValue(result.deck.revision === revision, '来源快照版本不符。')
    this.deckCache.set(key, result)
    return result
  }

  async item(item) {
    if (item.kind === 'text') return item
    const { sourceId, revision, slideId } = item
    const record = await this.readDeck(sourceId, revision)
    const slide = record.deck.slides.find(s => s.id === slideId)
    requireValue(slide, '目标页已无法在固定版本中找到。')
    return { ...record, slide }
  }

  async signature(deck) {
    // A quick stat of the actual compiler inputs avoids re-rendering on every UI refresh.
    const parts = await Promise.all(deck.dependencies.map(async dep => {
      const file = dep.kind === 'project' ? path.join(deck.root, dep.path) : dep.path
      const stat = await fs.stat(file, { bigint: true })
      return `${stat.size}/${stat.mtimeNs}/${stat.ctimeNs}`
    }))
    return digest(parts.join('\n'))
  }

  async importSource(entry, requestedRoot, signal) {
    requireValue(typeof entry === 'string' && entry.trim(), '请选择 Typst 入口文件。')
    const absolute = await fs.realpath(path.resolve(this.cwd, entry))
    const root = requestedRoot ? await fs.realpath(path.resolve(this.cwd, requestedRoot)) : path.dirname(absolute)
    requireValue(within(root, absolute) && absolute.endsWith('.typ'), '入口必须是项目根目录中的 .typ 文件。')
    const id = digest(JSON.stringify([root, absolute]))
    if (!this.rendering.has(id)) {
      const task = this.refresh(id, absolute, root, signal).finally(() => this.rendering.delete(id))
      this.rendering.set(id, task)
    }
    return { id, ...await this.rendering.get(id) }
  }

  async refresh(id, absolute, root, signal) {
    const base = await checkedDir(path.join(this.cache, id))
    const latest = await readJson(path.join(base, 'latest.json'), null)
    if (latest) {
      const previous = await this.readDeck(id, latest.revision)
      const signature = await this.signature(previous.deck).catch(() => null)
      // A fresh process recompiles once to account for compiler and package changes.
      if (signature && signature === this.signatures.get(id)) return previous
    }
    const temp = await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()), 'typst-composer-render-'))
    let staging
    try {
      const deck = await renderer.importDeck({ root, entry: absolute, outDir: temp, signal })
      requireValue(hex(deck.revision), '编译器返回了无效的来源版本。')
      const dir = path.join(base, deck.revision)
      let exists = false
      try { exists = (await fs.stat(dir)).isDirectory() } catch (e) { if (e.code !== 'ENOENT') throw e }
      if (!exists) {
        staging = await fs.mkdtemp(path.join(base, '.import-'))
        await fs.cp(temp, staging, { recursive: true })
        await atomicJson(path.join(staging, 'deck.json'), deck)
        try { await fs.rename(staging, dir) } catch (e) { if (!['ENOTEMPTY', 'EEXIST'].includes(e.code)) throw e }
      }
      await atomicJson(path.join(base, 'latest.json'), { root, entry: absolute, revision: deck.revision })
      // Edits during compilation must trigger another import on the next refresh.
      const signature = await this.signature(deck).catch(() => null)
      let unchanged = Boolean(signature)
      for (const dep of deck.dependencies) {
        if (!unchanged) break
        const input = dep.kind === 'project' ? path.join(deck.root, dep.path) : dep.path
        const hash = createHash('sha256')
        try { for await (const chunk of createReadStream(input)) hash.update(chunk) }
        catch { unchanged = false; break }
        unchanged = hash.digest('hex') === dep.sha256
      }
      this.signatures.set(id, unchanged ? signature : null)
      return this.readDeck(id, deck.revision)
    } finally {
      if (staging && path.dirname(staging) === base) await fs.rm(staging, { recursive: true, force: true })
      if (path.basename(temp).startsWith('typst-composer-render-')) await fs.rm(temp, { recursive: true, force: true })
    }
  }

  async getSource(id, revision, signal) {
    if (revision) return { id, ...await this.readDeck(id, revision) }
    const info = await this.sourceInfo(id)
    return this.importSource(info.entry, info.root, signal)
  }

  describe({ id, deck }, sessionId) {
    const name = path.basename(deck.entry, '.typ')
    return { id, entry: deck.entry, root: deck.root, name: /^(main|slides|index)$/i.test(name) ? path.basename(deck.root) : name,
      revision: deck.revision, warnings: deck.warnings, slides: deck.slides.map(({ id: slideId, title, mapping, stages }) => ({
        id: slideId, title, mapping, stages: stages.map(({ page }) => ({ page,
          url: `/typst-composer/preview/${encodeURIComponent(sessionId)}/${id}/${deck.revision}/${page}.svg` })) })) }
  }

  async preview(id, revision, page) {
    const { deck, renderDir } = await this.readDeck(id, revision)
    const stage = deck.slides.flatMap(s => s.stages).find(s => s.page === page)
    requireValue(stage, '未找到这一演示阶段。', 404)
    const file = await fs.realpath(path.join(renderDir, stage.svg))
    requireValue(within(renderDir, file) && file.endsWith('.svg'), '预览路径无效。')
    return fs.readFile(file)
  }

  async jobs() {
    let files
    try { files = await fs.readdir(this.jobsDir) } catch (e) { if (e.code === 'ENOENT') return []; throw e }
    const jobs = await Promise.all(files.filter(name => /^[a-f0-9]{64}\.json$/.test(name)).map(name => readJson(path.join(this.jobsDir, name))))
    return jobs.sort((a, b) => b.createdAt - a.createdAt).map(job => {
      if (job.boot !== bootId && ['preparing', 'running'].includes(job.status)) return { ...job, status: 'review', message: 'DSH 已重新启动，请检查生成目录中的进度。' }
      return job
    })
  }

  async generate(revision, requestId, dispatch, parentSessionId, modelSelection) {
    requireValue(typeof requestId === 'string' && /^[\w-]{1,128}$/.test(requestId), '缺少生成请求编号。')
    return this.locked(async () => {
      const id = digest(requestId)
      const file = path.join(await checkedDir(this.jobsDir), `${id}.json`)
      const existing = await readJson(file, null)
      if (existing) {
        requireValue(existing.revision === revision && existing.parentSessionId === parentSessionId &&
          existing.modelSelection?.provider === modelSelection?.provider && existing.modelSelection?.model === modelSelection?.model,
          '该生成请求编号已用于其他编排或模型。', 400)
        return existing
      }
      const state = await this.draft()
      requireValue(state.revision === revision, '草稿已更新，请载入最新版本。', 409)
      requireValue(state.draft.items.length, '请先在目标栏添加幻灯片。')
      const items = await Promise.all(state.draft.items.map(item => this.item(item)))
      const title = state.draft.title.trim() || 'Typst slides'
      const slug = title.replace(/[^\p{L}\p{N}_.-]+/gu, '-').replace(/^[.-]+|[.-]+$/g, '').slice(0, 55) || 'slides'
      const parent = await checkedDir(path.join(this.cwd, 'composed-slides'))
      const output = await fs.mkdtemp(path.join(parent, `${slug}-`))
      const job = { id, revision, parentSessionId, modelSelection, boot: bootId, createdAt: Date.now(), output, status: 'preparing' }
      await atomicJson(file, job)
      const persist = async fields => { Object.assign(job, fields); await atomicJson(file, job) }
      const work = (async () => {
        try {
          const prepared = await assembly.prepareJob({ output, title, items, composition: state })
          const activation = await dispatch(output, assembly.agentPrompt({ output }), [prepared.entry, prepared.composition])
          await persist({ status: 'running', sessionId: activation.childId })
          const result = await activation.result
          const verification = await assembly.verifyJob({ output })
          await persist({ pdf: verification.pdf, report: verification.report, expectedStages: verification.expectedStages, actualStages: verification.actualStages,
            status: result.stopReason === 'completed' ? verification.status : 'review',
            message: result.stopReason === 'completed' ? verification.message : `Agent: ${result.stopReason}. ${result.diagnostic || ''} ${verification.message}` })
        } catch (err) { await persist({ status: 'error', message: err.message || String(err) }) }
      })().finally(() => this.activeJobs.delete(id))
      this.activeJobs.set(id, work)
      work.catch(err => console.error('Typst composer job persistence:', err.message))
      return { ...job }
    })
  }
}
