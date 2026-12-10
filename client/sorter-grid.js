import React, { createElement as h, useEffect, useRef, useState } from 'react';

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
  if (!id) return additive || extend ? base : new Set();
  return sorterSpan(ids, extend ? anchor ?? id : id, id, additive ? base : [], additive && !extend);
}

// Rows take priority over horizontal distance, including in an incomplete last row.
function sorterNearest(boxes, x, y) {
  let best = -1, bestY = Infinity, bestX = Infinity;
  for (let i = 0; i < boxes.length; i++) {
    const r = boxes[i];
    const dy = Math.max(r.top - y, 0, y - r.bottom);
    const dx = Math.max(r.left - x, 0, x - r.right);
    if (dy < bestY || (dy === bestY && dx < bestX)) {
      best = i; bestY = dy; bestX = dx;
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
  const before = boxes.slice(cut).find(box => !moving.has(box.id));
  if (cut === i + 1 && !moving.has(tile.id)) return { beforeId: before?.id ?? null, marker: tile.id, side: 'after' };
  if (before) return { beforeId: before.id, marker: before.id, side: 'before' };
  const last = boxes.findLast(box => !moving.has(box.id));
  return last ? { beforeId: null, marker: last.id, side: 'after' } : null;
}

function sorterChangesOrder(ids, moving, beforeId) {
  const start = ids.findIndex(id => moving.has(id));
  if (start < 0) return false;
  const end = start + moving.size;
  return (ids[end] ?? null) !== beforeId || !ids.slice(start, end).every(id => moving.has(id));
}

export function SorterGrid({ items, selected, onSelect, onMove, onEdit, renderPage, t, gridRef }) {
  const uid = React.useId();
  const fallbackRef = useRef(null), rootRef = gridRef || fallbackRef;
  const gesture = useRef(null), anchor = useRef(null), marquee = useRef(null);
  const [active, setActive] = useState(null);
  const [mark, setMark] = useState(null);
  const ids = items.map(item => item.id);
  const current = ids.includes(active) ? active : ids.find(id => selected.has(id)) ?? ids[0];
  const interactive = target => target?.closest?.('input,textarea,select,button,a[href],[contenteditable]:not([contenteditable="false"]),[role="textbox"]');
  const sameSet = (a, b) => a.size === b.size && [...a].every(id => b.has(id));
  const tiles = root => [...root.querySelectorAll('.tc-sort-tile[data-item-id]')];

  function bounds(root) {
    const rect = root.getBoundingClientRect();
    return { left: rect.left + root.clientLeft, top: rect.top + root.clientTop };
  }
  function contentPoint(root, x, y) {
    const view = bounds(root);
    return {
      x: root.scrollLeft + Math.max(0, Math.min(root.clientWidth, x - view.left)),
      y: root.scrollTop + Math.max(0, Math.min(root.clientHeight, y - view.top)),
    };
  }
  function measure(root) {
    const view = bounds(root);
    const dx = root.scrollLeft - view.left, dy = root.scrollTop - view.top;
    return tiles(root).map(tile => {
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
    publish(g, new Set([...g.original].filter(id => live.has(id))));
  }
  // Capture outside-grid movement. Losing focus, pointer capture or the component ends the gesture.
  const cancelRef = useRef(cancel);
  cancelRef.current = cancel;
  useEffect(() => {
    const abort = () => cancelRef.current();
    const hidden = () => { if (document.hidden) abort(); };
    window.addEventListener('blur', abort);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('blur', abort);
      document.removeEventListener('visibilitychange', hidden);
      if (gesture.current) reset(gesture.current);
    };
  }, []);

  useEffect(() => {
    const g = gesture.current;
    if (g && (g.ids.length !== ids.length || ids.some((id, i) => id !== g.ids[i]))) cancel();
  }, [items]);

  function updateDrag(g) {
    if (g.width !== g.root.clientWidth || g.height !== g.root.clientHeight) {
      g.boxes = measure(g.root);
      g.width = g.root.clientWidth; g.height = g.root.clientHeight;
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
        Object.assign(box.style, { left: `${Math.min(g.start.x, p.x)}px`, top: `${Math.min(g.start.y, p.y)}px`,
          width: `${Math.abs(g.start.x - p.x)}px`, height: `${Math.abs(g.start.y - p.y)}px` });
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
    if (gesture.current || (e.button !== 0 && !(e.button === 2 && e.ctrlKey)) || interactive(e.target) || !root.contains(e.target)) return;
    const view = bounds(root);
    if (e.clientX < view.left || e.clientX >= view.left + root.clientWidth || e.clientY < view.top || e.clientY >= view.top + root.clientHeight) return;
    const tile = e.target.closest('.tc-sort-tile[data-item-id]');
    const capture = tile || root;
    if (e.pointerType !== 'touch') e.preventDefault();
    root.focus({ preventScroll: true });
    try { capture.setPointerCapture?.(e.pointerId); }
    catch (error) { if (error.name !== 'NotFoundError') throw error; }
    gesture.current = { root, capture, pointer: e.pointerId, itemId: tile?.dataset.itemId,
      start: contentPoint(root, e.clientX, e.clientY), x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY,
      ids, original: new Set(selected), lastSelection: selected, additive: e.ctrlKey || e.metaKey, extend: e.shiftKey,
      anchorId: ids.includes(anchor.current) ? anchor.current : current, dragging: false, frame: 0 };
  }
  function track(g, e) {
    g.x = e.clientX; g.y = e.clientY;
    if (!g.dragging && Math.hypot(g.x - g.x0, g.y - g.y0) >= 4) {
      g.dragging = true;
      if (g.itemId) {
        const group = g.original.has(g.itemId) ? g.original
          : sorterPick(g.ids, g.itemId, g.additive, g.extend, g.original, g.anchorId);
        g.moving = new Set(g.ids.filter(id => group.has(id)));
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
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); cancel(); }
      return;
    }
    const additive = e.ctrlKey || e.metaKey;
    if (additive && e.key.toLowerCase() === 'a') {
      e.preventDefault(); e.stopPropagation(); onSelect(new Set(ids)); return;
    }
    if (!ids.length) return;
    const i = ids.indexOf(current);
    let n = i;
    switch (e.key) {
      case 'ArrowLeft': n--; break;
      case 'ArrowRight': n++; break;
      case 'ArrowUp': case 'ArrowDown': {
        const boxes = measure(e.currentTarget), box = boxes[i];
        if (!box) return;
        const down = e.key === 'ArrowDown';
        const adjacent = boxes.filter(r => down ? r.top >= box.bottom : r.bottom <= box.top);
        const neighbor = adjacent[sorterNearest(adjacent, (box.left + box.right) / 2, down ? box.bottom : box.top)];
        if (neighbor) n = ids.indexOf(neighbor.id);
        break;
      }
      case 'Home': n = 0; break;
      case 'End': n = ids.length - 1; break;
      case ' ': selectTile(current, !e.shiftKey || additive, e.shiftKey); break;
      case 'Enter': onEdit(items[i]); break;
      default: return;
    }
    e.preventDefault(); e.stopPropagation();
    if (e.key === ' ' || e.key === 'Enter') return;
    n = Math.max(0, Math.min(ids.length - 1, n));
    if (additive && !e.shiftKey) setActive(ids[n]);
    else selectTile(ids[n], additive, e.shiftKey);
    tiles(e.currentTarget)[n]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return h('div', { ref: rootRef, className: 'tc-sort-scroll', role: 'listbox', tabIndex: 0,
    'aria-label': t('target'), 'aria-multiselectable': true, 'aria-activedescendant': current ? `${uid}-${current}` : undefined,
    onPointerDown: down, onPointerMove: move, onPointerUp: up,
    onPointerCancel: e => { if (gesture.current?.pointer === e.pointerId) cancel(); },
    onLostPointerCapture: e => { if (gesture.current?.pointer === e.pointerId) cancel(); },
    onScroll: () => { if (gesture.current) schedule(gesture.current); }, onKeyDown: key,
    onDragStart: e => { if (!interactive(e.target)) e.preventDefault(); },
    onContextMenu: e => {
      if (!e.ctrlKey || interactive(e.target)) return;
      e.preventDefault();
      // macOS can dispatch its secondary-click menu before the primary pointer comes up.
      const g = gesture.current;
      if (g?.additive && !g.dragging) { reset(g); selectTile(g.itemId, true, g.extend); }
    },
  }, h('div', { className: 'tc-sort-grid', role: 'presentation' }, items.map((item, i) => h('div', {
    key: item.id, id: `${uid}-${item.id}`, role: 'option', 'aria-selected': selected.has(item.id),
    'aria-label': t('sourcePage', { n: i + 1 }), 'data-item-id': item.id, 'data-current': item.id === current || undefined,
    className: `tc-sort-tile${mark?.marker === item.id ? ` tc-sort-${mark.side}` : ''}`,
    onClick: e => { if (e.detail === 0 && !interactive(e.target)) selectTile(item.id, e.ctrlKey || e.metaKey, e.shiftKey); },
    onDoubleClick: e => { if (!interactive(e.target)) onEdit(item); },
  }, h('div', { className: 'tc-sort-sheet' }, renderPage(item, i)), h('div', { className: 'tc-sort-number' }, i + 1)))),
  h('div', { ref: marquee, className: 'tc-sort-marquee', hidden: true, 'aria-hidden': true,
    style: { position: 'absolute', pointerEvents: 'none', boxSizing: 'border-box' } }));
}
