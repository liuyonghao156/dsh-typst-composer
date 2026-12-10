import fs from 'node:fs/promises'
import path from 'node:path'
import { ComposerStore } from './store.js'

export const name = 'typst-composer'
export const inject = ['webServer', 'connection', 'sessionController', 'workingDirectory', 'subagents', 'attachments', 'sandboxPolicy', 'tools']

function fail(message, status) { throw Object.assign(new Error(message), { status }) }
function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' })
  res.end(JSON.stringify(data))
}

async function body(req) {
  const chunks = []
  let bytes = 0
  for await (const chunk of req) {
    bytes += chunk.length
    if (bytes > 4 * 1024 * 1024) fail('请求内容过大。', 413)
    chunks.push(chunk)
  }
  try { return JSON.parse(Buffer.concat(chunks).toString()) } catch { fail('请求必须包含 JSON。', 400) }
}

function under(root, file) {
  const rel = path.relative(root, file)
  return !path.isAbsolute(rel) && rel !== '..' && !rel.startsWith('..' + path.sep)
}

export function apply(ctx) {
  const stores = new Map()
  const lifetime = new AbortController()
  ctx.effect(() => () => lifetime.abort())

  async function storeFor(agent) {
    const cwd = await fs.realpath(ctx.workingDirectory.get(agent.session))
    if (!stores.has(cwd)) stores.set(cwd, new ComposerStore(cwd))
    const store = stores.get(cwd)
    await store.assertSafeHome()
    return store
  }

  async function availableModels() {
    const { groups, failures } = await ctx.sessionController.modelCatalog()
    const models = groups.flatMap(group => group.models.map(model => ({
      provider: group.id, providerLabel: group.name, model: model.id, label: model.name
    })))
    return { models, failures }
  }

  async function dispatch(agent, modelSelection, output, prompt, inputFiles) {
    if (modelSelection) {
      const { models } = await availableModels()
      if (!models.some(row => row.provider === modelSelection.provider && row.model === modelSelection.model)) {
        fail(`所选模型已不可用，请重新选择：${modelSelection.provider} / ${modelSelection.model}`, 422)
      }
    }
    const files = await Promise.all(inputFiles.map(async name => ({
      type: 'file', attachment: await ctx.attachments.saveFile({ name, data: await fs.readFile(path.join(output, name)) })
    })))
    return ctx.subagents.startActivation({
      parent: agent, provider: 'spawn', label: '修复并编译 Typst 幻灯片', cwd: output,
      ...(modelSelection && { agentOptions: { ...modelSelection, reasoningEffort: undefined } }),
      prompt: [{ type: 'text', text: prompt }, ...files], delivery: 'caller',
      maxDepth: ctx.subagents.resolveMaxDepth(), signal: lifetime.signal
    })
  }

  async function perform(args, agent, signal, ownerAction = false) {
    const store = await storeFor(agent)
    const policy = ctx.sandboxPolicy.resolve({ session: agent.session })
    const canWrite = policy.mode === 'danger-full-access' || (policy.mode === 'workspace-write' &&
      [policy.workspaceRoot, ...(policy.additionalWritableRoots || [])].some(root => under(root, store.cwd)))
    const mutates = ['import', 'save', 'generate'].includes(args.action)
    if (mutates && !canWrite) fail('当前会话没有此工作区的写权限。', 403)
    switch (args.action) {
      case 'load': return store.load()
      case 'jobs': return store.jobs()
      case 'browse': return store.browse(args.dir)
      case 'import': return store.describe(await store.importSource(args.entry, args.root, signal), agent.id)
      case 'deck': {
        let version = args.revision
        if (!version && !canWrite) version = (await store.sourceInfo(args.sourceId)).revision
        return store.describe(await store.getSource(args.sourceId, version, signal), agent.id)
      }
      case 'save': return store.save(args.revision, args.draft)
      case 'models': return availableModels()
      case 'generate': {
        let modelSelection
        if (args.modelSelection !== undefined) {
          // An explicit owner choice applies only to this child. Agent tool calls inherit their route.
          if (!ownerAction) fail('请在编排器中选择此任务的模型。', 403)
          const { provider, model } = args.modelSelection ?? {}
          if (typeof provider !== 'string' || !provider || typeof model !== 'string' || !model) fail('生成模型无效。', 400)
          modelSelection = { provider, model }
        }
        return store.generate(args.revision, args.requestId,
          (output, prompt, inputFiles) => dispatch(agent, modelSelection, output, prompt, inputFiles), agent.id, modelSelection)
      }
      default: fail('未知的编排器操作。', 400)
    }
  }

  async function resolveAgent(sessionId) {
    if (typeof sessionId !== 'string' || !sessionId || sessionId.length > 200) fail('请先选择工作区中的一个会话。', 400)
    const result = await ctx.sessionController.resolveAgent(sessionId)
    if (result.error) fail(result.error.message, 409)
    return result.agent
  }

  function route(kind, url, handler) {
    ctx.effect(() => ctx.webServer.register({ kind, path: url, handler: async (req, res) => {
      try {
        const auth = ctx.connection.admit(req)
        if ('rejection' in auth) fail('DSH authentication required.', auth.rejection)
        if (auth.peer.principal.kind !== 'owner') fail('此工作区操作需要所有者权限。', 403)
        await handler(req, res)
      } catch (err) {
        if (!res.headersSent) send(res, err.status || 400, { ok: false, error: err.message || String(err) })
        else res.end()
      }
    } }))
  }

  route('exact', '/typst-composer/api', async (req, res) => {
    if (req.method !== 'POST') fail('Use POST.', 405)
    const sessionId = req.headers['x-typst-composer']
    if (!sessionId || !req.headers['content-type']?.startsWith('application/json')) fail('Invalid request.', 400)
    const args = await body(req)
    const agent = await resolveAgent(sessionId)
    const value = await perform(args, agent, lifetime.signal, true)
    send(res, 200, { ok: true, value })
  })

  // DSH appends the slash when matching descendants of a prefix route.
  route('prefix', '/typst-composer/preview', async (req, res) => {
    if (!['GET', 'HEAD'].includes(req.method)) fail('Use GET.', 405)
    const url = new URL(req.url, 'http://localhost')
    const match = /^\/typst-composer\/preview\/([^/]+)\/([a-f0-9]{64})\/([a-f0-9]{64})\/(\d+)\.svg$/.exec(url.pathname)
    if (!match) fail('Missing stage.', 404)
    const agent = await resolveAgent(decodeURIComponent(match[1]))
    const svg = await (await storeFor(agent)).preview(match[2], match[3], Number(match[4]))
    res.writeHead(200, { 'content-type': 'image/svg+xml', 'cache-control': 'private, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox" })
    res.end(req.method === 'HEAD' ? undefined : svg)
  })

  ctx.effect(() => ctx.tools.register({
    name: 'typst_composer', deferLoading: true,
    description: 'Read or update the current workspace Typst slide arrangement, import decks, or dispatch its saved generation job.',
    parameters: { type: 'object', required: ['action'], additionalProperties: false, properties: {
      action: { type: 'string', enum: ['load', 'browse', 'import', 'deck', 'save', 'generate', 'jobs', 'models'] },
      dir: { type: 'string' }, entry: { type: 'string' }, root: { type: 'string' }, sourceId: { type: 'string' },
      revision: { oneOf: [{ type: 'integer' }, { type: 'string' }], description: 'Draft revision for save/generate or source hash for deck.' },
      draft: { type: 'object', description: 'Draft as returned by load. In draft.items, insert {id, kind:"text", text} at any index for an editable slide of Typst markup (for example, $x^2$). Keep the author’s original string, use a unique id, and retain existing source slide references.' },
      requestId: { type: 'string', description: 'Unique generation request id, reused for a retry.' }
    } },
    async execute(args, exec) {
      if (!exec.agent) throw new Error('This tool requires a session.')
      return perform(args, exec.agent, exec.signal)
    },
    output: { schema: {}, render: (_args, value) => [{ type: 'text', text: JSON.stringify(value) }] }
  }))
}
