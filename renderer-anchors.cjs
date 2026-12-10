'use strict';

// Locate conservative, line-leading #slide calls. A candidate only becomes an
// editable anchor after Typst itself verifies its physical pages and output.
const crypto = require('node:crypto');

function opaqueEnd(text, i) {
  if (text[i] === '\\') return Math.min(i + 2, text.length);
  if (text.startsWith('//', i)) {
    const end = text.indexOf('\n', i + 2);
    return end < 0 ? text.length : end;
  }
  if (text.startsWith('/*', i)) {
    let depth = 1;
    let j = i + 2;
    while (depth && j < text.length) {
      if (text.startsWith('/*', j)) { depth++; j += 2; }
      else if (text.startsWith('*/', j)) { depth--; j += 2; }
      else j++;
    }
    return j;
  }
  if (text[i] === '`') {
    let openingEnd = i + 1;
    while (text[openingEnd] === '`') openingEnd++;
    const delimiter = text.slice(i, openingEnd);
    const end = text.indexOf(delimiter, openingEnd);
    return end < 0 ? text.length : end + delimiter.length;
  }
  if (text[i] === '"') {
    let j = i + 1;
    while (j < text.length) {
      if (text[j] === '\\') j += 2;
      else if (text[j++] === '"') break;
    }
    return Math.min(j, text.length);
  }
  return i;
}

const closers = { '[': ']', '(': ')', '{': '}' };
function groupEnd(text, opening) {
  const stack = [closers[text[opening]]];
  for (let i = opening + 1; i < text.length;) {
    const skipped = opaqueEnd(text, i);
    if (skipped !== i) { i = skipped; continue; }
    const char = text[i++];
    const close = stack.at(-1);
    if (char === close) {
      stack.pop();
      if (!stack.length) return i;
    } else if (char === '[' || (close !== ']' && (char === '(' || char === '{'))) {
      stack.push(closers[char]);
    } else if (close !== ']' && (char === ')' || char === '}' || char === ']')) {
      return -1;
    }
  }
  return -1;
}

function explicitCalls(text, file) {
  const calls = [];
  for (let i = 0; i < text.length;) {
    const skipped = opaqueEnd(text, i);
    if (skipped !== i) { i = skipped; continue; }
    if (text.startsWith('#slide', i) && ['(', '['].includes(text[i + 6]) &&
        /^[\t ]*$/.test(text.slice(text.lastIndexOf('\n', i - 1) + 1, i))) {
      let end = groupEnd(text, i + 6);
      while (end > 0 && text[end] === '[') end = groupEnd(text, end);
      if (end < 0) break;
      // Chained transforms and trailing labels have additional source semantics.
      // Only accept a stand-alone expression ending on this line.
      const lineEnd = text.indexOf('\n', end);
      const tail = text.slice(end, lineEnd < 0 ? text.length : lineEnd).trim();
      if (!tail || tail.startsWith('//')) {
        const source = text.slice(i, end);
        const prefix = text.slice(0, i);
        const startByte = Buffer.byteLength(prefix);
        const startLine = prefix.split('\n').length;
        const anchor = { file, startLine, endLine: startLine + source.split('\n').length - 1,
          startByte, endByte: startByte + Buffer.byteLength(source) };
        const id = crypto.createHash('sha256').update(JSON.stringify([file, startByte, source])).digest('hex').slice(0, 24);
        const title = /#title\[([^\[\]\n]{1,160})\]/u.exec(source)?.[1]?.trim();
        calls.push({ id, start: i, end, anchor, title });
      }
      i = end;
    } else if (closers[text[i]]) {
      const end = groupEnd(text, i);
      if (end < 0) break;
      i = end;
    } else i++;
  }
  return calls;
}

// The probe uses the slide's public setting parameter, including callback and
// multi-column slides, and preserves any existing setting. Logical boundaries
// come from located Touying markers; frozen/restarted slide counters are safe.
function withMarkers(text, calls, label) {
  const parts = [];
  let last = 0;
  for (const call of calls) {
    parts.push(text.slice(last, call.start), `#{
let renderer-base-slide = slide
let slide(..args) = {
  let opts = args.named()
  let prev = opts.remove("setting", default: b => b)
  renderer-base-slide(..args.pos(), ..opts, setting: b => {
    context {
      let p = here().page()
      let boundaries = query(<touying-metadata>).filter(m => m.value.kind == "touying-new-slide").map(m => m.location().page())
      [#metadata((id: "${call.id}", page: p, begin: boundaries.filter(x => x <= p).last(default: 0), next: boundaries.find(x => x > p)))<${label}>]
    }
    prev(b)
  })
}
`, text.slice(call.start + 1, call.end), '\n}');
    last = call.end;
  }
  parts.push(text.slice(last));
  return parts.join('');
}

module.exports = { explicitCalls, withMarkers };
