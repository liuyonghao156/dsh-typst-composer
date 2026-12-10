import React, { createElement as h, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { refKey, uid, modelKey, modelText, findModel, isModelRoute, message, joinPath } from './workspace-draft.js';
import { Icon, Button, Dialog, StagePreview, Thumb } from './ui.js';
import { ThumbnailPage } from './thumbnail.js';
import css from './composer.css';
import sorterCss from './thumbnail.css';

const DRAG = 'application/x-dsh-typst-composer';

function transfer(event, data) {
  event.dataTransfer.setData(DRAG, JSON.stringify(data));
  event.dataTransfer.effectAllowed = data.itemId ? 'move' : 'copy';
}
function SourceCard({ deck, slide, index, store, onPreview, t }) {
  const [expanded, setExpanded] = useState(false);
  const payload = { sessionId: store.sessionId, sourceId: deck.id, revision: deck.revision, slideId: slide.id };
  const stageCount = slide.stages.length;
  const title = slide.title || t('sourcePage', { n: index + 1 });
  return h('article', { className: 'tc-source-card', draggable: true, onDragStart: e => transfer(e, payload) },
    h(Thumb, { slide, index: Math.max(0, stageCount - 1), onPreview, t }),
    h('div', { className: 'tc-caption' }, h('span', { className: 'tc-number' }, String(index + 1).padStart(2, '0')),
      h('span', { className: 'tc-slide-title', title }, title),
      h(Button, { label: t('add'), icon: 'add', kind: 'tc-add', onClick: () => { store.insert(payload); store.set({ notice: t('added', { title }) }); } })),
    slide.mapping === 'physical-only' && h('small', { className: 'tc-stagelink' }, t('physical')),
    stageCount > 1 && h('button', { type: 'button', className: 'tc-stagelink', 'aria-expanded': expanded, onClick: () => setExpanded(v => !v) },
      h(Icon, { name: 'stages', size: 14 }), t('stages', { n: stageCount }), h(Icon, { name: expanded ? 'up' : 'down', size: 12 })),
    expanded && h('div', { className: 'tc-stagegrid' }, slide.stages.map((stage, i) => h('figure', { key: stage.page },
      h(Thumb, { slide, index: i, t, onPreview }), h('figcaption', null, t('stage', { n: i + 1 }))))));
}
function SourcePane({ index, store, state, onOpen, onPreview, t }) {
  const name = t(index === 0 ? 'sourceA' : 'sourceB'), pane = state.draft.panes[index];
  const active = pane.active, deck = state.latest[active], error = active && state.deckErrors[refKey(active, undefined)];
  return h('section', { className: `tc-pane tc-source tc-pane-${index}`, 'aria-label': name },
    h('header', { className: 'tc-panehead' }, h('h2', null, h(Icon, { name: 'deck' }), name),
      h(Button, { label: t('open'), icon: 'add', onClick: () => onOpen(index) })),
    !!pane.tabs.length && h('div', { className: 'tc-tabs', 'aria-label': name }, pane.tabs.map(id => {
      const name = state.latest[id]?.name || id;
      return h('div', { className: `tc-tab ${id === active ? 'tc-selected' : ''}`, key: id },
        h('button', { type: 'button', title: state.latest[id]?.entry || name, 'aria-pressed': active === id, onClick: () => store.select(index, id) }, name),
        h(Button, { label: `${t('close')} · ${name}`, icon: 'close', compact: true, onClick: () => store.closeTab(index, id) }));
    })),
    h('div', { className: 'tc-scroll', key: active || 'empty' },
      error && h('p', { className: 'tc-error', role: 'alert' }, deck && `${t('refreshError')} `, error, ' ', h(Button, { label: t('retry'), onClick: () => void store.readDeck(active) })),
      deck ? h(React.Fragment, null,
        h('p', { className: 'tc-source-meta', title: `${deck.root} · ${deck.entry}` }, h('span', null, t('slides', { n: deck.slides.length })), h('bdi', null, deck.entry)), 
        !!deck.warnings?.length && h('details', { className: 'tc-warning' }, h('summary', null, t('warnings')), deck.warnings.map((warning, i) => h('p', { key: i }, String(warning?.message ?? warning)))),
        h('div', { className: 'tc-cards' }, deck.slides.map((slide, i) => h(SourceCard, { key: refKey(slide.id, deck.revision), deck, slide, index: i, store, onPreview, t }))))
        : !error && h('div', { className: 'tc-empty' }, h(Icon, { name: 'deck', size: 28 }), h('p', null, t(active ? 'loading' : 'noDeck')))));
}
function ImportDialog({ store, pane, state, t, onClose }) {
  const [entry, setEntry] = useState(''), [root, setRoot] = useState(''), [dir, setDir] = useState(state.cwd);
  const [listing, setListing] = useState(null), [browseError, setBrowseError] = useState(''), [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const live = useRef(true), inFlight = useRef(false); const fieldId = useId(), rootId = useId();
  useEffect(() => { live.current = true; return () => { live.current = false; }; }, []);
  useEffect(() => {
    let current = true; setListing(null); setBrowseError('');
    store.api('browse', { dir }).then(value => { if (current) setListing(value); }).catch(e => { if (current) setBrowseError(message(e)); });
    return () => { current = false; };
  }, [store, dir, retry]);
  async function submit(e) {
    e.preventDefault(); if (!entry.trim() || inFlight.current || store.state.generating) return;
    setBusy(true); inFlight.current = true; setError('');
    try {
      const deck = await store.api('import', { entry: entry.trim(), ...(root.trim() ? { root: root.trim() } : {}) });
      if (!live.current) return;
      store.cache(deck, true); store.select(pane, deck.id); onClose();
    } catch (err) { if (live.current) setError(message(err)); }
    finally { inFlight.current = false; if (live.current) setBusy(false); }
  }
  return h(Dialog, { title: `${t('open')} · ${t(pane ? 'sourceB' : 'sourceA')}`, closeLabel: t('close'), onClose },
    h('form', { onSubmit: submit, className: 'tc-form' },
      h('label', { htmlFor: fieldId }, t('entry')), h('input', { id: fieldId, autoFocus: true, value: entry, autoComplete: 'off', placeholder: t('entryHint'), disabled: busy, onChange: e => setEntry(e.target.value) }),
      h('details', { className: 'tc-rootfield' }, h('summary', null, t('rootMore')), h('label', { htmlFor: rootId }, t('root')),
        h('input', { id: rootId, value: root, placeholder: t('rootHint'), disabled: busy, onChange: e => setRoot(e.target.value) })),
      !!Object.keys(state.latest).length && h('div', { className: 'tc-recent' }, h('h3', null, t('recent')), Object.values(state.latest).map(deck =>
        h(Button, { key: deck.id, label: deck.name, icon: 'deck', title: deck.entry, disabled: busy, onClick: () => { store.select(pane, deck.id); onClose(); } }))),
      h('div', { className: 'tc-browser' }, h('div', { className: 'tc-browserhead' }, h('h3', null, t('browse')), h('bdi', { title: dir }, dir),
        h(Button, { label: t('parent'), icon: 'up', compact: true, disabled: busy || !listing?.parent || listing.parent === listing.dir, onClick: () => setDir(listing.parent) })),
        h('div', { className: 'tc-filelist' }, browseError ? h('div', { className: 'tc-error' }, browseError, ' ', h(Button, { label: t('retry'), onClick: () => setRetry(v => v + 1) }))
          : !listing ? t('loading') : h(React.Fragment, null,
            listing.folders.map(name => h(Button, { key: `d:${name}`, kind: 'tc-filerow', icon: 'folder', label: name, disabled: busy, onClick: () => setDir(joinPath(listing.dir, name)) })),
            listing.files.map(name => { const path = joinPath(listing.dir, name); return h(Button, { key: path, kind: 'tc-filerow', icon: 'file', label: name, disabled: busy, 'aria-pressed': entry === path, onClick: () => setEntry(path) }); }),
            !listing.folders.length && !listing.files.length && t('noFiles')))),
      error && h('div', { role: 'alert', className: 'tc-error' }, error),
      h('div', { className: 'tc-formfoot' }, h(Button, { label: t('cancel'), onClick: onClose }), h('button', { className: 'tc-btn tc-primary', type: 'submit', disabled: !entry.trim() || busy }, t(busy ? 'compiling' : 'compile')))));
}

function JobActions({ job, store, t, files }) {
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function run(action) {
    if (busy) return;
    setBusy(true); setError('');
    try { await action(); } catch (e) { setError(message(e)); } finally { setBusy(false); }
  }
  const fileAction = (label, icon, path) => h(Button, { label: t(label), icon, disabled: busy,
    onClick: () => void run(() => store.navigation.openFile(path)) });
  return h(React.Fragment, null, h('div', { className: 'tc-job-actions' },
    files && job.output && fileAction('folderOpen', 'folder', job.output),
    files && job.output && job.pdf && fileAction('pdfOpen', 'file', joinPath(job.output, job.pdf)),
    files && job.output && job.report && fileAction('reportOpen', 'file', joinPath(job.output, job.report)),
    job.sessionId && h(Button, { label: t('session'), icon: 'right', disabled: busy, onClick: () => void run(() => store.navigation.openChild(job)) })),
    error && h('p', { className: 'tc-error', role: 'alert' }, error));
}
function GenerationControls({ state, store, t, onGenerate }) {
  const id = useId();
  const { models, modelSelection, modelsLoading, modelsError } = state;
  useEffect(() => { void store.loadModels(); }, [store]);
  const groups = new Map();
  for (const row of models) {
    if (!groups.has(row.provider)) groups.set(row.provider, []);
    groups.get(row.provider).push(row);
  }
  const selected = findModel(models, modelSelection), missing = Boolean(modelSelection && !selected);
  const selectedText = modelSelection ? modelText(selected || modelSelection) : t('inheritModel');
  let status = '';
  if (modelsLoading) status = t('loadingModels');
  else if (modelsError) status = `${t(models.length ? 'providerModelsFailed' : 'modelsFailed')} · ${modelsError}${missing ? ` ${t('unavailableModel')}` : ''}`;
  else if (missing) status = t('unavailableModel');
  else if (!models.length) status = t('noModels');
  return h(React.Fragment, null,
    h('div', { className: 'tc-generation' },
      h('div', { className: 'tc-model-field' }, h('label', { htmlFor: id }, t('generationModel')),
        h('select', { id, value: modelKey(modelSelection), title: selectedText, disabled: state.generating,
          'aria-describedby': status ? `${id}-status` : undefined,
          onChange: e => store.chooseModel(models.find(row => modelKey(row) === e.target.value)) },
          h('option', { value: '' }, t('inheritModel')),
          missing && h('option', { value: modelKey(modelSelection), disabled: true }, selectedText),
          [...groups].map(([provider, rows]) => h('optgroup', { key: provider, label: rows[0].providerLabel || provider },
            rows.map(row => h('option', { key: modelKey(row), value: modelKey(row) }, selected === row ? selectedText : row.label || row.model)))))),
      h(Button, { label: t(state.generating ? 'generating' : 'generate'), icon: 'generate', kind: 'tc-primary',
        disabled: !state.draft.items.length || state.conflict || state.generating || missing, onClick: onGenerate })),
    status && h('div', { className: 'tc-model-status' }, h('span', { id: `${id}-status`, role: 'status' }, status),
      !modelsLoading && h(Button, { label: t('refresh'), onClick: () => void store.loadModels() })));
}
function TargetSourceContent({ item, state, t, onPreview }) {
  const key = refKey(item.sourceId, item.revision), deck = state.versions[key];
  const slide = deck?.slides.find(s => s.id === item.slideId);
  const latestRevision = state.latest[item.sourceId]?.revision, err = state.deckErrors[key];
  return h(React.Fragment, null,
    slide && h(Thumb, { slide, index: Math.max(0, slide.stages.length - 1), onPreview, t }),
    h('div', { className: 'tc-target-title' }, slide?.title || t(deck || err ? 'missing' : 'loading')),
    h('div', { className: 'tc-target-meta' }, deck?.name || item.sourceId, slide?.stages?.length > 1 && ` · ${t('stages', { n: slide.stages.length })}`, latestRevision && latestRevision !== item.revision && ` · ${t('older')}`),
    err && h('small', { className: 'tc-error' }, err));
}
function TargetPane({ id, state, store, t, onPreview, onThumbnail, thumbnailRef }) {
  const [nativeFiles, setNativeFiles] = useState(false);
  useEffect(() => { let mounted = true; void store.navigation.canOpen().then(value => { if (mounted) setNativeFiles(value); }); return () => { mounted = false; }; }, [store]);
  const { items, title } = state.draft;
  const [hover, setHover] = useState(undefined), [showJobs, setShowJobs] = useState(false);
  const titleId = useId(), focusPage = useRef(null);
  const focusInserted = React.useCallback(node => {
    if (node && node.dataset.itemId === focusPage.current) {
      focusPage.current = null;
      node.focus();
    }
  }, []);
  function insertBoundary(beforeId, position) {
    const label = t('insertText', { n: position });
    return h('button', { type: 'button', className: 'tc-insert-page', title: label, 'aria-label': label,
      'data-before-id': beforeId ?? '', 'data-empty': items.length === 0 || undefined, ...dropProps(beforeId, beforeId),
      onClick: () => { const id = uid(); focusPage.current = id; store.insertTextPage(id, beforeId); } },
      h(Icon, { name: 'add', size: 18 }));
  }
  function dragPosition(event, id, next) {
    if (id === null) return null;
    const rect = event.currentTarget.getBoundingClientRect();
    return event.clientY < rect.top + rect.height / 2 ? id : next;
  }
  function dropProps(id, next) {
    return {
      onDragOver(event) {
        if (store.state.generating || !event.dataTransfer.types.includes(DRAG)) return;
        event.stopPropagation(); event.preventDefault();
        event.dataTransfer.dropEffect = event.dataTransfer.effectAllowed === 'move' ? 'move' : 'copy';
        setHover(dragPosition(event, id, next));
      },
      onDrop(event) {
        if (store.state.generating || !event.dataTransfer.types.includes(DRAG)) return;
        event.stopPropagation(); event.preventDefault(); setHover(undefined);
        try { store.insert(JSON.parse(event.dataTransfer.getData(DRAG)), dragPosition(event, id, next)); }
        catch { store.set({ actionError: t('invalidDrag') }); }
      },
    };
  }
  function remove(id) { store.removePages(new Set([id])); }
  function reorder(itemId, beforeId) { store.insert({ sessionId: store.sessionId, itemId }, beforeId); }
  return h('section', { id, className: 'tc-pane tc-target tc-pane-2', 'aria-label': t('target') },
    h('header', { className: 'tc-panehead' }, h('h2', null, h(Icon, { name: 'stages' }), t('target')),
      h('div', { className: 'tc-row' }, h(Button, { label: t('undo'), icon: 'undo', compact: true, disabled: !store.undoStack.length, onClick: () => store.history(false) }),
        h(Button, { label: t('redo'), icon: 'redo', compact: true, disabled: !store.redoStack.length, onClick: () => store.history(true) }),
        h('button', { type: 'button', ref: thumbnailRef, className: 'tc-btn tc-sort-open', 'data-sort-open': '',
          title: t('thumbnail'), 'aria-label': t('thumbnail'), onClick: onThumbnail }, h(Icon, { name: 'thumbnail' }), h('span', null, t('thumbnail'))))),
    h('div', { className: 'tc-target-controls' }, h('label', { htmlFor: titleId }, t('title')),
      h('input', { id: titleId, value: title, maxLength: 300, placeholder: t('untitled'), onChange: e => store.edit(draft => ({ ...draft, title: e.target.value })) }),
      h('div', { className: 'tc-count' }, t('slides', { n: items.length }))),
    h('div', { className: `tc-scroll tc-sequence ${hover === null ? 'tc-drop-end' : ''}`, ...dropProps(null, null),
      onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setHover(undefined); }, onDragEnd: () => setHover(undefined) },
      items.map((item, i) => {
        const textPage = item.kind === 'text', next = items[i + 1]?.id ?? null;
        const drag = { draggable: true, onDragStart: e => transfer(e, { sessionId: store.sessionId, itemId: item.id }) };
        return h(React.Fragment, { key: item.id }, insertBoundary(item.id, i + 1),
          h('article', { className: `tc-target-card ${hover === item.id ? 'tc-drop-before' : ''}`, 'data-item-id': item.id,
            'data-kind': textPage ? 'text' : 'source', ...(textPage ? {} : drag), ...dropProps(item.id, next) },
            h('div', { className: 'tc-position', ...(textPage ? { ...drag, title: t('dragHelp') } : {}) },
              h(Icon, { name: 'grip', size: 12 }), String(i + 1).padStart(2, '0')),
            h('div', { className: 'tc-target-body' },
              textPage ? h('textarea', { ref: focusInserted, className: 'tc-text-editor', 'data-item-id': item.id, rows: 3,
                'aria-label': t('textPage', { n: i + 1 }), placeholder: t('textHint'), value: item.text,
                onChange: e => store.updateText(item.id, e.target.value) }) : h(TargetSourceContent, { item, state, t, onPreview }),
              h('div', { className: 'tc-row tc-targetactions' },
                h(Button, { label: t('up'), compact: true, icon: 'up', disabled: i === 0, onClick: () => reorder(item.id, items[i - 1].id) }),
                h(Button, { label: t('down'), compact: true, icon: 'down', disabled: i === items.length - 1, onClick: () => reorder(item.id, items[i + 2]?.id ?? null) }),
                h(Button, { label: t('remove'), compact: true, icon: 'trash', onClick: () => remove(item.id) })))));
      }),
      insertBoundary(null, items.length + 1),
      !items.length && h('div', { className: 'tc-empty tc-drop-empty' }, h(Icon, { name: 'stages', size: 28 }), h('p', null, t('empty')))),
    h('footer', { className: 'tc-targetfoot' }, state.actionError && h('p', { className: 'tc-error', role: 'alert' }, state.actionError),
      h(GenerationControls, { state, store, t, onGenerate: () => { setShowJobs(true); void store.generate(); } }),
      (!!state.jobs.length || !!state.jobsError) && h('button', { type: 'button', className: 'tc-records', 'aria-expanded': showJobs,
        onClick: () => setShowJobs(v => !v) }, h(Icon, { name: 'history', size: 14 }), t('jobs'),
        state.jobs[0] && h('span', { role: 'status' }, ` · ${t(state.jobs[0].status)}`), h(Icon, { name: showJobs ? 'up' : 'down', size: 13 })),
      showJobs && h('div', { className: 'tc-jobs' }, state.jobsError && h('p', { className: 'tc-error' }, t('jobsFailed'), ' · ', state.jobsError),
        state.jobs.map(job => h('section', { key: job.id }, h('strong', null, t(job.status)),
          isModelRoute(job.modelSelection) && h('p', null, t('generationModel'), ' · ', modelText(findModel(state.models, job.modelSelection) || job.modelSelection)),
          job.output && h('p', { title: t('output'), className: 'tc-path' }, job.output), job.message && h('p', null, job.message),
          h(JobActions, { job, store, t, files: nativeFiles }))))));
}

function ExportDraft({ state, t }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    const json = JSON.stringify({ schema: 1, revision: state.revision, draft: state.draft }, null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    setUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [state.revision, state.draft]);
  return url && h('a', { className: 'tc-btn', href: url, download: 'typst-composer-draft.json' }, t('export'));
}
const defaultTargetShare = 2 / 7; // Original 1 : 1 : 0.8 grid.
const splitPreference = 'typst-composer:target-share';
const minTargetWidth = 205, minSourceWidth = 190;
function PaneColumns({ sources, target, targetId, busy, t }) {
  const grid = useRef(null), drag = useRef(null);
  const [width, setWidth] = useState(0);
  const [share, setShare] = useState(() => {
    try {
      const saved = Number(localStorage.getItem(splitPreference));
      if (saved > 0 && saved < 1) return saved;
    } catch { /* Local layout preferences are optional. */ }
    return defaultTargetShare;
  });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(grid.current);
    return () => observer.disconnect();
  }, []);
  React.useLayoutEffect(() => { grid.current.inert = busy; }, [busy]);
  const minimum = width > 700 ? minTargetWidth / width : 0;
  const maximum = width > 700 ? 1 - 2 * minSourceWidth / width : 1;
  const actual = Math.max(minimum, Math.min(maximum, share));
  const percent = value => Math.round(value * 100);
  function commit(value) {
    setShare(value);
    try {
      if (value === defaultTargetShare) localStorage.removeItem(splitPreference);
      else localStorage.setItem(splitPreference, String(value));
    } catch { /* Keep the current layout in memory. */ }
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
    if (rect.width <= 700) { cancel(event); return; }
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
    commit(event.key === 'Enter' ? defaultTargetShare : Math.max(minimum, Math.min(maximum, values[event.key])));
  }
  return h('div', { className: 'tc-columns', ref: grid, 'aria-busy': busy,
    style: { '--tc-target-width': `${share * 100}%`, '--tc-target-min': `${minTargetWidth}px`, '--tc-sources-min': `${2 * minSourceWidth}px` } }, sources,
    h('div', { className: 'tc-divider', role: 'separator', tabIndex: 0, 'aria-orientation': 'vertical',
      'aria-label': t('targetWidth'), 'aria-controls': targetId, 'aria-valuemin': percent(minimum), 'aria-valuemax': percent(maximum),
      'aria-valuenow': percent(actual), 'aria-valuetext': `${percent(actual)}%`, title: t('resizePanes'),
      onPointerDown: start, onPointerMove: event => resize(event, false), onPointerUp: event => resize(event, true),
      onPointerCancel: cancel, onLostPointerCapture: cancel, onKeyDown: keyDown, onDoubleClick: () => commit(defaultTargetShare) }), target);
}
export function WorkspaceView({ store, t, close }) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const [pane, setPane] = useState(null), [preview, setPreview] = useState(null), [confirmReload, setConfirmReload] = useState(false);
  const [mobilePane, chooseMobile] = useState(0), targetId = useId();
  const [sorter, showSorter] = useState(false), thumbnailRef = useRef(null), returning = useRef(false);
  useEffect(() => store.attach(), [store]);
  function backToComposer() { returning.current = true; showSorter(false); }
  React.useLayoutEffect(() => {
    if (!sorter && returning.current) { returning.current = false; thumbnailRef.current?.focus({ preventScroll: true }); }
  }, [sorter]);
  function onPreview(slide, index) { setPreview({ slide, index }); }
  const names = [t('sourceA'), t('sourceB'), t('target')];
  return h('main', { className: 'tc-root', 'data-show': mobilePane, 'data-sorter': sorter || undefined }, h('style', null, css + sorterCss),
    h('header', { className: 'tc-top', 'data-window-drag': '' }, h('div', { className: 'tc-heading' },
      h('h1', null, t(sorter ? 'thumbnail' : 'panel')), sorter ? h('p', null, state.draft?.title || t('target')) : state.cwd && h('p', { title: state.cwd }, state.cwd)),
      h('div', { className: 'tc-row' }, state.ready && h('span', { className: 'tc-saved', role: 'status' },
        !state.dirty && !state.generating && h(Icon, { name: 'check', size: 14 }), t(state.generating ? 'generating' : state.saving ? 'saving' : state.dirty ? 'unsaved' : 'saved')),
        sorter ? h(Button, { icon: 'left', label: t('backToComposer'), 'data-window-drag-exclude': '', 'data-sort-back': '', onClick: backToComposer })
          : h(Button, { icon: 'close', compact: true, label: t('return'), onClick: close }))),
    !state.ready ? h('div', { className: 'tc-status' }, state.loadError ? h(React.Fragment, null, h('p', { role: 'alert' }, t('openFailed'), ' · ', state.loadError), h(Button, { label: t('retry'), onClick: () => void store.load(state.retryDiscard) })) : t('loading'))
      : h(React.Fragment, null,
        (state.conflict || state.saveError) && h('div', { className: 'tc-status tc-error', role: 'alert' }, state.conflict ? t('conflict') : state.saveError, ' ',
          h(Button, { label: t(state.conflict ? 'reload' : 'retry'), onClick: () => state.conflict ? setConfirmReload(true) : void store.flush().catch(() => {}) }), ' ', state.conflict && h(ExportDraft, { state, t })),
        h('nav', { className: 'tc-switch', 'aria-label': t('paneNav') }, names.map((name, i) => h(Button, { key: i, label: name, 'aria-pressed': mobilePane === i, onClick: () => chooseMobile(i) }))),
        h(PaneColumns, { busy: Boolean(state.generating), t, targetId,
          sources: [0, 1].map(index => h(SourcePane, { key: index, index, store, state, onOpen: setPane, onPreview, t })),
          target: h(TargetPane, { id: targetId, store, state, onPreview, t, thumbnailRef, onThumbnail: () => showSorter(true) }) }),
        sorter && h(ThumbnailPage, { store, state, t, onPreview, onBack: backToComposer }),
        h('div', { className: 'tc-notice', role: 'status', 'aria-live': 'polite' }, state.notice || ''),
        pane != null && h(ImportDialog, { store, pane, state, t, onClose: () => setPane(null) }),
        preview && h(StagePreview, { t, ...preview, initial: preview.index, onClose: () => setPreview(null) }),
        confirmReload && h(Dialog, { title: t('discard'), closeLabel: t('close'), onClose: () => setConfirmReload(false) },
          h('div', { className: 'tc-formfoot' }, h(Button, { label: t('cancel'), onClick: () => setConfirmReload(false) }),
            h(Button, { label: t('reload'), kind: 'tc-primary', onClick: () => { setConfirmReload(false); void store.load(true); } })))));
}
export function Panel({ t, useSessions, controller, close }) {
  const id = useSessions(state => Object.values(state.byId).find(row => (row.retainedBy.mainView ?? 0) > 0)?.id);
  const store = useMemo(() => id ? controller(id) : null, [controller, id]);
  return store ? h(WorkspaceView, { key: id, store, t, close })
    : h('main', { className: 'tc-root' }, h('style', null, css + sorterCss), h('header', { className: 'tc-top' }, h('h1', null, t('panel')),
      h(Button, { label: t('return'), icon: 'close', compact: true, onClick: close })), h('div', { className: 'tc-status' }, t('noSession')));
}
