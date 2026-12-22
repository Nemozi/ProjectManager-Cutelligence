// Markdown anzeigen, Checklisten umschalten und die Editor-Werkzeuge.
(function () {
  'use strict';

  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  if (window.DOMPurify) {
    DOMPurify.addHook('afterSanitizeAttributes', (n) => {
      if (n.tagName === 'A' && n.hasAttribute('href')) {
        n.setAttribute('target', '_blank');
        n.setAttribute('rel', 'noopener noreferrer');
      }
    });
  }

  function render(src) {
    // Ohne die Bibliotheken (z. B. offline) wird der reine Text angezeigt.
    if (!window.marked || !window.DOMPurify) return `<pre class="plain">${esc(src)}</pre>`;
    const box = document.createElement('div');
    box.innerHTML = DOMPurify.sanitize(marked.parse(src, { gfm: true, breaks: true }), {
      FORBID_TAGS: ['style', 'form', 'button', 'textarea', 'select', 'dialog'],
      FORBID_ATTR: ['style', 'class', 'id', 'name'],
      ALLOW_DATA_ATTR: false,
    });
    box.querySelectorAll('table').forEach((t) => {
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      t.replaceWith(wrap);
      wrap.append(t);
    });
    let n = 0;
    box.querySelectorAll('input').forEach((i) => {
      if (i.type !== 'checkbox') return i.remove();
      i.removeAttribute('disabled');
      i.dataset.check = n++;
      i.setAttribute('aria-label', 'Punkt abhaken');
      i.closest('li')?.classList.add('task');
    });
    return box.innerHTML;
  }

  // Schaltet das n-te Kästchen im Quelltext um; Code-Blöcke zählen nicht mit.
  function toggleCheck(src, n) {
    let fence = null;
    let i = 0;
    return src.split('\n').map((line) => {
      const f = line.match(/^\s*(`{3,}|~{3,})/);
      if (f) {
        if (!fence) fence = f[1];
        else if (f[1][0] === fence[0] && f[1].length >= fence.length) fence = null;
        return line;
      }
      if (fence) return line;
      return line.replace(/^((?:\s*>)*\s*(?:[-*+]|\d+[.)])\s+)\[([ xX])\](?=\s+\S)/, (m, pre, x) =>
        (i++ === n ? `${pre}[${x === ' ' ? 'x' : ' '}]` : m));
    }).join('\n');
  }

  // execCommand erhält als einziger Weg die Rückgängig-Funktion des Textfelds.
  function replace(ta, start, end, text, selStart, selEnd) {
    ta.focus();
    ta.setSelectionRange(start, end);
    const ok = text ? document.execCommand('insertText', false, text) : document.execCommand('delete');
    if (!ok) {
      ta.setRangeText(text, start, end, 'end');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
    }
    if (selStart != null) ta.setSelectionRange(selStart, selEnd ?? selStart);
  }

  const wrapWith = (before, after, placeholder) => (ta) => {
    const { selectionStart: s, selectionEnd: e, value } = ta;
    const text = value.slice(s, e) || placeholder;
    replace(ta, s, e, before + text + after, s + before.length, s + before.length + text.length);
  };

  const prefixWith = (make) => (ta) => {
    const { value } = ta;
    const s = value.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    let e = value.indexOf('\n', ta.selectionEnd);
    if (e < 0) e = value.length;
    const text = value.slice(s, e).split('\n').map((l, i) => make(i) + l).join('\n');
    replace(ta, s, e, text, s + text.length);
  };

  const TABLE = '| Spalte 1 | Spalte 2 | Spalte 3 |\n| --- | --- | --- |\n| Text | Text | Text |\n| Text | Text | Text |\n';

  const tools = {
    heading: prefixWith(() => '## '),
    bold: wrapWith('**', '**', 'fett'),
    italic: wrapWith('*', '*', 'kursiv'),
    bullets: prefixWith(() => '- '),
    numbers: prefixWith((i) => `${i + 1}. `),
    checks: prefixWith(() => '- [ ] '),
    link: wrapWith('[', '](https://)', 'Linktext'),
    table(ta) {
      const e = ta.selectionEnd;
      const before = ta.value.slice(0, e);
      const gap = !before || before.endsWith('\n\n') ? '' : before.endsWith('\n') ? '\n' : '\n\n';
      const at = e + gap.length + 2;
      replace(ta, e, e, gap + TABLE, at, at + 'Spalte 1'.length);
    },
  };

  // Enter führt Listen fort, Tab rückt Listenpunkte ein.
  function onKey(ev, ta) {
    if (ev.isComposing || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const { selectionStart: s, selectionEnd: e, value } = ta;
    if (s !== e) return;
    const from = value.lastIndexOf('\n', s - 1) + 1;
    const m = value.slice(from, s).match(/^(\s*)([-*+]|(\d+)([.)]))(\s+)(\[[ xX]\]\s+)?(.*)$/);
    if (!m) return;
    if (ev.key === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      if (!m[7].trim()) return replace(ta, from, s, '');
      const marker = m[3] ? `${+m[3] + 1}${m[4]}` : m[2];
      replace(ta, s, s, `\n${m[1]}${marker}${m[5]}${m[6] ? '[ ] ' : ''}`);
    } else if (ev.key === 'Tab') {
      if (!ev.shiftKey) {
        ev.preventDefault();
        replace(ta, from, from, '    ', s + 4);
      } else if (m[1]) {
        ev.preventDefault();
        const cut = Math.min(4, m[1].length);
        replace(ta, from, from + cut, '', s - cut);
      }
    }
  }

  window.Markdown = { esc, render, toggleCheck, tools, onKey };
})();
