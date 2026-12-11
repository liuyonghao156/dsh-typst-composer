// Generated from client/ by npm run build:client.
window.__ModuleLoader__.load({ id: "@local/typst-composer", factory(require) {
var typstComposer = (() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // client/entry.js
  var entry_exports = {};
  __export(entry_exports, {
    default: () => entry_default
  });
  var import_react5 = __require("react");

  // client/locale.js
  var PANEL = "typst-composer";
  var translations = {
    panel: ["Typst 编排器", "Typst Composer"],
    sourceA: ["来源 A", "Source A"],
    sourceB: ["来源 B", "Source B"],
    target: ["目标讲稿", "New deck"],
    open: ["打开讲稿", "Open deck"],
    close: ["关闭", "Close"],
    generate: ["生成新讲稿", "Generate deck"],
    generating: ["正在派发…", "Dispatching…"],
    return: ["返回会话", "Back to chat"],
    targetWidth: ["目标讲稿宽度", "New deck width"],
    resizePanes: ["拖动或用左右方向键调整栏宽，双击或按 Enter 恢复默认比例", "Drag or use the arrow keys to resize. Double-click or press Enter to reset."],
    generationModel: ["生成模型", "Generation model"],
    inheritModel: ["跟随当前会话", "Use current session model"],
    loadingModels: ["正在载入模型…", "Loading models…"],
    noModels: ["没有可单独选择的模型。", "No individual models are available."],
    modelsFailed: ["无法载入模型列表", "Could not load models"],
    providerModelsFailed: ["部分供应商的模型未能载入", "Some providers could not be loaded"],
    unavailableModel: ["所选模型不可用。请重新选择，或刷新列表。", "The selected model is unavailable. Choose another option or refresh."],
    noSession: ["先在侧栏打开工作区会话，再进入编排器。", "Open a workspace conversation in the sidebar, then return here."],
    loading: ["正在载入…", "Loading…"],
    saving: ["正在保存…", "Saving…"],
    saved: ["草稿已保存", "Draft saved"],
    unsaved: ["更改尚未保存", "Unsaved changes"],
    retry: ["重试", "Retry"],
    reload: ["使用工作区已保存的版本", "Use saved workspace version"],
    conflict: ["工作区草稿已更改。本窗口的编辑已保留。", "The workspace draft changed. Your local edits are retained."],
    discard: ["放弃本窗口编辑并重新载入", "Discard local edits and reload"],
    cancel: ["取消", "Cancel"],
    export: ["下载本地草稿 JSON", "Download local draft JSON"],
    noDeck: ["打开一份 Typst 讲稿即可浏览页面。", "Open a Typst deck to browse its slides."],
    empty: ["将来源页拖到这里，或点击 + 插入文字页。", "Drop slides here, or use + to insert a text slide."],
    insertText: ["在第 {n} 个位置插入文字页", "Insert a text slide at position {n}"],
    textPage: ["第 {n} 页文字", "Text for slide {n}"],
    textHint: ["输入文字或 Typst 公式，如 $x^2$；留空可创建空白页", "Enter text or a Typst formula such as $x^2$, or leave blank"],
    add: ["添加", "Add"],
    remove: ["移除", "Remove"],
    up: ["上移", "Move up"],
    down: ["下移", "Move down"],
    title: ["新讲稿名称", "Deck name"],
    untitled: ["未命名讲稿", "Untitled deck"],
    slides: ["{n} 张幻灯片", "{n} slides"],
    stages: ["{n} 个阶段", "{n} stages"],
    stage: ["阶段 {n}", "Stage {n}"],
    previews: ["查看渐显阶段", "View build stages"],
    enlarge: ["放大预览", "Enlarge preview"],
    missing: ["页面暂不可用", "Slide unavailable"],
    missingImage: ["无法显示这张预览图", "Preview unavailable"],
    sourcePage: ["第 {n} 张", "Slide {n}"],
    previous: ["上一阶段", "Previous stage"],
    next: ["下一阶段", "Next stage"],
    older: ["已固定旧版本", "Earlier revision"],
    undo: ["撤销", "Undo"],
    redo: ["重做", "Redo"],
    recent: ["已打开的讲稿", "Open decks"],
    browse: ["浏览项目", "Browse projects"],
    parent: ["上一级", "Up one folder"],
    entry: ["Typst 入口文件", "Typst entry file"],
    entryHint: ["输入 .typ 文件路径或在下方选择", "Enter a .typ path or select a file below"],
    root: ["工程根目录（可选）", "Project root (optional)"],
    rootHint: ["默认使用入口文件所在目录", "Defaults to the entry file’s directory"],
    compile: ["编译并打开", "Compile and open"],
    compiling: ["正在编译预览…", "Compiling previews…"],
    noFiles: ["这个目录没有子目录或 .typ 文件。", "No folders or .typ files here."],
    refresh: ["重新读取", "Refresh"],
    jobs: ["生成记录", "Generation history"],
    session: ["查看 Agent 会话", "Open agent conversation"],
    preparing: ["准备中", "Preparing"],
    running: ["生成中", "Generating"],
    complete: ["已完成", "Complete"],
    error: ["出错", "Error"],
    review: ["待核对", "Review needed"],
    jobsFailed: ["生成记录更新失败", "Could not refresh generation history"],
    openFailed: ["无法载入工作区", "Could not load workspace"],
    unknownError: ["请求失败", "Request failed"],
    sourceChange: ["来源已更新。已选页仍使用加入时的版本。", "Source updated. Selected slides retain their original revisions."],
    recovered: ["已恢复本窗口的编辑。", "Recovered your local edits."],
    added: ["已添加「{title}」", "Added “{title}”"],
    invalidDrag: ["请从当前编排器拖入页面。", "Drag a slide from this composer."],
    output: ["输出目录", "Output folder"],
    thumbnail: ["缩略图", "Thumbnail"],
    backToComposer: ["返回编排器", "Back to composer"],
    sortInsert: ["插入", "Insert"],
    sortCopy: ["复制", "Copy"],
    sortPaste: ["粘贴", "Paste"],
    sortDelete: ["删除", "Delete"],
    sortEmptyText: ["双击输入文字", "Double-click to add text"],
    sortEditText: ["编辑文字页", "Edit text slide"],
    sortEmpty: ["点击「插入」添加第一张文字页。", "Use Insert to add your first text slide."],
    sortSelected: ["已选 {n} 页", "{n} slides selected"],
    sortCopied: ["已复制 {n} 页", "Copied {n} slides"],
    preview: ["页面预览", "Slide preview"],
    warnings: ["来源提示", "Source notices"],
    paneNav: ["选择编排栏", "Choose a pane"],
    folderOpen: ["打开文件夹", "Open folder"],
    pdfOpen: ["打开 PDF", "Open PDF"],
    reportOpen: ["检查报告", "Verification report"],
    childUnknown: ["尚未找到此任务的父会话。", "This job’s parent conversation is unavailable."],
    physical: ["物理页", "Rendered page"],
    refreshError: ["来源更新失败，正在显示上次的预览。", "Source refresh failed. Showing the last preview."],
    dragHelp: ["拖动调整顺序", "Drag to reorder"],
    rootMore: ["指定工程根目录", "Set project root"]
  };
  var dictionary = (language) => Object.fromEntries(Object.entries(translations).map(([key, pair]) => [key, pair[language]]));

  // client/workspace-draft.js
  var refKey = (id, revision) => JSON.stringify([id, revision]);
  var uid = () => crypto.randomUUID();
  var isModelRoute = (r) => typeof r?.provider === "string" && r.provider.length > 0 && typeof r.model === "string" && r.model.length > 0;
  var modelKey = (r) => isModelRoute(r) ? JSON.stringify([r.provider, r.model]) : "";
  var findModel = (models, route) => models.find((r) => r.provider === route?.provider && r.model === route?.model);
  var modelText = (r) => `${r.label || r.model} · ${r.providerLabel || r.provider}`;
  function readModelPreference(cwd) {
    try {
      const route = JSON.parse(localStorage.getItem(`typst-composer:model:${cwd}`));
      if (isModelRoute(route)) return { provider: route.provider, model: route.model };
    } catch {
    }
    return null;
  }
  var message = (error) => error instanceof Error ? error.message : String(error);
  var same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  var emptyPane = () => ({ tabs: [], active: null });
  var decodeDraft = (raw) => ({
    ...raw,
    title: raw?.title ?? "",
    items: raw?.items ?? [],
    panes: [0, 1].map((i) => ({ ...emptyPane(), ...raw?.panes?.[i] }))
  });
  var joinPath = (dir, name) => `${dir.replace(/[\\/]$/, "")}${dir.includes("\\") ? "\\" : "/"}${name}`;
  var WorkspaceDraft = class {
    constructor(sessionId, t, navigation) {
      this.sessionId = sessionId;
      this.navigation = navigation;
      this.t = t;
      this.state = {
        ready: false,
        cwd: "",
        revision: null,
        draft: null,
        latest: {},
        versions: {},
        deckErrors: {},
        jobs: [],
        dirty: false,
        models: [],
        modelsLoading: false,
        modelsError: "",
        modelSelection: null
      };
      this.listeners = /* @__PURE__ */ new Set();
      this.subscribe = (fn) => {
        this.listeners.add(fn);
        return () => this.listeners.delete(fn);
      };
      this.getSnapshot = () => this.state;
      this.visible = false;
      this.reads = /* @__PURE__ */ new Map();
      this.undoStack = [];
      this.redoStack = [];
      this.scope = new AbortController();
    }
    set(patch) {
      this.state = { ...this.state, ...patch };
      for (const fn of this.listeners) fn();
    }
    async api(action, args = {}) {
      const response = await fetch("/typst-composer/api", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        signal: this.scope.signal,
        headers: { "Content-Type": "application/json", "X-Typst-Composer": this.sessionId },
        body: JSON.stringify({ action, ...args })
      });
      let data;
      try {
        data = await response.json();
      } catch {
        throw new Error(`${this.t("unknownError")} (HTTP ${response.status})`);
      }
      if (!response.ok || !data.ok) {
        const error = new Error(typeof data.error === "string" ? data.error : data.error?.message || `${this.t("unknownError")} (HTTP ${response.status})`);
        error.conflict = response.status === 409 || /conflict|stale|revision mismatch/i.test(error.message);
        throw error;
      }
      return data.value;
    }
    get backupKey() {
      return `typst-composer:work:${this.state.cwd}`;
    }
    backup() {
      if (!this.state.cwd) return;
      try {
        if (!this.state.dirty) sessionStorage.removeItem(this.backupKey);
        else sessionStorage.setItem(this.backupKey, JSON.stringify({ revision: this.state.revision, draft: this.state.draft }));
      } catch {
      }
    }
    attach() {
      this.visible = true;
      if (!this.state.dirty && !this.state.generating) void this.load();
      else void this.refresh();
      this.timer = setInterval(() => {
        if (!document.hidden) void this.refresh();
      }, 4500);
      return () => {
        this.visible = false;
        clearInterval(this.timer);
        this.timer = null;
        void this.flush().catch(() => {
        });
      };
    }
    dispose() {
      clearInterval(this.timer);
      clearTimeout(this.saveTimer);
      this.scope.abort();
      this.listeners.clear();
    }
    async load(discard = false) {
      if (this.loading || this.saving || this.state.generating || this.state.dirty && !discard) return;
      this.loading = true;
      this.set({ ready: false, loadError: "" });
      try {
        const result = await this.api("load");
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
              draft = decodeDraft(backup.draft);
              dirty = true;
              conflict = backup.revision !== revision;
              revision = backup.revision;
            }
          } catch {
          }
        }
        this.undoStack = [];
        this.redoStack = [];
        this.set({
          ready: true,
          revision,
          draft,
          jobs: result.jobs ?? [],
          dirty,
          conflict,
          saveError: "",
          actionError: "",
          notice: dirty ? this.t("recovered") : ""
        });
        this.backup();
        if (dirty && !conflict) this.scheduleSave();
        void this.refresh();
      } catch (error) {
        this.set({ loadError: message(error), retryDiscard: discard });
      } finally {
        this.loading = false;
      }
    }
    edit(update, recordItems = false) {
      if (!this.state.ready || this.state.generating) return;
      const prev = this.state.draft;
      const draft = update(prev);
      if (draft === prev) return;
      if (recordItems) {
        this.undoStack.push(prev.items);
        if (this.undoStack.length > 60) this.undoStack.shift();
        this.redoStack = [];
      }
      this.set({ draft, dirty: true, actionError: "", notice: "" });
      this.backup();
      this.scheduleSave();
    }
    history(redo) {
      if (!this.state.ready || this.state.generating) return;
      const from = redo ? this.redoStack : this.undoStack;
      const into = redo ? this.undoStack : this.redoStack;
      if (!from.length) return;
      const current = this.state.draft.items;
      const liveText = new Map(current.filter((item) => item.kind === "text").map((item) => [item.id, item]));
      const items = from.pop().map((item) => liveText.get(item.id) ?? item);
      into.push(current);
      this.edit((draft) => ({ ...draft, items }));
    }
    scheduleSave() {
      clearTimeout(this.saveTimer);
      if (!this.state.conflict) this.saveTimer = setTimeout(() => {
        void this.flush().catch(() => {
        });
      }, 320);
    }
    async flush() {
      clearTimeout(this.saveTimer);
      if (this.saving) return this.saving;
      if (!this.state.dirty) return;
      if (this.state.conflict) throw new Error(this.t("conflict"));
      this.saving = (async () => {
        this.set({ saving: true, saveError: "" });
        try {
          while (this.state.dirty) {
            const { revision, draft } = this.state;
            const ack = await this.api("save", { revision, draft });
            this.set({ revision: ack.revision, dirty: this.state.draft !== draft });
            this.backup();
          }
        } catch (error) {
          this.set({ saveError: message(error), conflict: Boolean(error.conflict) });
          throw error;
        } finally {
          this.saving = null;
          this.set({ saving: false });
        }
      })();
      return this.saving;
    }
    cache(deck, latest) {
      const key = refKey(deck.id, deck.revision);
      const note = latest && this.state.latest[deck.id] && this.state.latest[deck.id].revision !== deck.revision;
      if (this.state.versions[key] && (!latest || this.state.latest[deck.id]?.revision === deck.revision)) return;
      this.set({
        versions: { ...this.state.versions, [key]: deck },
        ...latest ? { latest: { ...this.state.latest, [deck.id]: deck } } : {},
        ...note ? { notice: this.t("sourceChange") } : {}
      });
    }
    async readDeck(sourceId, revision) {
      const key = refKey(sourceId, revision);
      if (revision != null && this.state.versions[key]) return;
      if (this.reads.has(key)) return this.reads.get(key);
      const request = this.api("deck", { sourceId, revision }).then((deck) => {
        this.cache(deck, revision == null);
        if (this.state.deckErrors[key]) {
          const errors = { ...this.state.deckErrors };
          delete errors[key];
          this.set({ deckErrors: errors });
        }
      }).catch((error) => {
        this.set({ deckErrors: { ...this.state.deckErrors, [key]: message(error) } });
      }).finally(() => this.reads.delete(key));
      this.reads.set(key, request);
      return request;
    }
    async refresh() {
      if (!this.state.ready || this.refreshing || !this.visible) return;
      this.refreshing = true;
      try {
        const { draft } = this.state;
        const requests = [...new Set(draft.panes.flatMap((pane) => pane.tabs))].map((id) => this.readDeck(id));
        for (const item of draft.items) {
          if (item.kind !== "text") requests.push(this.readDeck(item.sourceId, item.revision));
        }
        requests.push(this.api("jobs").then((jobs) => this.set({ jobs, jobsError: "" })).catch((error) => this.set({ jobsError: message(error) })));
        await Promise.all(requests);
      } finally {
        this.refreshing = false;
      }
    }
    select(index, sourceId) {
      if (this.state.generating) return;
      this.edit((draft) => ({ ...draft, panes: draft.panes.map((pane, n) => n !== index ? pane : {
        tabs: pane.tabs.includes(sourceId) ? pane.tabs : [...pane.tabs, sourceId],
        active: sourceId
      }) }));
      if (!this.state.latest[sourceId]) void this.readDeck(sourceId);
    }
    closeTab(index, id) {
      this.edit((draft) => ({ ...draft, panes: draft.panes.map((pane, n) => {
        if (n !== index) return pane;
        const tabs = pane.tabs.filter((tab) => tab !== id);
        return { tabs, active: id === pane.active ? tabs[Math.min(tabs.length - 1, pane.tabs.indexOf(id))] ?? null : pane.active };
      }) }));
    }
    insertPages(entries, beforeId = null) {
      if (!entries.length) return;
      this.edit((draft) => {
        const index = beforeId === null ? draft.items.length : draft.items.findIndex((item) => item.id === beforeId);
        if (index < 0) return draft;
        return { ...draft, items: [...draft.items.slice(0, index), ...entries, ...draft.items.slice(index)] };
      }, true);
    }
    insertTextPage(id, beforeId) {
      this.insertPages([{ id, kind: "text", text: "" }], beforeId);
    }
    movePages(ids, beforeId) {
      if (!ids.size || ids.has(beforeId)) return;
      this.edit((draft) => {
        const moving = draft.items.filter((item) => ids.has(item.id));
        if (!moving.length) return draft;
        const items = draft.items.filter((item) => !ids.has(item.id));
        const index = beforeId == null ? items.length : items.findIndex((item) => item.id === beforeId);
        if (index < 0) return draft;
        items.splice(index, 0, ...moving);
        return items.every((item, i) => item === draft.items[i]) ? draft : { ...draft, items };
      }, true);
    }
    removePages(ids) {
      this.edit((draft) => {
        const items = draft.items.filter((item) => !ids.has(item.id));
        return items.length === draft.items.length ? draft : { ...draft, items };
      }, true);
    }
    updateText(id, text) {
      this.edit((draft) => ({ ...draft, items: draft.items.map((item) => item.id === id && item.kind === "text" ? { ...item, text } : item) }));
    }
    insert(payload, beforeId = null) {
      if (!payload || payload.sessionId !== this.sessionId) return;
      if (payload.itemId) return this.movePages(/* @__PURE__ */ new Set([payload.itemId]), beforeId);
      const { sourceId, revision, slideId } = payload;
      if (this.state.versions[refKey(sourceId, revision)]?.slides.some((slide) => slide.id === slideId)) {
        this.insertPages([{ id: uid(), sourceId, revision, slideId }], beforeId);
      }
    }
    async loadModels() {
      if (this.state.modelsLoading) return;
      this.set({ modelsLoading: true, modelsError: "" });
      try {
        const result = await this.api("models");
        if (!Array.isArray(result?.models)) throw new Error(this.t("unknownError"));
        const failed = (result.failures || []).map((row) => row.name || row.id).filter(Boolean);
        this.set({ models: result.models.filter(isModelRoute), modelsError: failed.join(", ") });
      } catch (error) {
        this.set({ models: [], modelsError: message(error) });
      } finally {
        this.set({ modelsLoading: false });
      }
    }
    get dispatchKey() {
      return `typst-composer:dispatch:${this.state.cwd}`;
    }
    clearAttempt() {
      this.attempt = null;
      try {
        sessionStorage.removeItem(this.dispatchKey);
      } catch {
      }
    }
    chooseModel(route) {
      const modelSelection = route ? { provider: route.provider, model: route.model } : null;
      if (this.state.generating || modelKey(modelSelection) === modelKey(this.state.modelSelection)) return;
      this.clearAttempt();
      this.set({ modelSelection, actionError: "" });
      try {
        const key = `typst-composer:model:${this.state.cwd}`;
        if (modelSelection) localStorage.setItem(key, JSON.stringify(modelSelection));
        else localStorage.removeItem(key);
      } catch {
      }
    }
    async generate() {
      const { modelSelection, models } = this.state;
      if (!this.state.ready || this.state.generating || !this.state.draft.items.length || this.state.conflict || modelSelection && !findModel(models, modelSelection)) return;
      this.set({ generating: true, actionError: "", notice: "" });
      try {
        await this.flush();
        const revision = this.state.revision;
        let attempt = this.attempt;
        try {
          if (!attempt) attempt = JSON.parse(sessionStorage.getItem(this.dispatchKey));
        } catch {
        }
        if (!attempt?.requestId || attempt.sessionId && attempt.sessionId !== this.sessionId || attempt.revision !== revision || modelKey(attempt.modelSelection) !== modelKey(modelSelection)) {
          attempt = { sessionId: this.sessionId, revision, requestId: uid(), ...modelSelection ? { modelSelection } : {} };
        }
        this.attempt = attempt;
        try {
          sessionStorage.setItem(this.dispatchKey, JSON.stringify(attempt));
        } catch {
        }
        const job = await this.api("generate", { revision, requestId: attempt.requestId, ...modelSelection ? { modelSelection } : {} });
        this.clearAttempt();
        this.set({ jobs: [job, ...this.state.jobs.filter((row) => row.id !== job.id)] });
      } catch (error) {
        this.set({ actionError: message(error), ...error.conflict ? { conflict: true } : {} });
      } finally {
        this.set({ generating: false });
      }
    }
  };

  // client/ui.js
  var import_react = __toESM(__require("react"), 1);
  var import_react_dom = __require("react-dom");
  var paths = {
    panel: "M3 4h18v13H3z M8 21l4-4 4 4 M7 8h4v5H7z M14 8h3m-3 3h3",
    add: "M12 5v14m-7-7h14",
    close: "M6 6l12 12M18 6L6 18",
    left: "M14 5l-7 7 7 7",
    right: "M10 5l7 7-7 7",
    up: "M5 15l7-7 7 7",
    down: "M5 9l7 7 7-7",
    trash: "M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7",
    deck: "M3 4h15v11H3zM7 19h14V8",
    folder: "M3 7V5h6l2 2h10v12H3z",
    file: "M6 3h8l4 4v14H6z M14 3v5h4",
    generate: "M4 12h13m-6-6 6 6-6 6m8-15v4m-2-2h4",
    check: "M4 12l5 5L20 6",
    undo: "M9 5L4 10l5 5M5 10h8a6 6 0 016 6",
    redo: "M15 5l5 5-5 5m4-5h-8a6 6 0 00-6 6",
    stages: "M3 8l9-5 9 5-9 5z M3 12l9 5 9-5M3 16l9 5 9-5",
    grip: "M8 6h1m6 0h1M8 12h1m6 0h1M8 18h1m6 0h1",
    text: "M4 7V4h16v3 M12 4v16 M8 20h8",
    thumbnail: "M3 4h7v6H3z M14 4h7v6h-7z M3 14h7v6H3z M14 14h7v6h-7z",
    insertPage: "M10 3H5v18h13V14 M18 2v7 M14.5 5.5h7",
    copy: "M8 7h12v14H8z M16 3H4v14",
    paste: "M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 11h8m-8 4h6",
    expand: "M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6",
    history: "M3 11a9 9 0 119 10M3 5v6h6m3-5v6l4 2"
  };
  function Icon({ name, size = 16 }) {
    return (0, import_react.createElement)("svg", {
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.65,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      focusable: "false",
      "aria-hidden": true
    }, (0, import_react.createElement)("path", { d: paths[name] }));
  }
  function Button({ label, icon, compact = false, kind = "", ...props }) {
    return (0, import_react.createElement)(
      "button",
      { type: "button", className: `tc-btn ${compact ? "tc-icon" : ""} ${kind}`, title: label, "aria-label": label, ...props },
      icon && (0, import_react.createElement)(Icon, { name: icon }),
      !compact && label
    );
  }
  function Dialog({ title, onClose, children, wide = false, closeLabel, initialFocus }) {
    const ref = (0, import_react.useRef)(null), id = (0, import_react.useId)();
    (0, import_react.useEffect)(() => {
      const el = ref.current;
      el.showModal();
      initialFocus?.current?.focus();
      return () => {
        if (el.open) el.close();
      };
    }, [initialFocus]);
    return (0, import_react_dom.createPortal)((0, import_react.createElement)(
      "div",
      { className: "tc-root tc-dialog-layer", "data-window-drag-exclude": "" },
      (0, import_react.createElement)(
        "dialog",
        {
          ref,
          className: `tc-dialog ${wide ? "tc-wide" : ""}`,
          "aria-labelledby": id,
          "data-window-drag-exclude": "",
          "data-shortcut-modal": PANEL,
          onClose: (e) => {
            if (!e.currentTarget.open) onClose();
          }
        },
        (0, import_react.createElement)(
          "div",
          { className: "tc-modalhead" },
          (0, import_react.createElement)("h2", { id }, title),
          (0, import_react.createElement)(Button, { label: closeLabel, icon: "close", compact: true, "data-window-drag-exclude": "", onClick: () => ref.current.close() })
        ),
        children
      )
    ), document.body);
  }
  function PreviewImage({ url, alt, t, eager = false }) {
    const [failed, fail] = (0, import_react.useState)(false);
    (0, import_react.useEffect)(() => {
      fail(false);
    }, [url]);
    return url && !failed ? (0, import_react.createElement)("img", { src: url, alt, loading: eager ? "eager" : "lazy", decoding: "async", draggable: false, onError: () => fail(true) }) : (0, import_react.createElement)("span", { className: "tc-image-error" }, t("missingImage"));
  }
  function StagePreview({ t, slide, initial, onClose }) {
    const [index, setIndex] = (0, import_react.useState)(initial);
    const last = slide.stages.length - 1;
    return (0, import_react.createElement)(
      Dialog,
      { title: slide.title ?? t("preview"), closeLabel: t("close"), onClose, wide: true },
      (0, import_react.createElement)("div", { className: "tc-bigimage" }, (0, import_react.createElement)(PreviewImage, { url: slide.stages[index]?.url, alt: slide.title, t, eager: true })),
      last > 0 && (0, import_react.createElement)(
        "div",
        { className: "tc-stepper" },
        (0, import_react.createElement)(Button, { label: t("previous"), icon: "left", disabled: index === 0, onClick: () => setIndex((i) => i - 1) }),
        (0, import_react.createElement)("span", null, `${index + 1} / ${last + 1}`),
        (0, import_react.createElement)(Button, { label: t("next"), icon: "right", disabled: index === last, onClick: () => setIndex((i) => i + 1) })
      )
    );
  }
  function Thumb({ slide, index, onPreview, t }) {
    return (0, import_react.createElement)("button", {
      type: "button",
      className: "tc-thumb",
      title: t("enlarge"),
      "aria-label": `${t("enlarge")} · ${slide.title || ""}`,
      onClick: () => onPreview(slide, index)
    }, (0, import_react.createElement)(PreviewImage, { url: slide.stages[index]?.url, alt: slide.title, t }), (0, import_react.createElement)("span", { className: "tc-zoom" }, (0, import_react.createElement)(Icon, { name: "expand" })));
  }

  // client/composer.js
  var import_react4 = __toESM(__require("react"), 1);

  // client/thumbnail.js
  var import_react3 = __toESM(__require("react"), 1);

  // client/sorter-grid.js
  var import_react2 = __toESM(__require("react"), 1);
  function sorterSpan(ids, first, last, base = [], toggle = false) {
    const next = new Set(base);
    const a = ids.indexOf(first), b = ids.indexOf(last);
    if (a < 0 || b < 0) return next;
    for (let i = Math.min(a, b); i <= Math.max(a, b); i++) {
      if (toggle && next.has(ids[i])) next.delete(ids[i]);
      else next.add(ids[i]);
    }
    return next;
  }
  function sorterPick(ids, id, additive, extend, base, anchor) {
    if (!id) return additive || extend ? base : /* @__PURE__ */ new Set();
    return sorterSpan(ids, extend ? anchor ?? id : id, id, additive ? base : [], additive && !extend);
  }
  function sorterNearest(boxes, x, y) {
    let best = -1, bestY = Infinity, bestX = Infinity;
    for (let i = 0; i < boxes.length; i++) {
      const r = boxes[i];
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const dx = Math.max(r.left - x, 0, x - r.right);
      if (dy < bestY || dy === bestY && dx < bestX) {
        best = i;
        bestY = dy;
        bestX = dx;
      }
    }
    return best;
  }
  function sorterDrop(boxes, x, y, moving) {
    const i = sorterNearest(boxes, x, y);
    if (i < 0) return null;
    const tile = boxes[i];
    let cut = i + Number(x >= (tile.left + tile.right) / 2);
    if (y < boxes[0].top) cut = 0;
    if (y > boxes[boxes.length - 1].bottom) cut = boxes.length;
    const before = boxes.slice(cut).find((box) => !moving.has(box.id));
    if (cut === i + 1 && !moving.has(tile.id)) return { beforeId: before?.id ?? null, marker: tile.id, side: "after" };
    if (before) return { beforeId: before.id, marker: before.id, side: "before" };
    const last = boxes.findLast((box) => !moving.has(box.id));
    return last ? { beforeId: null, marker: last.id, side: "after" } : null;
  }
  function sorterChangesOrder(ids, moving, beforeId) {
    const start = ids.findIndex((id) => moving.has(id));
    if (start < 0) return false;
    const end = start + moving.size;
    return (ids[end] ?? null) !== beforeId || !ids.slice(start, end).every((id) => moving.has(id));
  }
  function SorterGrid({ items, selected, onSelect, onMove, onEdit, renderPage, t, gridRef }) {
    const uid2 = import_react2.default.useId();
    const fallbackRef = (0, import_react2.useRef)(null), rootRef = gridRef || fallbackRef;
    const gesture = (0, import_react2.useRef)(null), anchor = (0, import_react2.useRef)(null), marquee = (0, import_react2.useRef)(null);
    const [active, setActive] = (0, import_react2.useState)(null);
    const [mark, setMark] = (0, import_react2.useState)(null);
    const ids = items.map((item) => item.id);
    const current = ids.includes(active) ? active : ids.find((id) => selected.has(id)) ?? ids[0];
    const interactive = (target) => target?.closest?.('input,textarea,select,button,a[href],[contenteditable]:not([contenteditable="false"]),[role="textbox"]');
    const sameSet = (a, b) => a.size === b.size && [...a].every((id) => b.has(id));
    const tiles = (root) => [...root.querySelectorAll(".tc-sort-tile[data-item-id]")];
    function bounds(root) {
      const rect = root.getBoundingClientRect();
      return { left: rect.left + root.clientLeft, top: rect.top + root.clientTop };
    }
    function contentPoint(root, x, y) {
      const view = bounds(root);
      return {
        x: root.scrollLeft + Math.max(0, Math.min(root.clientWidth, x - view.left)),
        y: root.scrollTop + Math.max(0, Math.min(root.clientHeight, y - view.top))
      };
    }
    function measure(root) {
      const view = bounds(root);
      const dx = root.scrollLeft - view.left, dy = root.scrollTop - view.top;
      return tiles(root).map((tile) => {
        const r = tile.getBoundingClientRect();
        return { id: tile.dataset.itemId, left: r.left + dx, right: r.right + dx, top: r.top + dy, bottom: r.bottom + dy };
      });
    }
    function selectTile(id, additive, extend) {
      const first = ids.includes(anchor.current) ? anchor.current : current;
      const next = sorterPick(ids, id, additive, extend, selected, first);
      if (!sameSet(next, selected)) onSelect(next);
      if (!extend || !ids.includes(anchor.current)) anchor.current = extend ? first : id;
      if (id) setActive(id);
    }
    function publish(g, next) {
      if (!sameSet(g.lastSelection, next)) {
        g.lastSelection = next;
        onSelect(next);
      }
    }
    function reset(g) {
      gesture.current = null;
      cancelAnimationFrame(g.frame);
      if (g.capture.hasPointerCapture?.(g.pointer)) g.capture.releasePointerCapture(g.pointer);
      if (marquee.current) marquee.current.hidden = true;
    }
    function cancel() {
      const g = gesture.current;
      if (!g) return;
      reset(g);
      setMark(null);
      const live = new Set(ids);
      publish(g, new Set([...g.original].filter((id) => live.has(id))));
    }
    const cancelRef = (0, import_react2.useRef)(cancel);
    cancelRef.current = cancel;
    (0, import_react2.useEffect)(() => {
      const abort = () => cancelRef.current();
      const hidden = () => {
        if (document.hidden) abort();
      };
      window.addEventListener("blur", abort);
      document.addEventListener("visibilitychange", hidden);
      return () => {
        window.removeEventListener("blur", abort);
        document.removeEventListener("visibilitychange", hidden);
        if (gesture.current) reset(gesture.current);
      };
    }, []);
    (0, import_react2.useEffect)(() => {
      const g = gesture.current;
      if (g && (g.ids.length !== ids.length || ids.some((id, i) => id !== g.ids[i]))) cancel();
    }, [items]);
    function updateDrag(g) {
      if (g.width !== g.root.clientWidth || g.height !== g.root.clientHeight) {
        g.boxes = measure(g.root);
        g.width = g.root.clientWidth;
        g.height = g.root.clientHeight;
      }
      const p = contentPoint(g.root, g.x, g.y);
      if (g.itemId) {
        const drop = sorterDrop(g.boxes, p.x, p.y, g.moving);
        if (drop?.marker !== g.drop?.marker || drop?.side !== g.drop?.side) setMark(drop);
        g.drop = drop;
      } else {
        const first = g.boxes[sorterNearest(g.boxes, g.start.x, g.start.y)]?.id;
        const last = g.boxes[sorterNearest(g.boxes, p.x, p.y)]?.id;
        g.first = g.extend ? g.anchorId ?? first : first;
        g.last = last;
        publish(g, sorterSpan(g.ids, g.first, last, g.additive ? g.original : [], g.additive && !g.extend));
        const box = marquee.current;
        if (box) {
          box.hidden = false;
          Object.assign(box.style, {
            left: `${Math.min(g.start.x, p.x)}px`,
            top: `${Math.min(g.start.y, p.y)}px`,
            width: `${Math.abs(g.start.x - p.x)}px`,
            height: `${Math.abs(g.start.y - p.y)}px`
          });
        }
      }
    }
    function paint(g) {
      g.frame = 0;
      if (gesture.current !== g || !g.dragging) return;
      const { root } = g, { top } = bounds(root);
      const edge = Math.min(56, root.clientHeight / 4);
      const distance = g.y < top + edge ? g.y - top - edge : Math.max(0, g.y - (top + root.clientHeight - edge));
      const old = root.scrollTop;
      if (edge && distance) root.scrollTop += Math.sign(distance) * Math.ceil(18 * Math.min(1, Math.abs(distance) / edge));
      updateDrag(g);
      if (root.scrollTop !== old) schedule(g);
    }
    function schedule(g) {
      if (g.dragging && !g.frame) g.frame = requestAnimationFrame(() => paint(g));
    }
    function down(e) {
      const root = e.currentTarget;
      if (gesture.current || e.button !== 0 && !(e.button === 2 && e.ctrlKey) || interactive(e.target) || !root.contains(e.target)) return;
      const view = bounds(root);
      if (e.clientX < view.left || e.clientX >= view.left + root.clientWidth || e.clientY < view.top || e.clientY >= view.top + root.clientHeight) return;
      const tile = e.target.closest(".tc-sort-tile[data-item-id]");
      const capture = tile || root;
      if (e.pointerType !== "touch") e.preventDefault();
      root.focus({ preventScroll: true });
      try {
        capture.setPointerCapture?.(e.pointerId);
      } catch (error) {
        if (error.name !== "NotFoundError") throw error;
      }
      gesture.current = {
        root,
        capture,
        pointer: e.pointerId,
        itemId: tile?.dataset.itemId,
        start: contentPoint(root, e.clientX, e.clientY),
        x0: e.clientX,
        y0: e.clientY,
        x: e.clientX,
        y: e.clientY,
        ids,
        original: new Set(selected),
        lastSelection: selected,
        additive: e.ctrlKey || e.metaKey,
        extend: e.shiftKey,
        anchorId: ids.includes(anchor.current) ? anchor.current : current,
        dragging: false,
        frame: 0
      };
    }
    function track(g, e) {
      g.x = e.clientX;
      g.y = e.clientY;
      if (!g.dragging && Math.hypot(g.x - g.x0, g.y - g.y0) >= 4) {
        g.dragging = true;
        if (g.itemId) {
          const group = g.original.has(g.itemId) ? g.original : sorterPick(g.ids, g.itemId, g.additive, g.extend, g.original, g.anchorId);
          g.moving = new Set(g.ids.filter((id) => group.has(id)));
          publish(g, g.moving);
        }
      }
    }
    function move(e) {
      const g = gesture.current;
      if (!g || e.pointerId !== g.pointer) return;
      track(g, e);
      schedule(g);
    }
    function up(e) {
      const g = gesture.current;
      if (!g || e.pointerId !== g.pointer) return;
      track(g, e);
      if (g.dragging) updateDrag(g);
      reset(g);
      setMark(null);
      if (!g.dragging) selectTile(g.itemId, g.additive, g.extend);
      else if (g.itemId) {
        anchor.current = g.itemId;
        setActive(g.itemId);
        if (g.drop && sorterChangesOrder(ids, g.moving, g.drop.beforeId)) onMove(g.moving, g.drop.beforeId);
      } else {
        anchor.current = g.first;
        setActive(g.last ?? null);
      }
    }
    function key(e) {
      if (interactive(e.target) || e.nativeEvent?.isComposing || e.altKey) return;
      if (gesture.current) {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          cancel();
        }
        return;
      }
      const additive = e.ctrlKey || e.metaKey;
      if (additive && e.key.toLowerCase() === "a") {
        e.preventDefault();
        e.stopPropagation();
        onSelect(new Set(ids));
        return;
      }
      if (!ids.length) return;
      const i = ids.indexOf(current);
      let n = i;
      switch (e.key) {
        case "ArrowLeft":
          n--;
          break;
        case "ArrowRight":
          n++;
          break;
        case "ArrowUp":
        case "ArrowDown": {
          const boxes = measure(e.currentTarget), box = boxes[i];
          if (!box) return;
          const down2 = e.key === "ArrowDown";
          const adjacent = boxes.filter((r) => down2 ? r.top >= box.bottom : r.bottom <= box.top);
          const neighbor = adjacent[sorterNearest(adjacent, (box.left + box.right) / 2, down2 ? box.bottom : box.top)];
          if (neighbor) n = ids.indexOf(neighbor.id);
          break;
        }
        case "Home":
          n = 0;
          break;
        case "End":
          n = ids.length - 1;
          break;
        case " ":
          selectTile(current, !e.shiftKey || additive, e.shiftKey);
          break;
        case "Enter":
          onEdit(items[i]);
          break;
        default:
          return;
      }
      e.preventDefault();
      e.stopPropagation();
      if (e.key === " " || e.key === "Enter") return;
      n = Math.max(0, Math.min(ids.length - 1, n));
      if (additive && !e.shiftKey) setActive(ids[n]);
      else selectTile(ids[n], additive, e.shiftKey);
      tiles(e.currentTarget)[n]?.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
    return (0, import_react2.createElement)(
      "div",
      {
        ref: rootRef,
        className: "tc-sort-scroll",
        role: "listbox",
        tabIndex: 0,
        "aria-label": t("target"),
        "aria-multiselectable": true,
        "aria-activedescendant": current ? `${uid2}-${current}` : void 0,
        onPointerDown: down,
        onPointerMove: move,
        onPointerUp: up,
        onPointerCancel: (e) => {
          if (gesture.current?.pointer === e.pointerId) cancel();
        },
        onLostPointerCapture: (e) => {
          if (gesture.current?.pointer === e.pointerId) cancel();
        },
        onScroll: () => {
          if (gesture.current) schedule(gesture.current);
        },
        onKeyDown: key,
        onDragStart: (e) => {
          if (!interactive(e.target)) e.preventDefault();
        },
        onContextMenu: (e) => {
          if (!e.ctrlKey || interactive(e.target)) return;
          e.preventDefault();
          const g = gesture.current;
          if (g?.additive && !g.dragging) {
            reset(g);
            selectTile(g.itemId, true, g.extend);
          }
        }
      },
      (0, import_react2.createElement)("div", { className: "tc-sort-grid", role: "presentation" }, items.map((item, i) => (0, import_react2.createElement)("div", {
        key: item.id,
        id: `${uid2}-${item.id}`,
        role: "option",
        "aria-selected": selected.has(item.id),
        "aria-label": t("sourcePage", { n: i + 1 }),
        "data-item-id": item.id,
        "data-current": item.id === current || void 0,
        className: `tc-sort-tile${mark?.marker === item.id ? ` tc-sort-${mark.side}` : ""}`,
        onClick: (e) => {
          if (e.detail === 0 && !interactive(e.target)) selectTile(item.id, e.ctrlKey || e.metaKey, e.shiftKey);
        },
        onDoubleClick: (e) => {
          if (!interactive(e.target)) onEdit(item);
        }
      }, (0, import_react2.createElement)("div", { className: "tc-sort-sheet" }, renderPage(item, i)), (0, import_react2.createElement)("div", { className: "tc-sort-number" }, i + 1)))),
      (0, import_react2.createElement)("div", {
        ref: marquee,
        className: "tc-sort-marquee",
        hidden: true,
        "aria-hidden": true,
        style: { position: "absolute", pointerEvents: "none", boxSizing: "border-box" }
      })
    );
  }

  // client/thumbnail.js
  function ThumbnailPage({ store, state, t, onBack, onPreview }) {
    const { items } = state.draft;
    const [selected, select] = (0, import_react3.useState)(() => /* @__PURE__ */ new Set()), [editingId, edit] = (0, import_react3.useState)(null);
    const gridRef = (0, import_react3.useRef)(null), editorRef = (0, import_react3.useRef)(null), reveal = (0, import_react3.useRef)(null);
    const chosen = items.filter((item) => selected.has(item.id));
    const editing = editingId && items.find((item) => item.id === editingId && item.kind === "text");
    const clipboard = state.pageClipboard || [];
    const focusGrid = () => gridRef.current?.focus({ preventScroll: true });
    (0, import_react3.useEffect)(() => {
      focusGrid();
    }, []);
    import_react3.default.useLayoutEffect(() => {
      if (reveal.current !== null) {
        const tile = [...gridRef.current?.querySelectorAll("[data-item-id]") || []].find((node) => node.dataset.itemId === reveal.current);
        tile?.scrollIntoView({ block: "nearest", inline: "nearest" });
        reveal.current = null;
      }
    }, [items]);
    function insertionPoint() {
      if (!chosen.length) return null;
      return items[items.indexOf(chosen[chosen.length - 1]) + 1]?.id ?? null;
    }
    function insertText() {
      const id = uid();
      reveal.current = id;
      store.insertTextPage(id, insertionPoint());
      select(/* @__PURE__ */ new Set([id]));
      edit(id);
    }
    function copyPages() {
      if (!chosen.length) return;
      store.set({ pageClipboard: chosen.map((item) => ({ ...item })), notice: t("sortCopied", { n: chosen.length }) });
    }
    function pastePages() {
      if (!clipboard.length) return;
      const copies = clipboard.map((item) => ({ ...item, id: uid() }));
      reveal.current = copies[0].id;
      store.insertPages(copies, insertionPoint());
      select(new Set(copies.map((item) => item.id)));
      focusGrid();
    }
    function deletePages() {
      if (!chosen.length) return;
      const remaining = items.filter((item) => !selected.has(item.id));
      const next = remaining[Math.min(items.indexOf(chosen[0]), remaining.length - 1)];
      store.removePages(selected);
      select(new Set(next ? [next.id] : []));
      focusGrid();
    }
    function slideFor(item) {
      return state.versions[refKey(item.sourceId, item.revision)]?.slides.find((s) => s.id === item.slideId);
    }
    function openPage(item) {
      if (item.kind === "text") {
        edit(item.id);
        return;
      }
      const slide = slideFor(item);
      if (slide?.stages.length) onPreview(slide, slide.stages.length - 1);
    }
    function renderPage(item) {
      if (item.kind === "text") {
        return item.text.trim() ? (0, import_react3.createElement)("span", { className: "tc-sort-text" }, item.text) : (0, import_react3.createElement)("span", { className: "tc-sort-text-placeholder" }, (0, import_react3.createElement)(Icon, { name: "text", size: 20 }), t("sortEmptyText"));
      }
      const slide = slideFor(item);
      if (!slide) return (0, import_react3.createElement)("span", { className: "tc-sort-missing" }, t(state.deckErrors[refKey(item.sourceId, item.revision)] ? "missing" : "loading"));
      return (0, import_react3.createElement)(PreviewImage, { url: slide.stages.at(-1)?.url, alt: slide.title || "", t });
    }
    function shortcut(event) {
      if (event.defaultPrevented || event.isComposing || event.altKey || editing || event.target.closest("textarea,input,select,dialog,[contenteditable=true]")) return;
      const key = event.key.toLowerCase(), command = event.ctrlKey || event.metaKey;
      let action;
      if (command) {
        if (key === "c") action = copyPages;
        if (key === "v") action = pastePages;
        if (key === "z") action = () => store.history(event.shiftKey);
        if (key === "y") action = () => store.history(true);
      } else if (key === "delete" || key === "backspace") action = deletePages;
      else if (key === "insert") action = insertText;
      else if (key === "escape") action = onBack;
      if (action) {
        event.preventDefault();
        event.stopPropagation();
        action();
      }
    }
    const tools = [
      ["insert", "sortInsert", "insertPage", insertText, false],
      ["copy", "sortCopy", "copy", copyPages, !chosen.length],
      ["paste", "sortPaste", "paste", pastePages, !clipboard.length],
      ["delete", "sortDelete", "trash", deletePages, !chosen.length]
    ];
    return (0, import_react3.createElement)(
      "section",
      { className: "tc-sort-page", "aria-label": t("thumbnail"), onKeyDown: shortcut },
      (0, import_react3.createElement)(
        "div",
        { className: "tc-sort-tools", role: "group", "aria-label": t("thumbnail") },
        tools.map(([id, label, icon, action, disabled]) => (0, import_react3.createElement)(Button, { key: id, label: t(label), icon, disabled: disabled || Boolean(state.generating), "data-sort-action": id, onClick: action })),
        (0, import_react3.createElement)("span", { className: "tc-sort-count", role: "status" }, chosen.length > 1 ? t("sortSelected", { n: chosen.length }) : "")
      ),
      (0, import_react3.createElement)(SorterGrid, { items, selected, onSelect: select, onMove: (ids, before) => store.movePages(ids, before), onEdit: openPage, renderPage, t, gridRef }),
      !items.length && (0, import_react3.createElement)("p", { className: "tc-sort-empty" }, t("sortEmpty")),
      editing && (0, import_react3.createElement)(
        Dialog,
        { title: t("sortEditText"), closeLabel: t("close"), initialFocus: editorRef, onClose: () => {
          edit(null);
          focusGrid();
        } },
        (0, import_react3.createElement)("div", { className: "tc-form" }, (0, import_react3.createElement)("textarea", {
          className: "tc-text-editor tc-sort-editor",
          ref: editorRef,
          "aria-label": t("textPage", { n: items.indexOf(editing) + 1 }),
          placeholder: t("textHint"),
          value: editing.text,
          onChange: (e) => store.updateText(editing.id, e.target.value)
        }))
      )
    );
  }

  // client/composer.css
  var composer_default = ".tc-root { --tc-line:var(--dsw-alias-border-l2); --tc-soft:var(--dsw-alias-interactive-bg-hover); --tc-ink:var(--dsw-alias-label-primary); --tc-muted:var(--dsw-alias-label-secondary); --tc-fill:var(--dsw-alias-bg-base); --tc-blue:var(--dsw-alias-state-business-primary); --tc-accent:color-mix(in srgb,var(--tc-blue) 11%,var(--tc-fill)); container-type:inline-size; width:100%; height:100%; min-width:0; min-height:0; display:flex; flex-direction:column; overflow:hidden; background:var(--tc-fill); color:var(--tc-ink); font:14px/1.5 var(--dsw-font-family,inherit) }\n.tc-root *, .tc-root *::after { box-sizing:border-box }\n.tc-root button,.tc-root input { font:inherit; color:inherit }\n.tc-root button { cursor:pointer; border:0; background:transparent; line-height:1.3 }\n.tc-root input { width:100%; min-width:0; height:36px; border-radius:8px; border:1px solid var(--tc-line); padding:0 10px; background:var(--tc-fill) }\n.tc-root :is(button,input,textarea,select,summary):focus-visible { outline:2px solid var(--tc-blue); outline-offset:2px }\n.tc-root button:disabled { opacity:.45; cursor:default }\n.tc-root h1,.tc-root h2,.tc-root h3,.tc-root figure,.tc-root p { margin:0 }\n.tc-root h1 { font-size:clamp(18px,2.4cqi,24px); line-height:1.3; font-weight:580; letter-spacing:-.025em }\n.tc-root h2 { font-size:15px; font-weight:600; line-height:1.35 }\n.tc-root h3,.tc-root label { font-size:13px; font-weight:550 }\n.tc-root svg { flex:none }\n.tc-top { display:flex; align-items:center; justify-content:space-between; min-width:0; gap:16px; padding:18px 22px 14px; border-bottom:1px solid var(--tc-line) }\n[data-platform='darwin'] .tc-root .tc-top { padding-top:calc(10px + var(--dsh-frame-top-clearance,0px)) }\n.tc-heading { min-width:0 }\n.tc-heading p,.tc-path,.tc-browserhead bdi,.tc-source-meta bdi { font:12px/1.45 var(--ds-font-family-code,monospace); color:var(--tc-muted) }\n.tc-heading p,.tc-source-meta bdi,.tc-browserhead bdi { overflow:hidden; white-space:nowrap; text-overflow:ellipsis; direction:ltr; text-align:left }\n.tc-heading p { margin-top:3px }\n.tc-row,.tc-saved,.tc-caption,.tc-panehead h2,.tc-modalhead,.tc-formfoot,.tc-stepper,.tc-records,.tc-stagelink,.tc-recent,.tc-count { display:flex; align-items:center; gap:6px }\n.tc-row,.tc-saved { flex:none }\n.tc-saved,.tc-count,.tc-stagelink,.tc-records,.tc-target-meta,.tc-notice { font-size:12px; color:var(--tc-muted) }\n.tc-root .tc-btn { display:inline-flex; flex:none; align-items:center; justify-content:center; gap:5px; border:1px solid var(--tc-line); background:var(--tc-fill); min-height:30px; padding:5px 9px; border-radius:7px; font-size:12px; font-weight:550; white-space:normal }\n.tc-root .tc-btn:hover:enabled,.tc-root .tc-records:hover,.tc-root .tc-stagelink:hover { background:var(--tc-soft) }\n.tc-root .tc-icon { width:28px; min-height:28px; padding:4px; border-color:transparent; background:transparent }\n.tc-root .tc-primary { background:var(--tc-ink); border-color:var(--tc-ink); color:var(--tc-fill); font-size:13px; min-height:36px }\n.tc-root .tc-primary:hover:enabled { background:color-mix(in srgb,var(--tc-ink) 82%,var(--tc-fill)) }\n.tc-columns { display:grid; flex:1; min-width:0; min-height:0; grid-template-columns:repeat(2,minmax(0,1fr)) 0 clamp(var(--tc-target-min),var(--tc-target-width),calc(100% - var(--tc-sources-min))) }\n.tc-divider { position:relative; justify-self:start; width:12px; z-index:1; cursor:col-resize; touch-action:none; user-select:none; -webkit-app-region:no-drag; outline:none }\n.tc-divider::after { content:''; position:absolute; pointer-events:none; left:0; top:50%; transform:translate(-50%,-50%); width:3px; height:28px; border-radius:3px; background:var(--tc-muted) }\n.tc-divider:is(:hover,:focus-visible,:active)::after { background:var(--tc-blue) }\n.tc-divider:is(:hover,:focus-visible,:active)::before { content:''; position:absolute; pointer-events:none; inset:0 auto 0 0; width:2px; transform:translateX(-50%); background:var(--tc-blue) }\n.tc-pane { min-height:0; min-width:0; display:flex; flex-direction:column; border-right:1px solid var(--tc-line) }\n.tc-pane:last-child { border-right:none }\n.tc-panehead { display:flex; align-items:center; justify-content:space-between; gap:5px; padding:12px; min-height:52px }\n.tc-panehead h2 { white-space:nowrap }\n.tc-panehead h2 svg { color:var(--tc-muted) }\n.tc-target { background:color-mix(in srgb,var(--tc-soft) 48%,var(--tc-fill)) }\n.tc-tabs { display:flex; gap:4px; overflow-x:auto; flex:none; padding:0 12px 8px; scrollbar-width:thin; border-bottom:1px solid var(--tc-line) }\n.tc-tab { display:flex; max-width:175px; flex:none; align-items:center; border:1px solid var(--tc-line); border-radius:7px }\n.tc-tab>button:first-child { max-width:135px; padding:5px 3px 5px 8px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:12px }\n.tc-root .tc-tab .tc-icon { width:22px; min-height:24px }\n.tc-tab.tc-selected,.tc-root .tc-filerow[aria-pressed=true],.tc-root .tc-switch button[aria-pressed=true] { color:var(--tc-blue); background:var(--tc-accent); border-color:var(--tc-blue) }\n.tc-scroll { min-height:0; overflow:auto; flex:1; padding:10px 12px 18px; overscroll-behavior:contain; scrollbar-width:thin }\n.tc-source-meta { display:flex; flex-wrap:wrap; gap:2px 8px; color:var(--tc-muted); margin-bottom:9px!important; font-size:12px }\n.tc-source-meta>span { flex:none }\n.tc-cards { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr)); gap:12px; align-items:start }\n.tc-source-card,.tc-target-card { background:var(--tc-fill); border:1px solid var(--tc-line); border-radius:10px; min-width:0; position:relative; cursor:grab }\n.tc-source-card:active,.tc-target-card:active { cursor:grabbing }\n.tc-root .tc-thumb { display:block; width:100%; padding:0; position:relative; border-radius:9px 9px 0 0; overflow:hidden; background:var(--tc-soft); cursor:zoom-in; border-bottom:1px solid var(--tc-line) }\n.tc-thumb img,.tc-bigimage img { background:var(--dsw-static-neutral-00,white) }\n.tc-columns[inert] { opacity:.74 }\n.tc-thumb img { display:block; width:100%; height:auto; max-height:280px; object-fit:contain }\n.tc-zoom { position:absolute; right:5px; top:5px; color:var(--tc-ink); background:var(--tc-fill); border-radius:5px; padding:4px; display:flex; opacity:0 }\n.tc-thumb:hover .tc-zoom,.tc-thumb:focus-visible .tc-zoom { opacity:1 }\n.tc-image-error { display:grid; place-items:center; min-height:70px; font-size:12px; color:var(--tc-muted) }\n.tc-caption { padding:7px 8px; min-height:40px; gap:6px }\n.tc-number,.tc-position { font:12px/1.4 var(--ds-font-family-code,monospace); color:var(--tc-muted); font-variant-numeric:tabular-nums }\n.tc-slide-title,.tc-target-title { min-width:0; overflow-wrap:anywhere; font-size:13px; font-weight:550; line-height:1.45 }\n.tc-caption .tc-slide-title { flex:1 }\n.tc-root .tc-add { padding:4px 6px; min-height:26px }\n.tc-stagelink { margin:0 7px 6px; border-radius:5px; padding:3px 4px }\n.tc-stagegrid { display:grid; grid-template-columns:1fr 1fr; gap:6px; padding:0 8px 8px }\n.tc-stagegrid figcaption { font-size:11px; color:var(--tc-muted) }\n.tc-stagegrid .tc-thumb { border:1px solid var(--tc-line); border-radius:4px }\n.tc-empty { text-align:center; color:var(--tc-muted); display:grid; justify-items:center; gap:10px; margin:22px auto; max-width:28em; padding:15px; font-size:13px }\n.tc-drop-empty { max-width:none; margin:2px 0; padding:30px 16px; border:1px dashed var(--tc-line); border-radius:10px }\n.tc-target-controls { padding:0 12px 5px; display:grid; gap:5px }\n.tc-count { padding-top:4px }\n.tc-sequence { padding-top:4px; display:flex; flex-direction:column }\n.tc-root .tc-insert-page { width:100%; height:26px; padding:0; flex:none; display:flex; align-items:center; justify-content:center; gap:6px; color:var(--tc-blue); border-radius:5px; opacity:0 }\n.tc-insert-page::before,.tc-insert-page::after { content:''; height:1px; flex:1; background:var(--tc-line) }\n.tc-insert-page svg { border-radius:50%; background:var(--tc-accent) }\n.tc-root .tc-insert-page:is(:hover,:focus-visible,[data-empty]) { opacity:1 }\n.tc-target-card[data-kind='text'] { cursor:default }\n.tc-position[draggable] { cursor:grab; user-select:none }\n.tc-position[draggable]:active { cursor:grabbing }\n.tc-text-editor { display:block; width:100%; min-width:0; min-height:4.5em; resize:vertical; padding:7px; border:1px solid var(--tc-line); border-radius:6px; font:inherit; line-height:1.45; color:var(--tc-ink); background:var(--tc-fill); user-select:text }\n.tc-text-editor::placeholder { color:var(--tc-muted) }\n@container (max-width:700px) { .tc-root .tc-insert-page[data-before-id=''] { opacity:1 } }\n@media (hover:none), (any-pointer:coarse) { .tc-root .tc-insert-page { height:44px; opacity:1 } }\n.tc-target-card { display:grid; grid-template-columns:28px minmax(0,1fr); gap:2px; align-content:start; padding:7px; flex:none }\n.tc-position { display:flex; flex-direction:column; gap:1px; align-items:center; padding-top:2px }\n.tc-target-body { min-width:0 }\n.tc-target-body .tc-thumb { border:1px solid var(--tc-line); border-radius:5px; margin-bottom:5px }\n.tc-target-body .tc-thumb img { max-height:none }\n.tc-target-meta { overflow-wrap:anywhere; margin-top:2px }\n.tc-targetactions { justify-content:flex-end; margin-top:3px; gap:2px }\n.tc-targetfoot { padding:10px 12px; border-top:1px solid var(--tc-line); flex:none; max-height:44%; overflow:auto }\n.tc-generation { display:flex; align-items:flex-end; flex-wrap:wrap; gap:6px }\n.tc-model-field { display:grid; gap:3px; min-width:0; flex:2 1 180px }\n.tc-model-field select { width:100%; min-width:0; height:36px; padding:0 6px; border:1px solid var(--tc-line); border-radius:7px; font:inherit; font-size:13px; color:var(--tc-ink); background:var(--tc-fill); text-overflow:ellipsis }\n.tc-generation>.tc-btn { flex:1 1 auto }\n.tc-model-status { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-top:5px; color:var(--tc-muted); font-size:12px; overflow-wrap:anywhere }\n.tc-model-status>.tc-btn { flex-shrink:0 }\n.tc-targetfoot .tc-records { padding:6px 0 0; min-height:28px }\n.tc-drop-before::after { content:''; position:absolute; top:-6px; left:0; right:0; height:3px; border-radius:3px; background:var(--tc-blue) }\n.tc-drop-end::after { content:''; display:block; height:3px; flex:none; background:var(--tc-blue); border-radius:3px }\n.tc-jobs { padding:4px 0 0; font-size:12px; overflow-wrap:anywhere }\n.tc-jobs section { padding:6px 0; border-top:1px solid var(--tc-line) }\n.tc-job-actions { display:flex; flex-wrap:wrap; gap:4px; margin-top:5px }\n.tc-jobs p { white-space:pre-line; margin:3px 0 }\n.tc-notice:empty { display:none }.tc-notice { flex:none; padding:4px 12px; border-top:1px solid var(--tc-line) }\n.tc-status { padding:14px 20px; white-space:pre-wrap; overflow-wrap:anywhere }\n.tc-error,.tc-warning { font-size:12px; padding:7px 9px; white-space:pre-wrap; overflow-wrap:anywhere; border-left:3px solid var(--tc-blue); background:var(--tc-accent); color:var(--tc-ink) }\n.tc-error { border-color:var(--dsw-alias-state-error-primary,var(--tc-blue)) }\n.tc-warning { margin-bottom:8px }.tc-root summary { cursor:pointer }\n.tc-switch { display:none }\n.tc-root.tc-dialog-layer { position:fixed; inset:0; width:auto; height:auto; display:block; container-type:normal; background:transparent; -webkit-app-region:no-drag }\n.tc-root .tc-dialog { --tc-modal-top:var(--dsh-frame-overlay-top,24px); position:fixed; inset:var(--tc-modal-top) 0 20px; margin:auto; box-sizing:border-box; padding:0; min-width:0; width:min(560px,calc(100vw - 28px)); max-height:calc(100dvh - var(--tc-modal-top) - 20px); overflow:auto; color:var(--tc-ink); background:var(--tc-fill); border:1px solid var(--tc-line); border-radius:14px }\n.tc-root .tc-wide { width:min(1060px,calc(100vw - 36px)) }\n.tc-dialog::backdrop { background:color-mix(in srgb,var(--tc-ink) 40%,transparent) }\n.tc-modalhead { position:sticky; top:0; z-index:1; background:var(--tc-fill); justify-content:space-between; gap:10px; padding:10px 14px 10px 18px; border-bottom:1px solid var(--tc-line) }\n.tc-modalhead .tc-btn.tc-icon { flex:none; width:36px; height:36px }\n.tc-modalhead h2,.tc-browserhead bdi { min-width:0; overflow-wrap:anywhere }\n.tc-form { padding:16px 18px; display:grid; gap:7px }\n.tc-rootfield>summary { color:var(--tc-muted); font-size:12px; margin:2px 0 5px }\n.tc-rootfield label { display:block; margin-bottom:4px }\n.tc-recent { gap:5px; flex-wrap:wrap }.tc-recent h3 { width:100% }\n.tc-browser { margin-top:4px; border:1px solid var(--tc-line); border-radius:8px; overflow:hidden }\n.tc-browserhead { display:flex; align-items:center; gap:8px; padding:6px 9px; border-bottom:1px solid var(--tc-line) }\n.tc-browserhead h3 { white-space:nowrap }.tc-browserhead bdi { flex:1 }\n.tc-filelist { display:flex; flex-direction:column; gap:2px; min-height:60px; max-height:28vh; overflow:auto; padding:5px 7px; color:var(--tc-muted); font-size:13px }\n.tc-root .tc-filerow { text-align:left; justify-content:flex-start; border-color:transparent; min-height:28px; overflow-wrap:anywhere; font-weight:400; color:var(--tc-ink) }\n.tc-formfoot { justify-content:flex-end; padding:8px 0 0 }.tc-dialog>.tc-formfoot { padding:12px 18px }\n.tc-bigimage { display:grid; place-items:center; padding:8px; min-height:70px }.tc-bigimage img { max-width:100%; max-height:70vh; object-fit:contain; width:auto; height:auto }\n.tc-stepper { justify-content:center; padding:8px 14px 14px; font-variant-numeric:tabular-nums }\n@container (max-width:700px) { .tc-columns { grid-template-columns:minmax(0,1fr) } .tc-divider { display:none } .tc-switch { display:flex; padding:6px 12px; gap:5px; border-bottom:1px solid var(--tc-line) } .tc-pane { display:none; border-right:0 } .tc-root[data-show='0'] .tc-pane-0,.tc-root[data-show='1'] .tc-pane-1,.tc-root[data-show='2'] .tc-pane-2 { display:flex } .tc-top { padding-left:12px; padding-right:12px } .tc-sequence .tc-target-card { grid-template-columns:28px minmax(0,1fr) } .tc-target-body .tc-thumb { max-width:320px } }\n@media (pointer:coarse) { .tc-root input,.tc-text-editor,.tc-model-field select { font-size:16px }.tc-root .tc-icon { width:34px; min-height:34px } }\n";

  // client/thumbnail.css
  var thumbnail_default = ".tc-target { container-type: inline-size; }\n@container (max-width: 340px) {\n  .tc-sort-open span { display: none; }\n  .tc-root .tc-sort-open { width: 28px; padding: 4px; }\n}\n.tc-root[data-sorter] > :is(.tc-columns, .tc-switch) { display: none; }\n.tc-sort-page { flex: 1; min-height: 0; display: flex; flex-direction: column; position: relative; }\n.tc-sort-tools {\n  display: flex; align-items: center; justify-content: center; gap: clamp(3px, 1.6cqi, 22px);\n  flex-wrap: wrap; flex: none; padding: 8px 12px; border-bottom: 1px solid var(--tc-line);\n}\n.tc-root .tc-sort-tools .tc-btn { border-color: transparent; background: transparent; }\n.tc-root .tc-sort-tools .tc-btn:hover:enabled { background: var(--tc-soft); }\n.tc-sort-count { color: var(--tc-muted); font-size: 12px; font-variant-numeric: tabular-nums; }\n.tc-sort-count:empty { display: none; }\n.tc-sort-scroll {\n  flex: 1; min-height: 0; position: relative; overflow: auto; overscroll-behavior: contain;\n  background: color-mix(in srgb, var(--tc-ink) 8%, var(--tc-fill)); outline: none;\n  user-select: none; -webkit-user-select: none;\n}\n.tc-sort-grid {\n  display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 158px), 1fr));\n  gap: clamp(18px, 2.8cqi, 40px) clamp(14px, 2.4cqi, 36px); align-items: start;\n  padding: clamp(16px, 3.2cqi, 44px);\n}\n.tc-sort-tile { min-width: 0; position: relative; display: grid; justify-items: center; gap: 7px; cursor: grab; }\n.tc-sort-tile:active { cursor: grabbing; }\n.tc-sort-sheet {\n  width: 100%; min-width: 0; aspect-ratio: 16 / 9; overflow: hidden; display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center;\n  /* The canvas represents a printed slide and uses the same paper and ink in both themes. */\n  background: #fff; color: #202124;\n  border-radius: 3px; box-shadow: 0 0 0 1px var(--tc-line), 0 1px 3px color-mix(in srgb,var(--tc-ink) 14%,transparent);\n  container-type: inline-size;\n}\n.tc-sort-sheet img { display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; object-fit: contain; -webkit-user-drag: none; }\n.tc-sort-text { align-self: start; width: 100%; min-height: 0; max-height: 100%; overflow: hidden; white-space: pre-wrap; overflow-wrap: anywhere; padding: 5% 6%; font: clamp(10px, 5.3cqi, 15px)/1.35 var(--dsw-font-family, sans-serif); }\n.tc-sort-text-placeholder { width: 100%; height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 5px; font-size: clamp(10px, 5.3cqi, 14px); background: var(--tc-accent); color: var(--tc-ink); }\n.tc-sort-text-placeholder svg { color: var(--tc-blue); }\n.tc-sort-missing, .tc-sort-sheet .tc-image-error { padding: 8px; text-align: center; font-size: 12px; }\n.tc-sort-number { padding: 1px 6px; border-radius: 4px; font-variant-numeric: tabular-nums; color: var(--tc-muted); }\n.tc-sort-tile[aria-selected=true] .tc-sort-sheet { outline: 2px solid var(--tc-blue); outline-offset: 2px; }\n.tc-sort-tile[aria-selected=true] .tc-sort-number { color: var(--tc-blue); background: var(--tc-accent); font-weight: 650; }\n.tc-sort-scroll:focus-visible .tc-sort-tile[data-current] .tc-sort-number { outline: 1px solid var(--tc-blue); }\n.tc-sort-before::before, .tc-sort-after::after { content: ''; position: absolute; top: 0; bottom: 0; width: 3px; border-radius: 3px; background: var(--tc-blue); }\n.tc-sort-before::before { left: -8px; } .tc-sort-after::after { right: -8px; }\n.tc-sort-marquee { border: 1px solid var(--tc-blue); background: color-mix(in srgb, var(--tc-blue) 12%, transparent); z-index: 1; }\n.tc-sort-empty { position: absolute; left: 12px; right: 12px; top: 45%; color: var(--tc-muted); text-align: center; pointer-events: none; }\n.tc-sort-editor { min-height: 9em; }\n";

  // client/composer.js
  var DRAG = "application/x-dsh-typst-composer";
  function transfer(event, data) {
    event.dataTransfer.setData(DRAG, JSON.stringify(data));
    event.dataTransfer.effectAllowed = data.itemId ? "move" : "copy";
  }
  function SourceCard({ deck, slide, index, store, onPreview, t }) {
    const [expanded, setExpanded] = (0, import_react4.useState)(false);
    const payload = { sessionId: store.sessionId, sourceId: deck.id, revision: deck.revision, slideId: slide.id };
    const stageCount = slide.stages.length;
    const title = slide.title || t("sourcePage", { n: index + 1 });
    return (0, import_react4.createElement)(
      "article",
      { className: "tc-source-card", draggable: true, onDragStart: (e) => transfer(e, payload) },
      (0, import_react4.createElement)(Thumb, { slide, index: Math.max(0, stageCount - 1), onPreview, t }),
      (0, import_react4.createElement)(
        "div",
        { className: "tc-caption" },
        (0, import_react4.createElement)("span", { className: "tc-number" }, String(index + 1).padStart(2, "0")),
        (0, import_react4.createElement)("span", { className: "tc-slide-title", title }, title),
        (0, import_react4.createElement)(Button, { label: t("add"), icon: "add", kind: "tc-add", onClick: () => {
          store.insert(payload);
          store.set({ notice: t("added", { title }) });
        } })
      ),
      slide.mapping === "physical-only" && (0, import_react4.createElement)("small", { className: "tc-stagelink" }, t("physical")),
      stageCount > 1 && (0, import_react4.createElement)(
        "button",
        { type: "button", className: "tc-stagelink", "aria-expanded": expanded, onClick: () => setExpanded((v) => !v) },
        (0, import_react4.createElement)(Icon, { name: "stages", size: 14 }),
        t("stages", { n: stageCount }),
        (0, import_react4.createElement)(Icon, { name: expanded ? "up" : "down", size: 12 })
      ),
      expanded && (0, import_react4.createElement)("div", { className: "tc-stagegrid" }, slide.stages.map((stage, i) => (0, import_react4.createElement)(
        "figure",
        { key: stage.page },
        (0, import_react4.createElement)(Thumb, { slide, index: i, t, onPreview }),
        (0, import_react4.createElement)("figcaption", null, t("stage", { n: i + 1 }))
      )))
    );
  }
  function SourcePane({ index, store, state, onOpen, onPreview, t }) {
    const name = t(index === 0 ? "sourceA" : "sourceB"), pane = state.draft.panes[index];
    const active = pane.active, deck = state.latest[active], error = active && state.deckErrors[refKey(active, void 0)];
    return (0, import_react4.createElement)(
      "section",
      { className: `tc-pane tc-source tc-pane-${index}`, "aria-label": name },
      (0, import_react4.createElement)(
        "header",
        { className: "tc-panehead" },
        (0, import_react4.createElement)("h2", null, (0, import_react4.createElement)(Icon, { name: "deck" }), name),
        (0, import_react4.createElement)(Button, { label: t("open"), icon: "add", onClick: () => onOpen(index) })
      ),
      !!pane.tabs.length && (0, import_react4.createElement)("div", { className: "tc-tabs", "aria-label": name }, pane.tabs.map((id) => {
        const name2 = state.latest[id]?.name || id;
        return (0, import_react4.createElement)(
          "div",
          { className: `tc-tab ${id === active ? "tc-selected" : ""}`, key: id },
          (0, import_react4.createElement)("button", { type: "button", title: state.latest[id]?.entry || name2, "aria-pressed": active === id, onClick: () => store.select(index, id) }, name2),
          (0, import_react4.createElement)(Button, { label: `${t("close")} · ${name2}`, icon: "close", compact: true, onClick: () => store.closeTab(index, id) })
        );
      })),
      (0, import_react4.createElement)(
        "div",
        { className: "tc-scroll", key: active || "empty" },
        error && (0, import_react4.createElement)("p", { className: "tc-error", role: "alert" }, deck && `${t("refreshError")} `, error, " ", (0, import_react4.createElement)(Button, { label: t("retry"), onClick: () => void store.readDeck(active) })),
        deck ? (0, import_react4.createElement)(
          import_react4.default.Fragment,
          null,
          (0, import_react4.createElement)("p", { className: "tc-source-meta", title: `${deck.root} · ${deck.entry}` }, (0, import_react4.createElement)("span", null, t("slides", { n: deck.slides.length })), (0, import_react4.createElement)("bdi", null, deck.entry)),
          !!deck.warnings?.length && (0, import_react4.createElement)("details", { className: "tc-warning" }, (0, import_react4.createElement)("summary", null, t("warnings")), deck.warnings.map((warning, i) => (0, import_react4.createElement)("p", { key: i }, String(warning?.message ?? warning)))),
          (0, import_react4.createElement)("div", { className: "tc-cards" }, deck.slides.map((slide, i) => (0, import_react4.createElement)(SourceCard, { key: refKey(slide.id, deck.revision), deck, slide, index: i, store, onPreview, t })))
        ) : !error && (0, import_react4.createElement)("div", { className: "tc-empty" }, (0, import_react4.createElement)(Icon, { name: "deck", size: 28 }), (0, import_react4.createElement)("p", null, t(active ? "loading" : "noDeck")))
      )
    );
  }
  function ImportDialog({ store, pane, state, t, onClose }) {
    const [entry, setEntry] = (0, import_react4.useState)(""), [root, setRoot] = (0, import_react4.useState)(""), [dir, setDir] = (0, import_react4.useState)(state.cwd);
    const [listing, setListing] = (0, import_react4.useState)(null), [browseError, setBrowseError] = (0, import_react4.useState)(""), [retry, setRetry] = (0, import_react4.useState)(0);
    const [busy, setBusy] = (0, import_react4.useState)(false), [error, setError] = (0, import_react4.useState)("");
    const live = (0, import_react4.useRef)(true), inFlight = (0, import_react4.useRef)(false);
    const fieldId = (0, import_react4.useId)(), rootId = (0, import_react4.useId)();
    (0, import_react4.useEffect)(() => {
      live.current = true;
      return () => {
        live.current = false;
      };
    }, []);
    (0, import_react4.useEffect)(() => {
      let current = true;
      setListing(null);
      setBrowseError("");
      store.api("browse", { dir }).then((value) => {
        if (current) setListing(value);
      }).catch((e) => {
        if (current) setBrowseError(message(e));
      });
      return () => {
        current = false;
      };
    }, [store, dir, retry]);
    async function submit(e) {
      e.preventDefault();
      if (!entry.trim() || inFlight.current || store.state.generating) return;
      setBusy(true);
      inFlight.current = true;
      setError("");
      try {
        const deck = await store.api("import", { entry: entry.trim(), ...root.trim() ? { root: root.trim() } : {} });
        if (!live.current) return;
        store.cache(deck, true);
        store.select(pane, deck.id);
        onClose();
      } catch (err) {
        if (live.current) setError(message(err));
      } finally {
        inFlight.current = false;
        if (live.current) setBusy(false);
      }
    }
    return (0, import_react4.createElement)(
      Dialog,
      { title: `${t("open")} · ${t(pane ? "sourceB" : "sourceA")}`, closeLabel: t("close"), onClose },
      (0, import_react4.createElement)(
        "form",
        { onSubmit: submit, className: "tc-form" },
        (0, import_react4.createElement)("label", { htmlFor: fieldId }, t("entry")),
        (0, import_react4.createElement)("input", { id: fieldId, autoFocus: true, value: entry, autoComplete: "off", placeholder: t("entryHint"), disabled: busy, onChange: (e) => setEntry(e.target.value) }),
        (0, import_react4.createElement)(
          "details",
          { className: "tc-rootfield" },
          (0, import_react4.createElement)("summary", null, t("rootMore")),
          (0, import_react4.createElement)("label", { htmlFor: rootId }, t("root")),
          (0, import_react4.createElement)("input", { id: rootId, value: root, placeholder: t("rootHint"), disabled: busy, onChange: (e) => setRoot(e.target.value) })
        ),
        !!Object.keys(state.latest).length && (0, import_react4.createElement)("div", { className: "tc-recent" }, (0, import_react4.createElement)("h3", null, t("recent")), Object.values(state.latest).map((deck) => (0, import_react4.createElement)(Button, { key: deck.id, label: deck.name, icon: "deck", title: deck.entry, disabled: busy, onClick: () => {
          store.select(pane, deck.id);
          onClose();
        } }))),
        (0, import_react4.createElement)(
          "div",
          { className: "tc-browser" },
          (0, import_react4.createElement)(
            "div",
            { className: "tc-browserhead" },
            (0, import_react4.createElement)("h3", null, t("browse")),
            (0, import_react4.createElement)("bdi", { title: dir }, dir),
            (0, import_react4.createElement)(Button, { label: t("parent"), icon: "up", compact: true, disabled: busy || !listing?.parent || listing.parent === listing.dir, onClick: () => setDir(listing.parent) })
          ),
          (0, import_react4.createElement)("div", { className: "tc-filelist" }, browseError ? (0, import_react4.createElement)("div", { className: "tc-error" }, browseError, " ", (0, import_react4.createElement)(Button, { label: t("retry"), onClick: () => setRetry((v) => v + 1) })) : !listing ? t("loading") : (0, import_react4.createElement)(
            import_react4.default.Fragment,
            null,
            listing.folders.map((name) => (0, import_react4.createElement)(Button, { key: `d:${name}`, kind: "tc-filerow", icon: "folder", label: name, disabled: busy, onClick: () => setDir(joinPath(listing.dir, name)) })),
            listing.files.map((name) => {
              const path = joinPath(listing.dir, name);
              return (0, import_react4.createElement)(Button, { key: path, kind: "tc-filerow", icon: "file", label: name, disabled: busy, "aria-pressed": entry === path, onClick: () => setEntry(path) });
            }),
            !listing.folders.length && !listing.files.length && t("noFiles")
          ))
        ),
        error && (0, import_react4.createElement)("div", { role: "alert", className: "tc-error" }, error),
        (0, import_react4.createElement)("div", { className: "tc-formfoot" }, (0, import_react4.createElement)(Button, { label: t("cancel"), onClick: onClose }), (0, import_react4.createElement)("button", { className: "tc-btn tc-primary", type: "submit", disabled: !entry.trim() || busy }, t(busy ? "compiling" : "compile")))
      )
    );
  }
  function JobActions({ job, store, t, files }) {
    const [busy, setBusy] = (0, import_react4.useState)(false), [error, setError] = (0, import_react4.useState)("");
    async function run(action) {
      if (busy) return;
      setBusy(true);
      setError("");
      try {
        await action();
      } catch (e) {
        setError(message(e));
      } finally {
        setBusy(false);
      }
    }
    const fileAction = (label, icon, path) => (0, import_react4.createElement)(Button, {
      label: t(label),
      icon,
      disabled: busy,
      onClick: () => void run(() => store.navigation.openFile(path))
    });
    return (0, import_react4.createElement)(
      import_react4.default.Fragment,
      null,
      (0, import_react4.createElement)(
        "div",
        { className: "tc-job-actions" },
        files && job.output && fileAction("folderOpen", "folder", job.output),
        files && job.output && job.pdf && fileAction("pdfOpen", "file", joinPath(job.output, job.pdf)),
        files && job.output && job.report && fileAction("reportOpen", "file", joinPath(job.output, job.report)),
        job.sessionId && (0, import_react4.createElement)(Button, { label: t("session"), icon: "right", disabled: busy, onClick: () => void run(() => store.navigation.openChild(job)) })
      ),
      error && (0, import_react4.createElement)("p", { className: "tc-error", role: "alert" }, error)
    );
  }
  function GenerationControls({ state, store, t, onGenerate }) {
    const id = (0, import_react4.useId)();
    const { models, modelSelection, modelsLoading, modelsError } = state;
    (0, import_react4.useEffect)(() => {
      void store.loadModels();
    }, [store]);
    const groups = /* @__PURE__ */ new Map();
    for (const row of models) {
      if (!groups.has(row.provider)) groups.set(row.provider, []);
      groups.get(row.provider).push(row);
    }
    const selected = findModel(models, modelSelection), missing = Boolean(modelSelection && !selected);
    const selectedText = modelSelection ? modelText(selected || modelSelection) : t("inheritModel");
    let status = "";
    if (modelsLoading) status = t("loadingModels");
    else if (modelsError) status = `${t(models.length ? "providerModelsFailed" : "modelsFailed")} · ${modelsError}${missing ? ` ${t("unavailableModel")}` : ""}`;
    else if (missing) status = t("unavailableModel");
    else if (!models.length) status = t("noModels");
    return (0, import_react4.createElement)(
      import_react4.default.Fragment,
      null,
      (0, import_react4.createElement)(
        "div",
        { className: "tc-generation" },
        (0, import_react4.createElement)(
          "div",
          { className: "tc-model-field" },
          (0, import_react4.createElement)("label", { htmlFor: id }, t("generationModel")),
          (0, import_react4.createElement)(
            "select",
            {
              id,
              value: modelKey(modelSelection),
              title: selectedText,
              disabled: state.generating,
              "aria-describedby": status ? `${id}-status` : void 0,
              onChange: (e) => store.chooseModel(models.find((row) => modelKey(row) === e.target.value))
            },
            (0, import_react4.createElement)("option", { value: "" }, t("inheritModel")),
            missing && (0, import_react4.createElement)("option", { value: modelKey(modelSelection), disabled: true }, selectedText),
            [...groups].map(([provider, rows]) => (0, import_react4.createElement)(
              "optgroup",
              { key: provider, label: rows[0].providerLabel || provider },
              rows.map((row) => (0, import_react4.createElement)("option", { key: modelKey(row), value: modelKey(row) }, selected === row ? selectedText : row.label || row.model))
            ))
          )
        ),
        (0, import_react4.createElement)(Button, {
          label: t(state.generating ? "generating" : "generate"),
          icon: "generate",
          kind: "tc-primary",
          disabled: !state.draft.items.length || state.conflict || state.generating || missing,
          onClick: onGenerate
        })
      ),
      status && (0, import_react4.createElement)(
        "div",
        { className: "tc-model-status" },
        (0, import_react4.createElement)("span", { id: `${id}-status`, role: "status" }, status),
        !modelsLoading && (0, import_react4.createElement)(Button, { label: t("refresh"), onClick: () => void store.loadModels() })
      )
    );
  }
  function TargetSourceContent({ item, state, t, onPreview }) {
    const key = refKey(item.sourceId, item.revision), deck = state.versions[key];
    const slide = deck?.slides.find((s) => s.id === item.slideId);
    const latestRevision = state.latest[item.sourceId]?.revision, err = state.deckErrors[key];
    return (0, import_react4.createElement)(
      import_react4.default.Fragment,
      null,
      slide && (0, import_react4.createElement)(Thumb, { slide, index: Math.max(0, slide.stages.length - 1), onPreview, t }),
      (0, import_react4.createElement)("div", { className: "tc-target-title" }, slide?.title || t(deck || err ? "missing" : "loading")),
      (0, import_react4.createElement)("div", { className: "tc-target-meta" }, deck?.name || item.sourceId, slide?.stages?.length > 1 && ` · ${t("stages", { n: slide.stages.length })}`, latestRevision && latestRevision !== item.revision && ` · ${t("older")}`),
      err && (0, import_react4.createElement)("small", { className: "tc-error" }, err)
    );
  }
  function TargetPane({ id, state, store, t, onPreview, onThumbnail, thumbnailRef }) {
    const [nativeFiles, setNativeFiles] = (0, import_react4.useState)(false);
    (0, import_react4.useEffect)(() => {
      let mounted = true;
      void store.navigation.canOpen().then((value) => {
        if (mounted) setNativeFiles(value);
      });
      return () => {
        mounted = false;
      };
    }, [store]);
    const { items, title } = state.draft;
    const [hover, setHover] = (0, import_react4.useState)(void 0), [showJobs, setShowJobs] = (0, import_react4.useState)(false);
    const titleId = (0, import_react4.useId)(), focusPage = (0, import_react4.useRef)(null);
    const focusInserted = import_react4.default.useCallback((node) => {
      if (node && node.dataset.itemId === focusPage.current) {
        focusPage.current = null;
        node.focus();
      }
    }, []);
    function insertBoundary(beforeId, position) {
      const label = t("insertText", { n: position });
      return (0, import_react4.createElement)(
        "button",
        {
          type: "button",
          className: "tc-insert-page",
          title: label,
          "aria-label": label,
          "data-before-id": beforeId ?? "",
          "data-empty": items.length === 0 || void 0,
          ...dropProps(beforeId, beforeId),
          onClick: () => {
            const id2 = uid();
            focusPage.current = id2;
            store.insertTextPage(id2, beforeId);
          }
        },
        (0, import_react4.createElement)(Icon, { name: "add", size: 18 })
      );
    }
    function dragPosition(event, id2, next) {
      if (id2 === null) return null;
      const rect = event.currentTarget.getBoundingClientRect();
      return event.clientY < rect.top + rect.height / 2 ? id2 : next;
    }
    function dropProps(id2, next) {
      return {
        onDragOver(event) {
          if (store.state.generating || !event.dataTransfer.types.includes(DRAG)) return;
          event.stopPropagation();
          event.preventDefault();
          event.dataTransfer.dropEffect = event.dataTransfer.effectAllowed === "move" ? "move" : "copy";
          setHover(dragPosition(event, id2, next));
        },
        onDrop(event) {
          if (store.state.generating || !event.dataTransfer.types.includes(DRAG)) return;
          event.stopPropagation();
          event.preventDefault();
          setHover(void 0);
          try {
            store.insert(JSON.parse(event.dataTransfer.getData(DRAG)), dragPosition(event, id2, next));
          } catch {
            store.set({ actionError: t("invalidDrag") });
          }
        }
      };
    }
    function remove(id2) {
      store.removePages(/* @__PURE__ */ new Set([id2]));
    }
    function reorder(itemId, beforeId) {
      store.insert({ sessionId: store.sessionId, itemId }, beforeId);
    }
    return (0, import_react4.createElement)(
      "section",
      { id, className: "tc-pane tc-target tc-pane-2", "aria-label": t("target") },
      (0, import_react4.createElement)(
        "header",
        { className: "tc-panehead" },
        (0, import_react4.createElement)("h2", null, (0, import_react4.createElement)(Icon, { name: "stages" }), t("target")),
        (0, import_react4.createElement)(
          "div",
          { className: "tc-row" },
          (0, import_react4.createElement)(Button, { label: t("undo"), icon: "undo", compact: true, disabled: !store.undoStack.length, onClick: () => store.history(false) }),
          (0, import_react4.createElement)(Button, { label: t("redo"), icon: "redo", compact: true, disabled: !store.redoStack.length, onClick: () => store.history(true) }),
          (0, import_react4.createElement)("button", {
            type: "button",
            ref: thumbnailRef,
            className: "tc-btn tc-sort-open",
            "data-sort-open": "",
            title: t("thumbnail"),
            "aria-label": t("thumbnail"),
            onClick: onThumbnail
          }, (0, import_react4.createElement)(Icon, { name: "thumbnail" }), (0, import_react4.createElement)("span", null, t("thumbnail")))
        )
      ),
      (0, import_react4.createElement)(
        "div",
        { className: "tc-target-controls" },
        (0, import_react4.createElement)("label", { htmlFor: titleId }, t("title")),
        (0, import_react4.createElement)("input", { id: titleId, value: title, maxLength: 300, placeholder: t("untitled"), onChange: (e) => store.edit((draft) => ({ ...draft, title: e.target.value })) }),
        (0, import_react4.createElement)("div", { className: "tc-count" }, t("slides", { n: items.length }))
      ),
      (0, import_react4.createElement)(
        "div",
        {
          className: `tc-scroll tc-sequence ${hover === null ? "tc-drop-end" : ""}`,
          ...dropProps(null, null),
          onDragLeave: (e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setHover(void 0);
          },
          onDragEnd: () => setHover(void 0)
        },
        items.map((item, i) => {
          const textPage = item.kind === "text", next = items[i + 1]?.id ?? null;
          const drag = { draggable: true, onDragStart: (e) => transfer(e, { sessionId: store.sessionId, itemId: item.id }) };
          return (0, import_react4.createElement)(
            import_react4.default.Fragment,
            { key: item.id },
            insertBoundary(item.id, i + 1),
            (0, import_react4.createElement)(
              "article",
              {
                className: `tc-target-card ${hover === item.id ? "tc-drop-before" : ""}`,
                "data-item-id": item.id,
                "data-kind": textPage ? "text" : "source",
                ...textPage ? {} : drag,
                ...dropProps(item.id, next)
              },
              (0, import_react4.createElement)(
                "div",
                { className: "tc-position", ...textPage ? { ...drag, title: t("dragHelp") } : {} },
                (0, import_react4.createElement)(Icon, { name: "grip", size: 12 }),
                String(i + 1).padStart(2, "0")
              ),
              (0, import_react4.createElement)(
                "div",
                { className: "tc-target-body" },
                textPage ? (0, import_react4.createElement)("textarea", {
                  ref: focusInserted,
                  className: "tc-text-editor",
                  "data-item-id": item.id,
                  rows: 3,
                  "aria-label": t("textPage", { n: i + 1 }),
                  placeholder: t("textHint"),
                  value: item.text,
                  onChange: (e) => store.updateText(item.id, e.target.value)
                }) : (0, import_react4.createElement)(TargetSourceContent, { item, state, t, onPreview }),
                (0, import_react4.createElement)(
                  "div",
                  { className: "tc-row tc-targetactions" },
                  (0, import_react4.createElement)(Button, { label: t("up"), compact: true, icon: "up", disabled: i === 0, onClick: () => reorder(item.id, items[i - 1].id) }),
                  (0, import_react4.createElement)(Button, { label: t("down"), compact: true, icon: "down", disabled: i === items.length - 1, onClick: () => reorder(item.id, items[i + 2]?.id ?? null) }),
                  (0, import_react4.createElement)(Button, { label: t("remove"), compact: true, icon: "trash", onClick: () => remove(item.id) })
                )
              )
            )
          );
        }),
        insertBoundary(null, items.length + 1),
        !items.length && (0, import_react4.createElement)("div", { className: "tc-empty tc-drop-empty" }, (0, import_react4.createElement)(Icon, { name: "stages", size: 28 }), (0, import_react4.createElement)("p", null, t("empty")))
      ),
      (0, import_react4.createElement)(
        "footer",
        { className: "tc-targetfoot" },
        state.actionError && (0, import_react4.createElement)("p", { className: "tc-error", role: "alert" }, state.actionError),
        (0, import_react4.createElement)(GenerationControls, { state, store, t, onGenerate: () => {
          setShowJobs(true);
          void store.generate();
        } }),
        (!!state.jobs.length || !!state.jobsError) && (0, import_react4.createElement)(
          "button",
          {
            type: "button",
            className: "tc-records",
            "aria-expanded": showJobs,
            onClick: () => setShowJobs((v) => !v)
          },
          (0, import_react4.createElement)(Icon, { name: "history", size: 14 }),
          t("jobs"),
          state.jobs[0] && (0, import_react4.createElement)("span", { role: "status" }, ` · ${t(state.jobs[0].status)}`),
          (0, import_react4.createElement)(Icon, { name: showJobs ? "up" : "down", size: 13 })
        ),
        showJobs && (0, import_react4.createElement)(
          "div",
          { className: "tc-jobs" },
          state.jobsError && (0, import_react4.createElement)("p", { className: "tc-error" }, t("jobsFailed"), " · ", state.jobsError),
          state.jobs.map((job) => (0, import_react4.createElement)(
            "section",
            { key: job.id },
            (0, import_react4.createElement)("strong", null, t(job.status)),
            isModelRoute(job.modelSelection) && (0, import_react4.createElement)("p", null, t("generationModel"), " · ", modelText(findModel(state.models, job.modelSelection) || job.modelSelection)),
            job.output && (0, import_react4.createElement)("p", { title: t("output"), className: "tc-path" }, job.output),
            job.message && (0, import_react4.createElement)("p", null, job.message),
            (0, import_react4.createElement)(JobActions, { job, store, t, files: nativeFiles })
          ))
        )
      )
    );
  }
  function ExportDraft({ state, t }) {
    const [url, setUrl] = (0, import_react4.useState)(null);
    (0, import_react4.useEffect)(() => {
      const json = JSON.stringify({ schema: 1, revision: state.revision, draft: state.draft }, null, 2);
      const url2 = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      setUrl(url2);
      return () => URL.revokeObjectURL(url2);
    }, [state.revision, state.draft]);
    return url && (0, import_react4.createElement)("a", { className: "tc-btn", href: url, download: "typst-composer-draft.json" }, t("export"));
  }
  var defaultTargetShare = 2 / 7;
  var splitPreference = "typst-composer:target-share";
  var minTargetWidth = 205;
  var minSourceWidth = 190;
  function PaneColumns({ sources, target, targetId, busy, t }) {
    const grid = (0, import_react4.useRef)(null), drag = (0, import_react4.useRef)(null);
    const [width, setWidth] = (0, import_react4.useState)(0);
    const [share, setShare] = (0, import_react4.useState)(() => {
      try {
        const saved = Number(localStorage.getItem(splitPreference));
        if (saved > 0 && saved < 1) return saved;
      } catch {
      }
      return defaultTargetShare;
    });
    (0, import_react4.useEffect)(() => {
      const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
      observer.observe(grid.current);
      return () => observer.disconnect();
    }, []);
    import_react4.default.useLayoutEffect(() => {
      grid.current.inert = busy;
    }, [busy]);
    const minimum = width > 700 ? minTargetWidth / width : 0;
    const maximum = width > 700 ? 1 - 2 * minSourceWidth / width : 1;
    const actual = Math.max(minimum, Math.min(maximum, share));
    const percent = (value) => Math.round(value * 100);
    function commit(value) {
      setShare(value);
      try {
        if (value === defaultTargetShare) localStorage.removeItem(splitPreference);
        else localStorage.setItem(splitPreference, String(value));
      } catch {
      }
    }
    function start(event) {
      if (event.button !== 0 || !event.isPrimary || drag.current) return;
      const handle = event.currentTarget, rect = handle.getBoundingClientRect();
      handle.setPointerCapture(event.pointerId);
      drag.current = { id: event.pointerId, startX: event.clientX, offset: event.clientX - rect.left, initial: share };
      handle.focus({ preventScroll: true });
      event.preventDefault();
    }
    function resize(event, finish) {
      const active = drag.current;
      if (!active || active.id !== event.pointerId) return;
      if (event.clientX === active.startX) {
        setShare(active.initial);
        if (finish) drag.current = null;
        return;
      }
      const rect = grid.current.getBoundingClientRect();
      if (rect.width <= 700) {
        cancel(event);
        return;
      }
      const targetWidth = Math.max(minTargetWidth, Math.min(rect.width - 2 * minSourceWidth, rect.right - event.clientX + active.offset));
      if (finish) {
        drag.current = null;
        commit(targetWidth / rect.width);
      } else setShare(targetWidth / rect.width);
    }
    function cancel(event) {
      if (drag.current?.id !== event.pointerId) return;
      setShare(drag.current.initial);
      drag.current = null;
    }
    function keyDown(event) {
      const values = { ArrowLeft: actual + 0.02, ArrowRight: actual - 0.02, Home: minimum, End: maximum, Enter: defaultTargetShare };
      if (!Object.hasOwn(values, event.key)) return;
      event.preventDefault();
      commit(event.key === "Enter" ? defaultTargetShare : Math.max(minimum, Math.min(maximum, values[event.key])));
    }
    return (0, import_react4.createElement)(
      "div",
      {
        className: "tc-columns",
        ref: grid,
        "aria-busy": busy,
        style: { "--tc-target-width": `${share * 100}%`, "--tc-target-min": `${minTargetWidth}px`, "--tc-sources-min": `${2 * minSourceWidth}px` }
      },
      sources,
      (0, import_react4.createElement)("div", {
        className: "tc-divider",
        role: "separator",
        tabIndex: 0,
        "aria-orientation": "vertical",
        "aria-label": t("targetWidth"),
        "aria-controls": targetId,
        "aria-valuemin": percent(minimum),
        "aria-valuemax": percent(maximum),
        "aria-valuenow": percent(actual),
        "aria-valuetext": `${percent(actual)}%`,
        title: t("resizePanes"),
        onPointerDown: start,
        onPointerMove: (event) => resize(event, false),
        onPointerUp: (event) => resize(event, true),
        onPointerCancel: cancel,
        onLostPointerCapture: cancel,
        onKeyDown: keyDown,
        onDoubleClick: () => commit(defaultTargetShare)
      }),
      target
    );
  }
  function WorkspaceView({ store, t, close }) {
    const state = (0, import_react4.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
    const [pane, setPane] = (0, import_react4.useState)(null), [preview, setPreview] = (0, import_react4.useState)(null), [confirmReload, setConfirmReload] = (0, import_react4.useState)(false);
    const [mobilePane, chooseMobile] = (0, import_react4.useState)(0), targetId = (0, import_react4.useId)();
    const [sorter, showSorter] = (0, import_react4.useState)(false), thumbnailRef = (0, import_react4.useRef)(null), returning = (0, import_react4.useRef)(false);
    (0, import_react4.useEffect)(() => store.attach(), [store]);
    function backToComposer() {
      returning.current = true;
      showSorter(false);
    }
    import_react4.default.useLayoutEffect(() => {
      if (!sorter && returning.current) {
        returning.current = false;
        thumbnailRef.current?.focus({ preventScroll: true });
      }
    }, [sorter]);
    function onPreview(slide, index) {
      setPreview({ slide, index });
    }
    const names = [t("sourceA"), t("sourceB"), t("target")];
    return (0, import_react4.createElement)(
      "main",
      { className: "tc-root", "data-show": mobilePane, "data-sorter": sorter || void 0 },
      (0, import_react4.createElement)("style", null, composer_default + thumbnail_default),
      (0, import_react4.createElement)(
        "header",
        { className: "tc-top", "data-window-drag": "" },
        (0, import_react4.createElement)(
          "div",
          { className: "tc-heading" },
          (0, import_react4.createElement)("h1", null, t(sorter ? "thumbnail" : "panel")),
          sorter ? (0, import_react4.createElement)("p", null, state.draft?.title || t("target")) : state.cwd && (0, import_react4.createElement)("p", { title: state.cwd }, state.cwd)
        ),
        (0, import_react4.createElement)(
          "div",
          { className: "tc-row" },
          state.ready && (0, import_react4.createElement)(
            "span",
            { className: "tc-saved", role: "status" },
            !state.dirty && !state.generating && (0, import_react4.createElement)(Icon, { name: "check", size: 14 }),
            t(state.generating ? "generating" : state.saving ? "saving" : state.dirty ? "unsaved" : "saved")
          ),
          sorter ? (0, import_react4.createElement)(Button, { icon: "left", label: t("backToComposer"), "data-window-drag-exclude": "", "data-sort-back": "", onClick: backToComposer }) : (0, import_react4.createElement)(Button, { icon: "close", compact: true, label: t("return"), onClick: close })
        )
      ),
      !state.ready ? (0, import_react4.createElement)("div", { className: "tc-status" }, state.loadError ? (0, import_react4.createElement)(import_react4.default.Fragment, null, (0, import_react4.createElement)("p", { role: "alert" }, t("openFailed"), " · ", state.loadError), (0, import_react4.createElement)(Button, { label: t("retry"), onClick: () => void store.load(state.retryDiscard) })) : t("loading")) : (0, import_react4.createElement)(
        import_react4.default.Fragment,
        null,
        (state.conflict || state.saveError) && (0, import_react4.createElement)(
          "div",
          { className: "tc-status tc-error", role: "alert" },
          state.conflict ? t("conflict") : state.saveError,
          " ",
          (0, import_react4.createElement)(Button, { label: t(state.conflict ? "reload" : "retry"), onClick: () => state.conflict ? setConfirmReload(true) : void store.flush().catch(() => {
          }) }),
          " ",
          state.conflict && (0, import_react4.createElement)(ExportDraft, { state, t })
        ),
        (0, import_react4.createElement)("nav", { className: "tc-switch", "aria-label": t("paneNav") }, names.map((name, i) => (0, import_react4.createElement)(Button, { key: i, label: name, "aria-pressed": mobilePane === i, onClick: () => chooseMobile(i) }))),
        (0, import_react4.createElement)(PaneColumns, {
          busy: Boolean(state.generating),
          t,
          targetId,
          sources: [0, 1].map((index) => (0, import_react4.createElement)(SourcePane, { key: index, index, store, state, onOpen: setPane, onPreview, t })),
          target: (0, import_react4.createElement)(TargetPane, { id: targetId, store, state, onPreview, t, thumbnailRef, onThumbnail: () => showSorter(true) })
        }),
        sorter && (0, import_react4.createElement)(ThumbnailPage, { store, state, t, onPreview, onBack: backToComposer }),
        (0, import_react4.createElement)("div", { className: "tc-notice", role: "status", "aria-live": "polite" }, state.notice || ""),
        pane != null && (0, import_react4.createElement)(ImportDialog, { store, pane, state, t, onClose: () => setPane(null) }),
        preview && (0, import_react4.createElement)(StagePreview, { t, ...preview, initial: preview.index, onClose: () => setPreview(null) }),
        confirmReload && (0, import_react4.createElement)(
          Dialog,
          { title: t("discard"), closeLabel: t("close"), onClose: () => setConfirmReload(false) },
          (0, import_react4.createElement)(
            "div",
            { className: "tc-formfoot" },
            (0, import_react4.createElement)(Button, { label: t("cancel"), onClick: () => setConfirmReload(false) }),
            (0, import_react4.createElement)(Button, { label: t("reload"), kind: "tc-primary", onClick: () => {
              setConfirmReload(false);
              void store.load(true);
            } })
          )
        )
      )
    );
  }
  function Panel({ t, useSessions, controller, close }) {
    const id = useSessions((state) => Object.values(state.byId).find((row) => (row.retainedBy.mainView ?? 0) > 0)?.id);
    const store = (0, import_react4.useMemo)(() => id ? controller(id) : null, [controller, id]);
    return store ? (0, import_react4.createElement)(WorkspaceView, { key: id, store, t, close }) : (0, import_react4.createElement)("main", { className: "tc-root" }, (0, import_react4.createElement)("style", null, composer_default + thumbnail_default), (0, import_react4.createElement)(
      "header",
      { className: "tc-top" },
      (0, import_react4.createElement)("h1", null, t("panel")),
      (0, import_react4.createElement)(Button, { label: t("return"), icon: "close", compact: true, onClick: close })
    ), (0, import_react4.createElement)("div", { className: "tc-status" }, t("noSession")));
  }

  // client/entry.js
  var entry_default = {
    inject: ["slots", "locale", "layout", "uiWorkspace", "uiSession", "sessions", "remote", "remote.session"],
    apply(ctx) {
      ctx.effect(() => ctx.locale.register(PANEL, { zh: dictionary(0), en: dictionary(1) }));
      const t = ctx.locale.bind(PANEL), stores = /* @__PURE__ */ new Map();
      ctx.effect(() => () => {
        for (const store of stores.values()) store.dispose();
        stores.clear();
      });
      const navigation = {
        async canOpen() {
          try {
            const ack = await ctx.remote.session.canOpenWorkspacePath();
            return ack.ok && ack.value;
          } catch {
            return false;
          }
        },
        async openFile(path) {
          const ack = await ctx.remote.session.openWorkspacePath({ path });
          if (!ack.ok) throw new Error(ack.error.message);
        },
        openChild(job) {
          const address = ctx.sessions.subagentAddress(job.sessionId) || job.parentSessionId && {
            parentSessionId: job.parentSessionId,
            childSessionId: job.sessionId,
            mode: "continuable"
          };
          if (!address) throw new Error(t("childUnknown"));
          ctx.uiWorkspace.openSession(address);
        }
      };
      const bindings = {
        controller(id) {
          const owner = ctx.sessions.subagentAddress(id)?.parentSessionId ?? id;
          if (!stores.has(owner)) stores.set(owner, new WorkspaceDraft(owner, t, navigation));
          return stores.get(owner);
        },
        close: () => ctx.layout.selectPanel(null)
      };
      ctx.slots.inject("main", () => ctx.slots.register({ name: "main", key: PANEL, locale: PANEL, inject: () => bindings }, Panel));
      ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
        name: "sidebar.panellist",
        id: PANEL,
        order: 18,
        locale: PANEL,
        label: () => t("panel")
      }, ({ size }) => (0, import_react5.createElement)(Icon, { name: "panel", size })));
    }
  };
  return __toCommonJS(entry_exports);
})();
return typstComposer.default;
} });
