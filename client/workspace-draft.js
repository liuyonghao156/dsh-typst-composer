export const refKey = (id, revision) => JSON.stringify([id, revision]);
export const uid = () => crypto.randomUUID();
export const isModelRoute = r => typeof r?.provider === 'string' && r.provider.length > 0 && typeof r.model === 'string' && r.model.length > 0;
export const modelKey = r => isModelRoute(r) ? JSON.stringify([r.provider, r.model]) : '';
export const findModel = (models, route) => models.find(r => r.provider === route?.provider && r.model === route?.model);
export const modelText = r => `${r.label || r.model} · ${r.providerLabel || r.provider}`;
function readModelPreference(cwd) {
  try {
    const route = JSON.parse(localStorage.getItem(`typst-composer:model:${cwd}`));
    if (isModelRoute(route)) return { provider: route.provider, model: route.model };
  } catch { /* Browser preferences are optional. */ }
  return null;
}
export const message = error => error instanceof Error ? error.message : String(error);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const emptyPane = () => ({ tabs: [], active: null });
const decodeDraft = raw => ({
  ...raw, title: raw?.title ?? '', items: raw?.items ?? [],
  panes: [0, 1].map(i => ({ ...emptyPane(), ...raw?.panes?.[i] })),
});
export const joinPath = (dir, name) => `${dir.replace(/[\\/]$/, '')}${dir.includes('\\') ? '\\' : '/'}${name}`;

// A controller outlives its panel so an in-flight save survives sidebar navigation.
// Only the mounted panel polls. Saves are serialized, with the exact revision of
// the previous acknowledgement. A second window cannot overwrite its edits.
export class WorkspaceDraft {
  constructor(sessionId, t, navigation) {
    this.sessionId = sessionId;
    this.navigation = navigation;
    this.t = t;
    this.state = { ready: false, cwd: '', revision: null, draft: null, latest: {}, versions: {}, deckErrors: {}, jobs: [], dirty: false,
      models: [], modelsLoading: false, modelsError: '', modelSelection: null };
    this.listeners = new Set();
    this.subscribe = fn => { this.listeners.add(fn); return () => this.listeners.delete(fn); };
    this.getSnapshot = () => this.state;
    this.visible = false;
    this.reads = new Map();
    this.undoStack = [];
    this.redoStack = [];
    this.scope = new AbortController();
  }
  set(patch) {
    this.state = { ...this.state, ...patch };
    for (const fn of this.listeners) fn();
  }
  async api(action, args = {}) {
    const response = await fetch('/typst-composer/api', {
      method: 'POST', credentials: 'same-origin', cache: 'no-store', signal: this.scope.signal,
      headers: { 'Content-Type': 'application/json', 'X-Typst-Composer': this.sessionId },
      body: JSON.stringify({ action, ...args }),
    });
    let data;
    try { data = await response.json(); } catch { throw new Error(`${this.t('unknownError')} (HTTP ${response.status})`); }
    if (!response.ok || !data.ok) {
      const error = new Error(typeof data.error === 'string' ? data.error : data.error?.message || `${this.t('unknownError')} (HTTP ${response.status})`);
      error.conflict = response.status === 409 || /conflict|stale|revision mismatch/i.test(error.message);
      throw error;
    }
    return data.value;
  }
  get backupKey() { return `typst-composer:work:${this.state.cwd}`; }
  backup() {
    if (!this.state.cwd) return;
    try {
      if (!this.state.dirty) sessionStorage.removeItem(this.backupKey);
      else sessionStorage.setItem(this.backupKey, JSON.stringify({ revision: this.state.revision, draft: this.state.draft }));
    } catch { /* The Host remains the persistent store when browser storage is unavailable. */ }
  }
  attach() {
    this.visible = true;
    // A clean reopen reads changes from other sessions. Dirty local work keeps its CAS baseline.
    if (!this.state.dirty && !this.state.generating) void this.load();
    else void this.refresh();
    this.timer = setInterval(() => { if (!document.hidden) void this.refresh(); }, 4500);
    return () => { this.visible = false; clearInterval(this.timer); this.timer = null; void this.flush().catch(() => {}); };
  }
  dispose() { clearInterval(this.timer); clearTimeout(this.saveTimer); this.scope.abort(); this.listeners.clear(); }
  async load(discard = false) {
    if (this.loading || this.saving || this.state.generating || (this.state.dirty && !discard)) return;
    this.loading = true;
    this.set({ ready: false, loadError: '' });
    try {
      const result = await this.api('load');
      const serverDraft = decodeDraft(result.draft);
      let draft = serverDraft, dirty = false, conflict = false, revision = result.revision;
      if (result.cwd !== this.state.cwd) {
        this.attempt = null;
        this.set({ cwd: result.cwd, modelSelection: readModelPreference(result.cwd), pageClipboard: [] });
      }
      if (!discard) {
        try {
          const backup = JSON.parse(sessionStorage.getItem(this.backupKey));
          if (backup?.draft && !same(decodeDraft(backup.draft), serverDraft)) {
            draft = decodeDraft(backup.draft); dirty = true; conflict = backup.revision !== revision; revision = backup.revision;
          }
        } catch { /* Ignore a partial browser recovery record. */ }
      }
      this.undoStack = []; this.redoStack = [];
      this.set({ ready: true, revision, draft, jobs: result.jobs ?? [], dirty, conflict,
        saveError: '', actionError: '', notice: dirty ? this.t('recovered') : '' });
      this.backup();
      if (dirty && !conflict) this.scheduleSave();
      void this.refresh();
    } catch (error) { this.set({ loadError: message(error), retryDiscard: discard }); }
    finally { this.loading = false; }
  }
  edit(update, recordItems = false) {
    if (!this.state.ready || this.state.generating) return;
    const prev = this.state.draft;
    const draft = update(prev);
    if (draft === prev) return;
    if (recordItems) { this.undoStack.push(prev.items); if (this.undoStack.length > 60) this.undoStack.shift(); this.redoStack = []; }
    this.set({ draft, dirty: true, actionError: '', notice: '' });
    this.backup(); this.scheduleSave();
  }
  history(redo) {
    if (!this.state.ready || this.state.generating) return;
    const from = redo ? this.redoStack : this.undoStack;
    const into = redo ? this.undoStack : this.redoStack;
    if (!from.length) return;
    const current = this.state.draft.items;
    const liveText = new Map(current.filter(item => item.kind === 'text').map(item => [item.id, item]));
    // History changes the sequence. Keep current editor values for surviving pages;
    // the reverse snapshot retains their latest text when a page is removed.
    const items = from.pop().map(item => liveText.get(item.id) ?? item);
    into.push(current);
    this.edit(draft => ({ ...draft, items }));
  }
  scheduleSave() {
    clearTimeout(this.saveTimer);
    if (!this.state.conflict) this.saveTimer = setTimeout(() => { void this.flush().catch(() => {}); }, 320);
  }
  async flush() {
    clearTimeout(this.saveTimer);
    if (this.saving) return this.saving;
    if (!this.state.dirty) return;
    if (this.state.conflict) throw new Error(this.t('conflict'));
    this.saving = (async () => {
      this.set({ saving: true, saveError: '' });
      try {
        while (this.state.dirty) {
          const { revision, draft } = this.state;
          const ack = await this.api('save', { revision, draft });
          this.set({ revision: ack.revision, dirty: this.state.draft !== draft });
          this.backup();
        }
      } catch (error) {
        this.set({ saveError: message(error), conflict: Boolean(error.conflict) });
        throw error;
      } finally { this.saving = null; this.set({ saving: false }); }
    })();
    return this.saving;
  }
  cache(deck, latest) {
    const key = refKey(deck.id, deck.revision);
    const note = latest && this.state.latest[deck.id] && this.state.latest[deck.id].revision !== deck.revision;
    if (this.state.versions[key] && (!latest || this.state.latest[deck.id]?.revision === deck.revision)) return;
    this.set({ versions: { ...this.state.versions, [key]: deck },
      ...(latest ? { latest: { ...this.state.latest, [deck.id]: deck } } : {}),
      ...(note ? { notice: this.t('sourceChange') } : {}) });
  }
  async readDeck(sourceId, revision) {
    const key = refKey(sourceId, revision);
    if (revision != null && this.state.versions[key]) return;
    if (this.reads.has(key)) return this.reads.get(key);
    const request = this.api('deck', { sourceId, revision }).then(deck => {
      this.cache(deck, revision == null);
      if (this.state.deckErrors[key]) { const errors = { ...this.state.deckErrors }; delete errors[key]; this.set({ deckErrors: errors }); }
    }).catch(error => { this.set({ deckErrors: { ...this.state.deckErrors, [key]: message(error) } }); }).finally(() => this.reads.delete(key));
    this.reads.set(key, request);
    return request;
  }
  async refresh() {
    if (!this.state.ready || this.refreshing || !this.visible) return;
    this.refreshing = true;
    try {
      const { draft } = this.state;
      const requests = [...new Set(draft.panes.flatMap(pane => pane.tabs))].map(id => this.readDeck(id));
      for (const item of draft.items) {
        if (item.kind !== 'text') requests.push(this.readDeck(item.sourceId, item.revision));
      }
      requests.push(this.api('jobs').then(jobs => this.set({ jobs, jobsError: '' })).catch(error => this.set({ jobsError: message(error) })));
      await Promise.all(requests);
    } finally { this.refreshing = false; }
  }
  select(index, sourceId) {
    if (this.state.generating) return;
    this.edit(draft => ({ ...draft, panes: draft.panes.map((pane, n) => n !== index ? pane : ({
      tabs: pane.tabs.includes(sourceId) ? pane.tabs : [...pane.tabs, sourceId], active: sourceId,
    })) }));
    if (!this.state.latest[sourceId]) void this.readDeck(sourceId);
  }
  closeTab(index, id) {
    this.edit(draft => ({ ...draft, panes: draft.panes.map((pane, n) => {
      if (n !== index) return pane;
      const tabs = pane.tabs.filter(tab => tab !== id);
      return { tabs, active: id === pane.active ? tabs[Math.min(tabs.length - 1, pane.tabs.indexOf(id))] ?? null : pane.active };
    }) }));
  }
  insertPages(entries, beforeId = null) {
    if (!entries.length) return;
    this.edit(draft => {
      const index = beforeId === null ? draft.items.length : draft.items.findIndex(item => item.id === beforeId);
      if (index < 0) return draft;
      return { ...draft, items: [...draft.items.slice(0, index), ...entries, ...draft.items.slice(index)] };
    }, true);
  }
  insertTextPage(id, beforeId) {
    this.insertPages([{ id, kind: 'text', text: '' }], beforeId);
  }
  movePages(ids, beforeId) {
    if (!ids.size || ids.has(beforeId)) return;
    this.edit(draft => {
      const moving = draft.items.filter(item => ids.has(item.id));
      if (!moving.length) return draft;
      const items = draft.items.filter(item => !ids.has(item.id));
      const index = beforeId == null ? items.length : items.findIndex(item => item.id === beforeId);
      if (index < 0) return draft;
      items.splice(index, 0, ...moving);
      return items.every((item, i) => item === draft.items[i]) ? draft : { ...draft, items };
    }, true);
  }
  removePages(ids) {
    this.edit(draft => {
      const items = draft.items.filter(item => !ids.has(item.id));
      return items.length === draft.items.length ? draft : { ...draft, items };
    }, true);
  }
  updateText(id, text) {
    this.edit(draft => ({ ...draft, items: draft.items.map(item =>
      item.id === id && item.kind === 'text' ? { ...item, text } : item) }));
  }
  insert(payload, beforeId = null) {
    if (!payload || payload.sessionId !== this.sessionId) return;
    if (payload.itemId) return this.movePages(new Set([payload.itemId]), beforeId);
    const { sourceId, revision, slideId } = payload;
    if (this.state.versions[refKey(sourceId, revision)]?.slides.some(slide => slide.id === slideId)) {
      this.insertPages([{ id: uid(), sourceId, revision, slideId }], beforeId);
    }
  }
  async loadModels() {
    if (this.state.modelsLoading) return;
    this.set({ modelsLoading: true, modelsError: '' });
    try {
      const result = await this.api('models');
      if (!Array.isArray(result?.models)) throw new Error(this.t('unknownError'));
      const failed = (result.failures || []).map(row => row.name || row.id).filter(Boolean);
      this.set({ models: result.models.filter(isModelRoute), modelsError: failed.join(', ') });
    } catch (error) { this.set({ models: [], modelsError: message(error) }); }
    finally { this.set({ modelsLoading: false }); }
  }
  get dispatchKey() { return `typst-composer:dispatch:${this.state.cwd}`; }
  clearAttempt() {
    this.attempt = null;
    try { sessionStorage.removeItem(this.dispatchKey); } catch { /* Optional retry recovery. */ }
  }
  chooseModel(route) {
    const modelSelection = route ? { provider: route.provider, model: route.model } : null;
    if (this.state.generating || modelKey(modelSelection) === modelKey(this.state.modelSelection)) return;
    this.clearAttempt();
    this.set({ modelSelection, actionError: '' });
    try {
      const key = `typst-composer:model:${this.state.cwd}`;
      if (modelSelection) localStorage.setItem(key, JSON.stringify(modelSelection));
      else localStorage.removeItem(key);
    } catch { /* The in-memory choice still applies. */ }
  }
  async generate() {
    const { modelSelection, models } = this.state;
    if (!this.state.ready || this.state.generating || !this.state.draft.items.length || this.state.conflict || (modelSelection && !findModel(models, modelSelection))) return;
    // Take the edit lock before the first await. An earlier autosave may still
    // be in flight; flush drains it and saves this exact displayed draft.
    this.set({ generating: true, actionError: '', notice: '' });
    try {
      await this.flush();
      const revision = this.state.revision;
      // Preserve request identity when the server accepted dispatch but its reply was lost.
      let attempt = this.attempt;
      try { if (!attempt) attempt = JSON.parse(sessionStorage.getItem(this.dispatchKey)); } catch { /* Optional recovery. */ }
      if (!attempt?.requestId || (attempt.sessionId && attempt.sessionId !== this.sessionId) ||
          attempt.revision !== revision || modelKey(attempt.modelSelection) !== modelKey(modelSelection)) {
        attempt = { sessionId: this.sessionId, revision, requestId: uid(), ...(modelSelection ? { modelSelection } : {}) };
      }
      this.attempt = attempt;
      try { sessionStorage.setItem(this.dispatchKey, JSON.stringify(attempt)); } catch { /* Optional recovery. */ }
      const job = await this.api('generate', { revision, requestId: attempt.requestId, ...(modelSelection ? { modelSelection } : {}) });
      this.clearAttempt();
      this.set({ jobs: [job, ...this.state.jobs.filter(row => row.id !== job.id)] });
    } catch (error) { this.set({ actionError: message(error), ...(error.conflict ? { conflict: true } : {}) }); }
    finally { this.set({ generating: false }); }
  }
}
