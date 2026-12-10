import React, { createElement as h, useEffect, useRef, useState } from 'react';
import { uid, refKey } from './workspace-draft.js';
import { Button, Dialog, Icon, PreviewImage } from './ui.js';
import { SorterGrid } from './sorter-grid.js';

export function ThumbnailPage({ store, state, t, onBack, onPreview }) {
  const { items } = state.draft;
  const [selected, select] = useState(() => new Set()), [editingId, edit] = useState(null);
  const gridRef = useRef(null), editorRef = useRef(null), reveal = useRef(null);
  const chosen = items.filter(item => selected.has(item.id));
  const editing = editingId && items.find(item => item.id === editingId && item.kind === 'text');
  const clipboard = state.pageClipboard || [];
  const focusGrid = () => gridRef.current?.focus({ preventScroll: true });
  useEffect(() => { focusGrid(); }, []);
  React.useLayoutEffect(() => {
    if (reveal.current !== null) {
      const tile = [...(gridRef.current?.querySelectorAll('[data-item-id]') || [])].find(node => node.dataset.itemId === reveal.current);
      tile?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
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
    select(new Set([id])); edit(id);
  }
  function copyPages() {
    if (!chosen.length) return;
    store.set({ pageClipboard: chosen.map(item => ({ ...item })), notice: t('sortCopied', { n: chosen.length }) });
  }
  function pastePages() {
    if (!clipboard.length) return;
    const copies = clipboard.map(item => ({ ...item, id: uid() }));
    reveal.current = copies[0].id;
    store.insertPages(copies, insertionPoint());
    select(new Set(copies.map(item => item.id))); focusGrid();
  }
  function deletePages() {
    if (!chosen.length) return;
    const remaining = items.filter(item => !selected.has(item.id));
    const next = remaining[Math.min(items.indexOf(chosen[0]), remaining.length - 1)];
    store.removePages(selected);
    select(new Set(next ? [next.id] : [])); focusGrid();
  }
  function slideFor(item) {
    return state.versions[refKey(item.sourceId, item.revision)]?.slides.find(s => s.id === item.slideId);
  }
  function openPage(item) {
    if (item.kind === 'text') { edit(item.id); return; }
    const slide = slideFor(item);
    if (slide?.stages.length) onPreview(slide, slide.stages.length - 1);
  }
  function renderPage(item) {
    if (item.kind === 'text') {
      return item.text.trim()
        ? h('span', { className: 'tc-sort-text' }, item.text)
        : h('span', { className: 'tc-sort-text-placeholder' }, h(Icon, { name: 'text', size: 20 }), t('sortEmptyText'));
    }
    const slide = slideFor(item);
    if (!slide) return h('span', { className: 'tc-sort-missing' }, t(state.deckErrors[refKey(item.sourceId, item.revision)] ? 'missing' : 'loading'));
    return h(PreviewImage, { url: slide.stages.at(-1)?.url, alt: slide.title || '', t });
  }
  function shortcut(event) {
    if (event.defaultPrevented || event.isComposing || event.altKey || editing || event.target.closest('textarea,input,select,dialog,[contenteditable=true]')) return;
    const key = event.key.toLowerCase(), command = event.ctrlKey || event.metaKey;
    let action;
    if (command) {
      if (key === 'c') action = copyPages;
      if (key === 'v') action = pastePages;
      if (key === 'z') action = () => store.history(event.shiftKey);
      if (key === 'y') action = () => store.history(true);
    } else if (key === 'delete' || key === 'backspace') action = deletePages;
    else if (key === 'insert') action = insertText;
    else if (key === 'escape') action = onBack;
    if (action) { event.preventDefault(); event.stopPropagation(); action(); }
  }
  const tools = [['insert', 'sortInsert', 'insertPage', insertText, false], ['copy', 'sortCopy', 'copy', copyPages, !chosen.length],
    ['paste', 'sortPaste', 'paste', pastePages, !clipboard.length], ['delete', 'sortDelete', 'trash', deletePages, !chosen.length]];
  return h('section', { className: 'tc-sort-page', 'aria-label': t('thumbnail'), onKeyDown: shortcut },
    h('div', { className: 'tc-sort-tools', role: 'group', 'aria-label': t('thumbnail') }, tools.map(([id, label, icon, action, disabled]) =>
      h(Button, { key: id, label: t(label), icon, disabled: disabled || Boolean(state.generating), 'data-sort-action': id, onClick: action })),
      h('span', { className: 'tc-sort-count', role: 'status' }, chosen.length > 1 ? t('sortSelected', { n: chosen.length }) : '')),
    h(SorterGrid, { items, selected, onSelect: select, onMove: (ids, before) => store.movePages(ids, before), onEdit: openPage, renderPage, t, gridRef }),
    !items.length && h('p', { className: 'tc-sort-empty' }, t('sortEmpty')),
    editing && h(Dialog, { title: t('sortEditText'), closeLabel: t('close'), initialFocus: editorRef, onClose: () => { edit(null); focusGrid(); } },
      h('div', { className: 'tc-form' }, h('textarea', { className: 'tc-text-editor tc-sort-editor', ref: editorRef,
        'aria-label': t('textPage', { n: items.indexOf(editing) + 1 }), placeholder: t('textHint'), value: editing.text,
        onChange: e => store.updateText(editing.id, e.target.value) }))));
}
