import React, { createElement as h, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PANEL } from './locale.js';

const paths = {
  panel: 'M3 4h18v13H3z M8 21l4-4 4 4 M7 8h4v5H7z M14 8h3m-3 3h3',
  add: 'M12 5v14m-7-7h14', close: 'M6 6l12 12M18 6L6 18', left: 'M14 5l-7 7 7 7', right: 'M10 5l7 7-7 7',
  up: 'M5 15l7-7 7 7', down: 'M5 9l7 7 7-7', trash: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  deck: 'M3 4h15v11H3zM7 19h14V8', folder: 'M3 7V5h6l2 2h10v12H3z', file: 'M6 3h8l4 4v14H6z M14 3v5h4',
  generate: 'M4 12h13m-6-6 6 6-6 6m8-15v4m-2-2h4', check: 'M4 12l5 5L20 6',
  undo: 'M9 5L4 10l5 5M5 10h8a6 6 0 016 6', redo: 'M15 5l5 5-5 5m4-5h-8a6 6 0 00-6 6',
  stages: 'M3 8l9-5 9 5-9 5z M3 12l9 5 9-5M3 16l9 5 9-5', grip: 'M8 6h1m6 0h1M8 12h1m6 0h1M8 18h1m6 0h1',
  text: 'M4 7V4h16v3 M12 4v16 M8 20h8',
  thumbnail: 'M3 4h7v6H3z M14 4h7v6h-7z M3 14h7v6H3z M14 14h7v6h-7z',
  insertPage: 'M10 3H5v18h13V14 M18 2v7 M14.5 5.5h7', copy: 'M8 7h12v14H8z M16 3H4v14',
  paste: 'M8 5H5v16h14V5h-3 M9 3h6v4H9z M8 11h8m-8 4h6',
  expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6', history: 'M3 11a9 9 0 119 10M3 5v6h6m3-5v6l4 2',
};
export function Icon({ name, size = 16 }) {
  return h('svg', { viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', strokeWidth: 1.65,
    strokeLinecap: 'round', strokeLinejoin: 'round', focusable: 'false', 'aria-hidden': true }, h('path', { d: paths[name] }));
}
export function Button({ label, icon, compact = false, kind = '', ...props }) {
  return h('button', { type: 'button', className: `tc-btn ${compact ? 'tc-icon' : ''} ${kind}`, title: label, 'aria-label': label, ...props },
    icon && h(Icon, { name: icon }), !compact && label);
}
export function Dialog({ title, onClose, children, wide = false, closeLabel, initialFocus }) {
  const ref = useRef(null), id = useId();
  useEffect(() => { const el = ref.current; el.showModal(); initialFocus?.current?.focus(); return () => { if (el.open) el.close(); }; }, [initialFocus]);
  // Desktop drag regions are resolved in document order. Put the modal after the DSH frame.
  return createPortal(h('div', { className: 'tc-root tc-dialog-layer', 'data-window-drag-exclude': '' },
    h('dialog', { ref, className: `tc-dialog ${wide ? 'tc-wide' : ''}`, 'aria-labelledby': id, 'data-window-drag-exclude': '',
      'data-shortcut-modal': PANEL, onClose: e => { if (!e.currentTarget.open) onClose(); } },
      h('div', { className: 'tc-modalhead' }, h('h2', { id }, title),
        h(Button, { label: closeLabel, icon: 'close', compact: true, 'data-window-drag-exclude': '', onClick: () => ref.current.close() })),
      children)), document.body);
}
export function PreviewImage({ url, alt, t, eager = false }) {
  const [failed, fail] = useState(false);
  useEffect(() => { fail(false); }, [url]);
  return url && !failed ? h('img', { src: url, alt, loading: eager ? 'eager' : 'lazy', decoding: 'async', draggable: false, onError: () => fail(true) })
    : h('span', { className: 'tc-image-error' }, t('missingImage'));
}
export function StagePreview({ t, slide, initial, onClose }) {
  const [index, setIndex] = useState(initial);
  const last = slide.stages.length - 1;
  return h(Dialog, { title: slide.title ?? t('preview'), closeLabel: t('close'), onClose, wide: true },
    h('div', { className: 'tc-bigimage' }, h(PreviewImage, { url: slide.stages[index]?.url, alt: slide.title, t, eager: true })),
    last > 0 && h('div', { className: 'tc-stepper' },
      h(Button, { label: t('previous'), icon: 'left', disabled: index === 0, onClick: () => setIndex(i => i - 1) }),
      h('span', null, `${index + 1} / ${last + 1}`),
      h(Button, { label: t('next'), icon: 'right', disabled: index === last, onClick: () => setIndex(i => i + 1) })));
}
export function Thumb({ slide, index, onPreview, t }) {
  return h('button', { type: 'button', className: 'tc-thumb', title: t('enlarge'), 'aria-label': `${t('enlarge')} · ${slide.title || ''}`,
    onClick: () => onPreview(slide, index) }, h(PreviewImage, { url: slide.stages[index]?.url, alt: slide.title, t }), h('span', { className: 'tc-zoom' }, h(Icon, { name: 'expand' })));
}
