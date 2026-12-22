(function () {
  'use strict';

  const { esc } = Markdown;
  const cfg = { appName: 'Teamboard', ...window.APP_CONFIG };
  const backend = Backend.create(cfg);
  const app = document.getElementById('app');

  // ---------- Symbole -------------------------------------------------------

  const PATHS = {
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.8 9.5V19a1 1 0 0 0 1 1h10.4a1 1 0 0 0 1-1V9.5"/><path d="M10 20v-5h4v5"/>',
    team: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19c.5-3.2 2.9-5 6-5s5.5 1.8 6 5"/><path d="M15.5 5.6a3 3 0 0 1 0 5.8"/><path d="M17.5 14.4c2 .7 3.2 2.3 3.5 4.6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    chevron: '<path d="m9 6 6 6-6 6"/>',
    sidebar: '<rect x="3.5" y="5" width="17" height="14" rx="2.8"/><path d="M9.5 5v14"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.8"/><path d="M4 10h16M8 3.5v4M16 3.5v4"/>',
    trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12a1.2 1.2 0 0 0 1.2 1h7a1.2 1.2 0 0 0 1.2-1l.8-12M10 11v5M14 11v5"/>',
    pencil: '<path d="m5 19 .9-3.8L16 5.1a1.6 1.6 0 0 1 2.3 0l.6.6a1.6 1.6 0 0 1 0 2.3L8.8 18.1z"/><path d="m14.5 6.6 2.9 2.9"/>',
    more: '<g fill="currentColor" stroke="none"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></g>',
    download: '<path d="M12 4v11M7.5 11 12 15.5 16.5 11M5 19.5h14"/>',
    check: '<path d="m5.5 12.5 4.5 4.5L18.5 7.5"/>',
    x: '<path d="m6.5 6.5 11 11M17.5 6.5l-11 11"/>',
    copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="2.4"/><path d="M15.5 8.5V6.9a2.4 2.4 0 0 0-2.4-2.4H6.9a2.4 2.4 0 0 0-2.4 2.4v6.2a2.4 2.4 0 0 0 2.4 2.4h1.6"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.4"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    out: '<path d="M10 4.5H7A2.5 2.5 0 0 0 4.5 7v10A2.5 2.5 0 0 0 7 19.5h3M15 8l4 4-4 4M19 12H10"/>',
    reset: '<path d="M5 12a7 7 0 1 0 2.2-5.1M5 4.5v3.9h3.9"/>',
    person: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20c.6-3.8 3.3-6 7-6s6.4 2.2 7 6"/>',
    bullets: '<path d="M9.5 6.5h10M9.5 12h10M9.5 17.5h10"/><g fill="currentColor" stroke="none"><circle cx="5" cy="6.5" r="1.4"/><circle cx="5" cy="12" r="1.4"/><circle cx="5" cy="17.5" r="1.4"/></g>',
    numbers: '<path d="M10.5 6.5h9M10.5 12h9M10.5 17.5h9M4 5.2 5.5 4.5V9M3.8 14.8c.3-1.5 2.6-1.3 2.4.2-.1.9-1.5 1.7-2.4 3h2.6"/>',
    checks: '<rect x="3.5" y="4.5" width="5.5" height="5.5" rx="1.5"/><rect x="3.5" y="14" width="5.5" height="5.5" rx="1.5"/><path d="M12.5 7.2h7.5M12.5 16.8h7.5"/>',
    table: '<rect x="3.5" y="5" width="17" height="14" rx="2.4"/><path d="M3.5 10h17M3.5 14.5h17M10 5v14"/>',
    link: '<path d="M10 14a3.8 3.8 0 0 0 5.6.2l3-3a3.8 3.8 0 0 0-5.4-5.4L12 7M14 10a3.8 3.8 0 0 0-5.6-.2l-3 3a3.8 3.8 0 0 0 5.4 5.4L12 17"/>',
    // Ordnersymbole
    folder: '<path d="M3.5 7a2 2 0 0 1 2-2h3.6l2 2.2h7.4a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
    briefcase: '<rect x="3.5" y="8" width="17" height="11.5" rx="2.4"/><path d="M8.5 8V6a1.5 1.5 0 0 1 1.5-1.5h4A1.5 1.5 0 0 1 15.5 6v2M3.5 13h17"/>',
    megaphone: '<path d="M4 10v4h3.5l9 4.5v-13L7.5 10zM8 14.2l1.2 5h2.3l-1-4M19.5 10v4"/>',
    euro: '<path d="M17.5 6.5A7 7 0 1 0 17.5 17.5M4 10.5h9M4 13.8h8"/>',
    chart: '<path d="M5 19.5V13M10 19.5V9M15 19.5v-5M20 19.5V5"/>',
    box: '<path d="M12 3.5 20 8v8l-8 4.5L4 16V8zM4 8l8 4.5L20 8M12 12.5v8"/>',
    code: '<path d="m8.5 7.5-5 4.5 5 4.5M15.5 7.5l5 4.5-5 4.5M13.5 5l-3 14"/>',
    cart: '<path d="M3.5 5h2.3l2 10h9.7l2-7.5H6.4"/><circle cx="9" cy="18.7" r="1.3"/><circle cx="16.3" cy="18.7" r="1.3"/>',
    doc: '<path d="M7 3.5h6.5L18.5 8.500V19a1.500 1.500 0 0 1-1.500 1.500H7A1.500 1.500 0 0 1 5.500 19V5A1.500 1.500 0 0 1 7 3.500zM13.500 3.500V8.500h5M9 13h6M9 16.500h4"/>',
    star: '<path d="m12 4 2.500 5.100 5.600.800-4 4 .900 5.600-5-2.700-5 2.700.900-5.600-4-4 5.600-.800z"/>',
    heart: '<path d="M12 19.500S4 14.800 4 9.300A4.200 4.200 0 0 1 12 7.400a4.200 4.200 0 0 1 8 1.900c0 5.500-8 10.200-8 10.200z"/>',
    globe: '<circle cx="12" cy="12" r="8.200"/><path d="M3.800 12h16.400M12 3.800c3 2.500 3.500 13 0 16.400M12 3.800c-3 2.500-3.500 13 0 16.400"/>',
  };
  const icon = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${PATHS[n] || PATHS.folder}</svg>`;

  const FOLDER_ICONS = {
    folder: 'Ordner', briefcase: 'Koffer', megaphone: 'Megafon', euro: 'Euro', chart: 'Diagramm', box: 'Paket',
    code: 'Code', cart: 'Einkaufswagen', team: 'Team', doc: 'Dokument', star: 'Stern', heart: 'Herz', globe: 'Globus',
  };
  const COLORS = { green: 'Grün', teal: 'Türkis', blue: 'Blau', purple: 'Violett', pink: 'Pink', red: 'Rot', orange: 'Orange', gray: 'Grau' };
  const color = (c) => (Object.hasOwn(COLORS, c) ? c : 'green');

  const STATUS = { open: 'Offen', progress: 'In Bearbeitung', done: 'Erledigt' };
  const statusIcon = (s) => `<svg class="status s-${s}" viewBox="0 0 24 24" aria-hidden="true">${{
    open: '<circle class="ring" cx="12" cy="12" r="9"/>',
    progress: '<circle class="ring" cx="12" cy="12" r="9"/><path class="half" d="M12 6.500a5.500 5.500 0 0 1 0 11z"/>',
    done: '<circle class="disc" cx="12" cy="12" r="10"/><path class="tick" d="m7.800 12.400 3 3 5.500-6.300"/>',
  }[s]}</svg>`;

  // ---------- Zustand -------------------------------------------------------

  const store = {
    get(k, fallback) {
      try { return JSON.parse(localStorage.getItem(`teamboard-${k}`)) ?? fallback; } catch { return fallback; }
    },
    set(k, v) { localStorage.setItem(`teamboard-${k}`, JSON.stringify(v)); },
  };

  const S = {
    phase: 'loading',           // loading | login | denied | error | ready
    error: '',
    me: null,
    data: { profiles: [], invites: [], folders: [], todos: [], todo_assignees: [] },
    scope: store.get('scope', 'all'),
    filter: 'pending',          // pending | open | progress | done
    collapsed: new Set(store.get('collapsed', [])),
    drafts: {},                 // begonnene Beschreibungen je Todo: { text, base, preview }
    drawer: false,
    inviteEmail: '',
  };

  let idx;
  function reindex() {
    const { profiles, todos, todo_assignees, folders } = S.data;
    idx = {
      profile: new Map(profiles.map((p) => [p.id, p])),
      folder: new Map(folders.map((f) => [f.id, f])),
      todo: new Map(todos.map((t) => [t.id, t])),
      children: Map.groupBy ? Map.groupBy(todos.filter((t) => t.parent_id), (t) => t.parent_id) : new Map(),
      who: new Map(),
    };
    if (!Map.groupBy) {
      todos.filter((t) => t.parent_id).forEach((t) => {
        if (!idx.children.has(t.parent_id)) idx.children.set(t.parent_id, []);
        idx.children.get(t.parent_id).push(t);
      });
    }
    todo_assignees.forEach((a) => {
      if (!idx.who.has(a.todo_id)) idx.who.set(a.todo_id, []);
      const p = idx.profile.get(a.user_id);
      if (p) idx.who.get(a.todo_id).push(p);
    });
    S.me = idx.profile.get(backend.userId) || null;
  }

  const isAdmin = () => S.me?.role === 'admin';
  const who = (t) => idx.who.get(t.id) || [];
  const isMine = (t) => who(t).some((p) => p.id === S.me.id);
  const isLate = (t) => t.status !== 'done' && t.due_at && new Date(t.due_at) < new Date();
  const time = (iso) => (iso ? new Date(iso).getTime() : Infinity);

  const byDue = (a, b) =>
    (a.status === 'done') - (b.status === 'done')
    || (time(a.due_at) === time(b.due_at) ? 0 : time(a.due_at) - time(b.due_at))
    || time(a.created_at) - time(b.created_at);
  const kids = (id) => [...(idx.children.get(id) || [])].sort(byDue);
  const roots = (fid) => S.data.todos.filter((t) => t.folder_id === fid && !t.parent_id).sort(byDue);
  const descendants = (id) => kids(id).flatMap((t) => [t, ...descendants(t.id)]);
  const ancestors = (t) => {
    const out = [];
    for (let p = idx.todo.get(t.parent_id); p; p = idx.todo.get(p.parent_id)) out.unshift(p);
    return out;
  };
  const count = (list) => list.reduce((c, t) => { c[t.status]++; return c; }, { open: 0, progress: 0, done: 0 });

  // ---------- Formatierung --------------------------------------------------

  const dayDiff = (d) => {
    const a = new Date(d); a.setHours(0, 0, 0, 0);
    const b = new Date(); b.setHours(0, 0, 0, 0);
    return Math.round((a - b) / 864e5);
  };
  function fmtDue(iso) {
    const d = new Date(iso);
    const t = d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
    const day = { '-1': 'Gestern', 0: 'Heute', 1: 'Morgen' }[dayDiff(d)];
    if (day) return `${day}, ${t}`;
    const opts = { weekday: 'short', day: 'numeric', month: 'short' };
    if (d.getFullYear() !== new Date().getFullYear()) Object.assign(opts, { year: 'numeric', weekday: undefined });
    return `${d.toLocaleDateString('de-DE', opts)}, ${t}`;
  }
  const localInput = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  };
  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  function errText(e) {
    const m = e?.message || String(e);
    const map = [
      [/invalid login credentials/i, 'E-Mail oder Passwort ist falsch.'],
      [/email not confirmed/i, 'Bitte bestätige zuerst deine E-Mail-Adresse.'],
      [/already registered/i, 'Für diese E-Mail gibt es schon ein Konto. Melde dich einfach an.'],
      [/database error saving new user|gültige einladung/i, 'Die Einladung passt nicht zu dieser E-Mail oder ist abgelaufen.'],
      [/failed to fetch|networkerror|load failed/i, 'Keine Verbindung zum Server.'],
      [/row-level security|permission denied/i, 'Dafür fehlt dir die Berechtigung.'],
      [/password should|weak.?password/i, 'Das Passwort ist zu schwach. Wähle ein längeres.'],
      [/different from the old/i, 'Das neue Passwort muss sich vom alten unterscheiden.'],
      [/rate limit/i, 'Zu viele Versuche. Bitte warte kurz.'],
      [/could not find the table|does not exist/i, 'Die Tabellen fehlen. Bitte zuerst supabase.sql im SQL Editor ausführen.'],
    ];
    return map.find(([re]) => re.test(m))?.[1] || m;
  }

  // ---------- Bausteine -----------------------------------------------------

  const initials = (n) => n.trim().split(/\s+/).map((w) => [...w][0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('').toUpperCase();
  const avatarColor = (p) => ['blue', 'purple', 'teal', 'pink', 'orange', 'red'][Math.max(0, S.data.profiles.findIndex((x) => x.id === p.id)) % 6];
  const avatar = (p, cls = '') => `<span class="avatar c-${avatarColor(p)} ${cls}" title="${esc(p.name)}" role="img" aria-label="${esc(p.name)}">${esc(initials(p.name))}</span>`;

  function progress(list, label = true) {
    if (!list.length) return '';
    const c = count(list);
    const pct = (n) => (n / list.length) * 100;
    const text = `${c.done} von ${list.length} erledigt`;
    return `<div class="progress">
      <div class="bar" role="img" aria-label="${text}, ${c.progress} in Bearbeitung"><span class="b-done" style="width:${pct(c.done)}%"></span><span class="b-progress" style="width:${pct(c.progress)}%"></span></div>
      ${label ? `<span>${text}${c.progress ? ` · ${c.progress} in Bearbeitung` : ''}</span>` : ''}
    </div>`;
  }

  function todoRow(t, { crumbs = false } = {}) {
    const subs = descendants(t.id);
    const f = idx.folder.get(t.folder_id);
    const path = crumbs ? [f?.name, ...ancestors(t).map((a) => a.title)].filter(Boolean).join(' › ') : '';
    const meta = [
      path && `<span class="path">${esc(path)}</span>`,
      subs.length && `<span class="mini">${progress(subs, false)}${count(subs).done}/${subs.length}</span>`,
    ].filter(Boolean).join('');
    return `<li class="row ${t.status === 'done' ? 'is-done' : ''}">
      <button class="status-btn" data-a="status-menu" data-id="${t.id}" data-key="st-${t.id}" aria-haspopup="menu" aria-label="Status: ${STATUS[t.status]}. Ändern" title="${STATUS[t.status]}">${statusIcon(t.status)}</button>
      <a class="row-main" href="#/todo/${t.id}">
        <span class="row-text"><span class="row-title">${esc(t.title)}</span>${meta ? `<span class="row-meta">${meta}</span>` : ''}</span>
        ${t.status === 'progress' ? '<span class="tag t-progress">In Bearbeitung</span>' : ''}
        ${t.due_at ? `<time class="due ${isLate(t) ? 'late' : ''}" datetime="${esc(t.due_at)}">${fmtDue(t.due_at)}</time>` : ''}
        <span class="avatars">${who(t).map((p) => avatar(p)).join('')}</span>
      </a>
    </li>`;
  }
  const rows = (list, opts) => `<ul class="group">${list.map((t) => todoRow(t, opts)).join('')}</ul>`;
  const empty = (title, text, action = '') => `<div class="empty"><h2>${title}</h2><p>${text}</p>${action}</div>`;

  // ---------- Seiten --------------------------------------------------------

  function route() {
    const [page = '', id = ''] = location.hash.replace(/^#\/?/, '').split('/');
    return { page, id };
  }

  function homePage() {
    const scoped = S.data.todos.filter((t) => S.scope === 'all' || isMine(t));
    const c = count(scoped);
    const list = scoped.filter((t) => (S.filter === 'pending' ? t.status !== 'done' : t.status === S.filter)).sort(byDue);

    let body;
    if (!S.data.folders.length) {
      body = empty('Willkommen!', 'Lege als Erstes einen Ordner an, zum Beispiel für Marketing oder Finanzen.',
        '<button class="btn primary" data-a="new-folder">Ordner anlegen</button>');
    } else if (!list.length) {
      body = S.filter === 'pending' && S.scope === 'mine'
        ? empty('Nichts für dich offen', 'Trage dich bei einem Todo ein, dann erscheint es hier.')
        : S.filter === 'pending'
          ? empty('Alles erledigt', 'Im Moment steht nichts an.')
          : empty('Keine Todos', `Es gibt hier nichts mit dem Status „${STATUS[S.filter]}“.`);
    } else if (S.filter === 'done') {
      list.sort((a, b) => time(b.completed_at || b.updated_at) - time(a.completed_at || a.updated_at));
      body = `<section><h2 class="group-title">Zuletzt erledigt</h2>${rows(list, { crumbs: true })}</section>`;
    } else {
      const bucket = (t) => {
        if (!t.due_at) return 'Ohne Datum';
        if (isLate(t)) return 'Überfällig';
        const d = dayDiff(t.due_at);
        return d <= 0 ? 'Heute' : d === 1 ? 'Morgen' : d <= 7 ? 'Nächste 7 Tage' : 'Später';
      };
      body = ['Überfällig', 'Heute', 'Morgen', 'Nächste 7 Tage', 'Später', 'Ohne Datum'].map((name) => {
        const part = list.filter((t) => bucket(t) === name);
        return part.length ? `<section><h2 class="group-title ${name === 'Überfällig' ? 'late' : ''}">${name}</h2>${rows(part, { crumbs: true })}</section>` : '';
      }).join('');
    }

    const h = new Date().getHours();
    const hello = h < 5 ? 'Hallo' : h < 11 ? 'Guten Morgen' : h < 18 ? 'Hallo' : 'Guten Abend';
    const tile = (s) => `<button class="tile" data-a="filter" data-v="${s}" data-key="tile-${s}" aria-pressed="${S.filter === s}">
      ${statusIcon(s)}<strong>${c[s]}</strong><span>${STATUS[s]}</span></button>`;

    return `<header class="page-head">
        <div><h1>${hello}, ${esc(S.me.name.split(' ')[0])}</h1>
        <p class="sub">${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
        <div class="segmented" role="group" aria-label="Ansicht">
          <button data-a="scope" data-v="all" data-key="sc-all" aria-pressed="${S.scope === 'all'}">Alle</button>
          <button data-a="scope" data-v="mine" data-key="sc-mine" aria-pressed="${S.scope === 'mine'}">Meine</button>
        </div>
      </header>
      <div class="tiles">${tile('open')}${tile('progress')}${tile('done')}</div>
      ${body}`;
  }

  function folderPage(f) {
    const list = roots(f.id);
    const everything = S.data.todos.filter((t) => t.folder_id === f.id);
    const pending = list.filter((t) => t.status !== 'done');
    const done = list.filter((t) => t.status === 'done');
    return `<header class="page-head">
        <div class="with-badge"><span class="badge large c-${color(f.color)}">${icon(f.icon)}</span>
        <div><h1>${esc(f.name)}</h1>${progress(everything) || '<p class="sub">Noch keine Todos</p>'}</div></div>
        <div class="actions">
          <button class="btn icon-only" data-a="folder-menu" data-id="${f.id}" aria-haspopup="menu" aria-label="Ordner-Aktionen">${icon('more')}</button>
          <button class="btn primary" data-a="new-todo" data-folder="${f.id}">${icon('plus')}Todo</button>
        </div>
      </header>
      ${list.length ? '' : empty('Dieser Ordner ist leer', 'Lege das erste Todo an und trag dich gleich ein.')}
      ${pending.length ? `<section><h2 class="group-title">Anstehend</h2>${rows(pending)}</section>` : ''}
      ${done.length ? `<section><h2 class="group-title">Erledigt</h2>${rows(done)}</section>` : ''}`;
  }

  function descriptionCard(t) {
    const d = S.drafts[t.id];
    if (!d) {
      return `<section class="card">
        <div class="card-head"><h2>Beschreibung</h2>${t.body.trim() ? `<button class="btn plain" data-a="edit" data-id="${t.id}">Bearbeiten</button>` : ''}</div>
        ${t.body.trim()
          ? `<div class="md" data-md="${t.id}">${Markdown.render(t.body)}</div>`
          : `<button class="placeholder" data-a="edit" data-id="${t.id}">Text, Listen oder Tabellen hinzufügen …</button>`}
      </section>`;
    }
    const tool = (name, label, content) => `<button type="button" class="tool" data-a="tool" data-v="${name}" title="${label}" aria-label="${label}">${content}</button>`;
    return `<section class="card editor">
      <div class="card-head"><h2>Beschreibung</h2>
        <div class="segmented small" role="group" aria-label="Editor-Ansicht">
          <button data-a="tab" data-v="write" data-key="tab-w" aria-pressed="${!d.preview}">Schreiben</button>
          <button data-a="tab" data-v="preview" data-key="tab-p" aria-pressed="${!!d.preview}">Vorschau</button>
        </div>
      </div>
      ${d.preview ? `<div class="md preview">${d.text.trim() ? Markdown.render(d.text) : '<p class="muted">Noch kein Text.</p>'}</div>` : `
      <div class="toolbar" role="group" aria-label="Formatierung">
        ${tool('heading', 'Überschrift', '<b>H</b>')}${tool('bold', 'Fett', '<b>F</b>')}${tool('italic', 'Kursiv', '<i>K</i>')}
        <span class="gap"></span>${tool('bullets', 'Stichpunkte', icon('bullets'))}${tool('numbers', 'Nummerierte Liste', icon('numbers'))}${tool('checks', 'Checkliste', icon('checks'))}
        <span class="gap"></span>${tool('table', 'Tabelle', icon('table'))}${tool('link', 'Link', icon('link'))}
      </div>
      <textarea id="body" data-id="${t.id}" data-hold data-key="body" rows="14" aria-label="Beschreibung in Markdown" placeholder="Schreib einfach los. Markdown wird unterstützt.">${esc(d.text)}</textarea>`}
      <div class="card-foot">
        <button class="btn" data-a="cancel-edit" data-id="${t.id}">Abbrechen</button>
        <button class="btn primary" data-a="save-edit" data-id="${t.id}">Sichern</button>
      </div>
    </section>`;
  }

  function todoPage(t) {
    const f = idx.folder.get(t.folder_id);
    const subs = kids(t.id);
    const all = descendants(t.id);
    const people = who(t);
    const crumbs = [`<a href="#/ordner/${f.id}">${esc(f.name)}</a>`, ...ancestors(t).map((a) => `<a href="#/todo/${a.id}">${esc(a.title)}</a>`)];
    const allDone = all.length && all.every((x) => x.status === 'done') && t.status !== 'done';

    return `<nav class="crumbs" aria-label="Pfad">${crumbs.join(icon('chevron'))}</nav>
      <header class="todo-head">
        <h1><textarea class="title" data-field="title" data-id="${t.id}" data-hold data-key="title" rows="1" maxlength="300" aria-label="Titel">${esc(t.title)}</textarea></h1>
        <button class="btn icon-only" data-a="todo-menu" data-id="${t.id}" aria-haspopup="menu" aria-label="Todo-Aktionen">${icon('more')}</button>
      </header>

      <section class="card props">
        <div class="prop"><span class="label">Status</span>
          <div class="segmented" role="group" aria-label="Status">${Object.entries(STATUS).map(([k, v]) =>
            `<button data-a="set-status" data-id="${t.id}" data-v="${k}" data-key="set-${k}" aria-pressed="${t.status === k}">${v}</button>`).join('')}</div>
        </div>
        <div class="prop"><label class="label" for="due">Fällig</label>
          <div class="prop-value">
            ${isLate(t) ? '<span class="tag t-late">Überfällig</span>' : ''}
            <input id="due" type="datetime-local" max="9999-12-31T23:59" data-field="due_at" data-id="${t.id}" data-hold data-key="due" value="${localInput(t.due_at)}">
            ${t.due_at ? `<button class="btn icon-only plain" data-a="clear-due" data-id="${t.id}" aria-label="Datum entfernen" title="Datum entfernen">${icon('x')}</button>` : ''}
          </div>
        </div>
        ${t.parent_id ? '' : `<div class="prop"><label class="label" for="folder">Ordner</label>
          <select id="folder" data-field="folder_id" data-id="${t.id}" data-key="folder">${S.data.folders.map((x) =>
            `<option value="${x.id}" ${x.id === f.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>`}
        <div class="prop"><span class="label">Eingetragen</span>
          <div class="prop-value people">
            ${people.map((p) => `<span class="person">${avatar(p)}${esc(p.name)}</span>`).join('') || '<span class="muted">Noch niemand</span>'}
            ${isAdmin() ? `<button class="btn icon-only" data-a="people-menu" data-id="${t.id}" data-key="people" aria-haspopup="menu" aria-label="Andere eintragen" title="Andere eintragen">${icon('plus')}</button>` : ''}
            <button class="btn ${isMine(t) ? '' : 'tinted'}" data-a="join" data-id="${t.id}" data-key="join">${isMine(t) ? 'Austragen' : 'Mich eintragen'}</button>
          </div>
        </div>
      </section>

      ${descriptionCard(t)}

      <section class="card">
        <div class="card-head"><h2>Unter-Todos</h2></div>
        ${progress(all)}
        ${allDone ? `<div class="hint"><span>Alle Unter-Todos sind erledigt.</span><button class="btn tinted" data-a="set-status" data-id="${t.id}" data-v="done">Als erledigt markieren</button></div>` : ''}
        ${subs.length ? `<ul class="group flat">${subs.map((s) => todoRow(s)).join('')}</ul>` : ''}
        <form class="quick-add" data-form="sub" data-id="${t.id}">
          ${icon('plus')}<input name="title" data-key="sub" maxlength="300" autocomplete="off" placeholder="Unter-Todo hinzufügen" aria-label="Titel des neuen Unter-Todos">
          <button class="btn plain">Hinzufügen</button>
        </form>
      </section>
      <p class="footnote">Angelegt ${t.created_by && idx.profile.get(t.created_by) ? `von ${esc(idx.profile.get(t.created_by).name)} ` : ''}am ${new Date(t.created_at).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' })}</p>`;
  }

  function adminPage() {
    const roleName = { admin: 'Admin', member: 'Mitglied' };
    return `<header class="page-head">
        <div><h1>Team</h1><p class="sub">Wer mitarbeiten darf und wer verwaltet.</p></div>
        <button class="btn primary" data-a="new-user">${icon('plus')}Nutzer</button>
      </header>
      <section><h2 class="group-title">Mitglieder</h2>
        <ul class="group">${S.data.profiles.map((p) => `<li class="row member ${p.active ? '' : 'is-off'}">
          ${avatar(p, 'big')}
          <span class="row-text"><span class="row-title">${esc(p.name)}${p.id === S.me.id ? ' <span class="muted">(du)</span>' : ''}</span><span class="row-meta">${esc(p.email)}</span></span>
          <span class="tag ${p.active && p.role === 'admin' ? 't-done' : ''}">${p.active ? roleName[p.role] : 'Gesperrt'}</span>
          ${p.id === S.me.id ? '' : `<button class="btn icon-only plain" data-a="user-menu" data-id="${p.id}" data-key="u-${p.id}" aria-haspopup="menu" aria-label="Aktionen für ${esc(p.name)}">${icon('more')}</button>`}
        </li>`).join('')}</ul>
      </section>
      ${S.data.invites.length ? `<section><h2 class="group-title">Offene Einladungen</h2>
        <ul class="group">${S.data.invites.map((i) => {
          const expired = new Date(i.expires_at) < new Date();
          return `<li class="row member">
            <span class="row-text"><span class="row-title">${esc(i.name)}</span><span class="row-meta">${esc(i.email)}</span></span>
            <span class="tag ${expired ? 't-late' : ''}">${expired ? 'Abgelaufen' : `gültig bis ${new Date(i.expires_at).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' })}`}</span>
            ${expired ? '' : `<button class="btn icon-only plain" data-a="show-invite" data-id="${i.id}" aria-label="Einladungslink für ${esc(i.name)} anzeigen" title="Einladungslink">${icon('link')}</button>`}
            <button class="btn icon-only plain" data-a="del-invite" data-id="${i.id}" aria-label="Einladung für ${esc(i.name)} löschen" title="Löschen">${icon('trash')}</button>
          </li>`;
        }).join('')}</ul></section>` : ''}`;
  }

  // ---------- Seitenleiste --------------------------------------------------

  function treeNode(key, depth, { href, label, lead, trail = '', add = '', children, current, cls = '' }) {
    const open = !S.collapsed.has(key);
    return `<li>
      <div class="node ${current ? 'current' : ''} ${cls}" style="--d:${depth}">
        ${children.length ? `<button class="twist ${open ? 'open' : ''}" data-a="twist" data-v="${key}" data-key="tw-${key}" aria-expanded="${open}" aria-label="${esc(label)} ${open ? 'einklappen' : 'ausklappen'}">${icon('chevron')}</button>` : '<span class="twist"></span>'}
        <a href="${href}" ${current ? 'aria-current="page"' : ''} title="${esc(label)}">${lead}<span class="node-label">${esc(label)}</span>${trail}</a>${add}
      </div>
      ${children.length && open ? `<ul>${children.join('')}</ul>` : ''}
    </li>`;
  }

  function todoNode(t, depth, r) {
    const subs = descendants(t.id);
    return treeNode(t.id, depth, {
      href: `#/todo/${t.id}`,
      label: t.title,
      lead: statusIcon(t.status),
      trail: subs.length ? `<span class="count">${count(subs).done}/${subs.length}</span>` : '',
      children: kids(t.id).map((k) => todoNode(k, depth + 1, r)),
      current: r.page === 'todo' && r.id === t.id,
      cls: t.status === 'done' ? 'is-done' : '',
    });
  }

  function sidebar(r) {
    const pending = S.data.todos.filter((t) => t.status !== 'done');
    const item = (href, ic, label, current, trail = '') =>
      `<a class="side-item ${current ? 'current' : ''}" href="${href}" ${current ? 'aria-current="page"' : ''}>${icon(ic)}<span>${label}</span>${trail}</a>`;
    return `<div class="side-top"><span class="app-mark">${icon('check')}</span><strong>${esc(cfg.appName)}</strong></div>
      <nav class="side-scroll" aria-label="Navigation">
        ${item('#/', 'home', 'Übersicht', !r.page, `<span class="count">${pending.length || ''}</span>`)}
        ${isAdmin() ? item('#/admin', 'team', 'Team', r.page === 'admin') : ''}
        <div class="side-head"><h2>Ordner</h2><button class="btn icon-only plain" data-a="new-folder" aria-label="Neuer Ordner" title="Neuer Ordner">${icon('plus')}</button></div>
        <ul class="tree">${S.data.folders.map((f) => {
          const n = pending.filter((t) => t.folder_id === f.id).length;
          return treeNode(f.id, 0, {
            href: `#/ordner/${f.id}`,
            label: f.name,
            lead: `<span class="badge c-${color(f.color)}">${icon(f.icon)}</span>`,
            trail: n ? `<span class="count">${n}</span>` : '',
            add: `<button class="node-add" data-a="new-todo" data-folder="${f.id}" aria-label="Neues Todo in ${esc(f.name)}" title="Neues Todo">${icon('plus')}</button>`,
            children: roots(f.id).map((t) => todoNode(t, 1, r)),
            current: r.page === 'ordner' && r.id === f.id,
            cls: 'folder',
          });
        }).join('')}</ul>
        ${S.data.folders.length ? '' : '<p class="side-empty">Noch keine Ordner</p>'}
      </nav>
      <div class="side-foot">
        ${backend.mode === 'demo' ? '<p class="demo">Demo: Daten bleiben in diesem Browser</p>' : ''}
        <button class="account" data-a="account-menu" data-key="account" aria-haspopup="menu">${avatar(S.me)}<span>${esc(S.me.name)}</span>${icon('more')}</button>
      </div>`;
  }

  // ---------- Rendern -------------------------------------------------------

  let lastRoute = null;
  let pointerDown = false;
  let queued = false;       // Rendern, sobald der laufende Klick abgeschlossen ist
  let held = false;         // Rendern, sobald das fokussierte Feld verlassen wird

  // Ein Neuaufbau zwischen Drücken und Loslassen würde den Klick verschlucken.
  addEventListener('pointerdown', () => { pointerDown = true; }, true);
  const release = () => setTimeout(() => {
    pointerDown = false;
    if (queued) render();
  });
  addEventListener('pointerup', release, true);
  addEventListener('pointercancel', release, true);

  function render({ force = false } = {}) {
    if (pointerDown && !force) { queued = true; return; }
    queued = false;

    if (S.phase !== 'ready') {
      app.className = '';
      app.innerHTML = gate();
      lastRoute = null;
      return;
    }
    if (!document.getElementById('main')) {
      app.className = 'shell';
      app.innerHTML = `<div class="topbar"><button class="btn icon-only plain" data-a="drawer" aria-label="Navigation öffnen">${icon('sidebar')}</button><strong>${esc(cfg.appName)}</strong></div>
        <aside id="side" class="side"></aside><div class="scrim" data-a="close-drawer"></div><main id="main" tabindex="-1"></main>`;
    }

    const r = route();
    const main = document.getElementById('main');
    const side = document.getElementById('side');
    const here = `${r.page}/${r.id}`;
    const moved = here !== lastRoute;

    const active = document.activeElement;
    const key = active?.dataset?.key;
    const typed = active?.tagName === 'INPUT' ? active.value : null;

    const scrollEl = side.querySelector('.side-scroll');
    const top = scrollEl?.scrollTop || 0;
    side.innerHTML = sidebar(r);
    side.querySelector('.side-scroll').scrollTop = top;
    app.classList.toggle('drawer-open', S.drawer);

    // Wer gerade tippt, wird nicht durch fremde Änderungen unterbrochen.
    if (!moved && !force && active?.matches?.('[data-hold]') && main.contains(active)) {
      held = true;
    } else {
      held = false;
      const [html, title] = page(r);
      main.innerHTML = `<div class="page">${html}</div>`;
      document.title = title ? `${title} – ${cfg.appName}` : cfg.appName;
      main.querySelectorAll('textarea.title').forEach(autosize);
      if (moved) {
        main.scrollTop = 0;
        side.querySelector('.node.current')?.scrollIntoView({ block: 'nearest' });
      }
    }
    lastRoute = here;

    if (key && !moved && !document.activeElement?.dataset?.key) {
      const el = app.querySelector(`[data-key="${CSS.escape(key)}"]`);
      if (el) {
        if (typed !== null && el.tagName === 'INPUT') el.value = typed;
        el.focus({ preventScroll: true });
      }
    }
  }

  function page(r) {
    const missing = empty('Nicht gefunden', 'Der Eintrag wurde gelöscht oder verschoben.', '<a class="btn" href="#/">Zur Übersicht</a>');
    if (r.page === 'ordner') {
      const f = idx.folder.get(r.id);
      return f ? [folderPage(f), f.name] : [missing, ''];
    }
    if (r.page === 'todo') {
      const t = idx.todo.get(r.id);
      return t && idx.folder.has(t.folder_id) ? [todoPage(t), t.title] : [missing, ''];
    }
    if (r.page === 'admin' && isAdmin()) return [adminPage(), 'Team'];
    return [homePage(), ''];
  }

  function autosize(ta) {
    ta.style.height = 'auto';
    ta.style.height = `${ta.scrollHeight}px`;
  }

  // Anmeldung, Registrierung und Fehlerzustände
  function gate() {
    const box = (inner) => `<div class="gate"><div class="gate-card"><span class="app-mark big">${icon('check')}</span>${inner}</div></div>`;
    if (S.phase === 'loading') return '<div class="gate"><div class="spinner" role="status" aria-label="Lädt"></div></div>';
    if (S.phase === 'error') {
      return box(`<h1>Das hat nicht geklappt</h1><p>${esc(S.error)}</p><button class="btn primary wide" data-a="reload">Erneut versuchen</button>
        ${backend.userId ? '<button class="btn plain wide" data-a="sign-out">Abmelden</button>' : ''}`);
    }
    if (S.phase === 'denied') {
      return box('<h1>Kein Zugang</h1><p>Dein Zugang wurde noch nicht eingerichtet oder ist gesperrt. Wende dich an euren Admin.</p><button class="btn primary wide" data-a="sign-out">Abmelden</button>');
    }
    const { page: p, id } = route();
    const error = '<p class="form-error" role="alert"></p>';
    if (p === 'einladung') {
      return box(`<h1>Konto anlegen</h1><p>Nutze die E-Mail-Adresse, für die du eingeladen wurdest.</p>
        <form data-form="signup">
          <label>E-Mail<input name="email" type="email" autocomplete="username" required></label>
          <label>Einladungscode<input name="code" autocomplete="off" spellcheck="false" required value="${esc(id)}"></label>
          <label>Passwort<input name="password" type="password" autocomplete="new-password" minlength="10" required aria-describedby="pw-hint"></label>
          <small id="pw-hint">Mindestens 10 Zeichen</small>
          ${error}<button class="btn primary wide">Konto anlegen</button>
        </form><a class="btn plain wide" href="#/">Ich habe schon ein Konto</a>`);
    }
    return box(`<h1>${esc(cfg.appName)}</h1><p>Melde dich an, um eure Aufgaben zu sehen.</p>
      <form data-form="signin">
        <label>E-Mail<input name="email" type="email" autocomplete="username" required></label>
        <label>Passwort<input name="password" type="password" autocomplete="current-password" required></label>
        ${error}<button class="btn primary wide">Anmelden</button>
      </form><a class="btn plain wide" href="#/einladung">Ich habe eine Einladung</a>`);
  }

  // ---------- Daten laden und ändern ----------------------------------------

  let inflight = 0;
  let stale = false;
  let loadNo = 0;

  async function refresh() {
    if (!backend.userId) { S.phase = 'login'; return render({ force: true }); }
    if (inflight) { stale = true; return; }
    const no = ++loadNo;
    try {
      const data = await backend.load();
      if (no !== loadNo) return;                       // eine neuere Anfrage läuft
      if (inflight) { stale = true; return; }          // eigene Änderung kam dazwischen
      S.data = data;
      reindex();
      S.phase = S.me?.active ? 'ready' : 'denied';
      render();
    } catch (e) {
      if (no !== loadNo) return;
      if (S.phase === 'ready') return toast(errText(e), true);
      S.phase = 'error';
      S.error = errText(e);
      render({ force: true });
    }
  }

  let timer;
  const refreshSoon = () => { clearTimeout(timer); timer = setTimeout(refresh, 250); };

  // Änderung sofort anzeigen, dann speichern. Bei Fehlern gilt der Serverstand.
  async function mutate(apply, save, opts) {
    apply();
    reindex();
    render(opts);
    inflight++;
    let ok = true;
    try {
      await save();
    } catch (e) {
      ok = false;
      toast(errText(e), true);
    }
    inflight--;
    if (!inflight && (stale || !ok)) { stale = false; await refresh(); }
    return ok;
  }

  function patchTodo(id, patch, opts) {
    return mutate(() => {
      const t = idx.todo.get(id);
      if (!t) return;
      Object.assign(t, patch, { updated_at: new Date().toISOString() });
      if (patch.status) t.completed_at = patch.status === 'done' ? t.updated_at : null;
      if (patch.folder_id) descendants(id).forEach((c) => { c.folder_id = patch.folder_id; });
    }, () => backend.update('todos', id, patch), opts);
  }

  function addTodo({ folder_id, parent_id = null, title, due_at = null, join = false }, opts) {
    const id = Backend.uid();
    const now = new Date().toISOString();
    const row = { id, folder_id, parent_id, title, body: '', due_at, status: 'open' };
    if (parent_id) S.collapsed.delete(parent_id);
    S.collapsed.delete(folder_id);
    const saved = mutate(() => {
      S.data.todos.push({ ...row, created_by: S.me.id, created_at: now, updated_at: now, completed_at: null });
      if (join) S.data.todo_assignees.push({ todo_id: id, user_id: S.me.id });
    }, async () => {
      // Der Demo-Modus kennt keine Datenbank-Vorgaben und braucht die vollständige Zeile.
      await backend.insert('todos', backend.mode === 'demo'
        ? { ...row, created_by: S.me.id, created_at: now, updated_at: now, completed_at: null } : row);
      if (join) await backend.assign(id, S.me.id);
    }, opts);
    return { id, saved };
  }

  function toggleAssign(todoId, userId) {
    const has = S.data.todo_assignees.some((a) => a.todo_id === todoId && a.user_id === userId);
    return mutate(() => {
      S.data.todo_assignees = has
        ? S.data.todo_assignees.filter((a) => !(a.todo_id === todoId && a.user_id === userId))
        : [...S.data.todo_assignees, { todo_id: todoId, user_id: userId }];
    }, () => backend[has ? 'unassign' : 'assign'](todoId, userId));
  }

  async function saveBody(id) {
    const d = S.drafts[id];
    if (!d) return;
    try {
      const current = await backend.currentBody(id);
      if (current === undefined) return toast('Das Todo wurde inzwischen gelöscht. Kopiere deinen Text, bevor du die Seite verlässt.', true);
      if (current !== d.base && current !== d.text
          && !(await ask('Beschreibung überschreiben?', 'Jemand hat diese Beschreibung geändert, während du geschrieben hast. Deine Fassung würde die andere ersetzen.', 'Überschreiben', true))) return;
    } catch (e) {
      return toast(errText(e), true);
    }
    const text = d.text;
    delete S.drafts[id];
    if (!(await patchTodo(id, { body: text }, { force: true }))) {
      S.drafts[id] = d;                                // nichts Geschriebenes verlieren
      render({ force: true });
    }
  }

  function exportMd(t) {
    const f = idx.folder.get(t.folder_id);
    const sub = (id, pad = '') => kids(id).map((k) => `${pad}- [${k.status === 'done' ? 'x' : ' '}] ${k.title}\n${sub(k.id, `${pad}    `)}`).join('');
    const subs = sub(t.id);
    const text = `---
titel: ${JSON.stringify(t.title)}
status: ${STATUS[t.status]}
faellig: ${t.due_at ? localInput(t.due_at).replace('T', ' ') : ''}
ordner: ${JSON.stringify(f.name)}
eingetragen: ${JSON.stringify(who(t).map((p) => p.name))}
---

# ${t.title}

${t.body.trim()}
${subs ? `\n## Unter-Todos\n\n${subs}` : ''}`;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/markdown' }));
    a.download = `${t.title.replace(/[^\p{L}\p{N} _-]+/gu, '').trim().slice(0, 80) || 'todo'}.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------- Meldungen, Menüs und Dialoge ----------------------------------

  function toast(text, isError = false) {
    const el = document.createElement('div');
    el.className = `toast ${isError ? 'error' : ''}`;
    el.textContent = text;
    document.getElementById('toasts').append(el);
    setTimeout(() => el.remove(), isError ? 6000 : 2800);
  }

  let closeMenu = () => {};
  function openMenu(anchor, items) {
    closeMenu();
    const menu = document.createElement('div');
    menu.className = 'menu';
    menu.setAttribute('role', 'menu');
    items.filter(Boolean).forEach((it) => {
      if (it === '-') { menu.append(document.createElement('hr')); return; }
      const b = document.createElement('button');
      const checkable = 'checked' in it;
      b.setAttribute('role', checkable ? 'menuitemradio' : 'menuitem');
      if (checkable) b.setAttribute('aria-checked', it.checked);
      if (it.danger) b.className = 'danger';
      b.innerHTML = `${it.lead || (it.icon ? icon(it.icon) : '')}<span>${esc(it.label)}</span>${it.checked ? icon('check') : ''}`;
      b.onclick = () => { closeMenu(true); it.run(); };
      menu.append(b);
    });
    document.body.append(menu);
    const a = anchor.getBoundingClientRect();
    const m = menu.getBoundingClientRect();
    const below = a.bottom + 6 + m.height < innerHeight;
    menu.style.top = `${Math.max(8, below ? a.bottom + 6 : a.top - m.height - 6)}px`;
    menu.style.left = `${Math.min(Math.max(8, a.left + m.width < innerWidth - 8 ? a.left : a.right - m.width), innerWidth - m.width - 8)}px`;

    const buttons = [...menu.querySelectorAll('button')];
    buttons[0]?.focus();
    const outside = (e) => { if (!menu.contains(e.target)) closeMenu(); };
    const key = (e) => {
      const i = buttons.indexOf(document.activeElement);
      const go = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: buttons.length - 1 }[e.key];
      if (go !== undefined) { e.preventDefault(); buttons[(go + buttons.length) % buttons.length].focus(); }
      if (e.key === 'Escape' || e.key === 'Tab') { e.preventDefault(); closeMenu(true); }
    };
    addEventListener('pointerdown', outside, true);
    menu.addEventListener('keydown', key);
    addEventListener('resize', closeMenu);
    closeMenu = (refocus) => {
      removeEventListener('pointerdown', outside, true);
      removeEventListener('resize', closeMenu);
      menu.remove();
      closeMenu = () => {};
      if (refocus === true) {
        const k = anchor.dataset.key;
        (anchor.isConnected ? anchor : k && app.querySelector(`[data-key="${CSS.escape(k)}"]`))?.focus?.();
      }
    };
  }

  // Dialog mit Formular. onSubmit darf einen Fehler werfen, dann bleibt er offen.
  function sheet({ title, body, submit = 'Sichern', cancel = 'Abbrechen', danger = false, onSubmit, onClose }) {
    const dlg = document.createElement('dialog');
    dlg.className = 'sheet';
    dlg.setAttribute('aria-labelledby', 'sheet-title');
    dlg.innerHTML = `<form><h2 id="sheet-title">${esc(title)}</h2>${body}
      <p class="form-error" role="alert"></p>
      <div class="sheet-foot">${cancel ? `<button type="button" class="btn" data-close>${cancel}</button>` : ''}
      <button class="btn ${danger ? 'destructive' : 'primary'}">${submit}</button></div></form>`;
    dlg.querySelector('[data-close]')?.addEventListener('click', () => dlg.close());
    dlg.addEventListener('close', () => { dlg.remove(); onClose?.(); });
    dlg.querySelector('form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = dlg.querySelector('.sheet-foot .btn:last-child');
      const err = dlg.querySelector('.form-error');
      err.textContent = '';
      btn.disabled = true;
      try {
        await onSubmit?.(Object.fromEntries(new FormData(e.target)));
        dlg.close();
      } catch (ex) {
        err.textContent = errText(ex);
        btn.disabled = false;
      }
    });
    document.body.append(dlg);
    dlg.showModal();
    return dlg;
  }

  const ask = (title, text, submit, danger) => new Promise((resolve) => {
    let answer = false;
    sheet({ title, body: `<p>${esc(text)}</p>`, submit, danger, onSubmit: () => { answer = true; }, onClose: () => resolve(answer) });
  });

  function folderSheet(f) {
    const cur = f || { name: '', icon: 'folder', color: 'green' };
    sheet({
      title: f ? 'Ordner bearbeiten' : 'Neuer Ordner',
      submit: f ? 'Sichern' : 'Anlegen',
      body: `<label>Name<input name="name" maxlength="80" required autofocus autocomplete="off" value="${esc(cur.name)}"></label>
        <fieldset><legend>Farbe</legend><div class="choices">${Object.entries(COLORS).map(([k, v]) =>
          `<label class="choice"><input type="radio" name="color" value="${k}" ${color(cur.color) === k ? 'checked' : ''} aria-label="${v}"><span class="swatch c-${k}" title="${v}"></span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Symbol</legend><div class="choices">${Object.entries(FOLDER_ICONS).map(([k, v]) =>
          `<label class="choice"><input type="radio" name="icon" value="${k}" ${cur.icon === k ? 'checked' : ''} aria-label="${v}"><span class="glyph" title="${v}">${icon(k)}</span></label>`).join('')}</div></fieldset>`,
      onSubmit(v) {
        const patch = { name: v.name.trim(), icon: v.icon || 'folder', color: v.color || 'green' };
        if (!patch.name) throw new Error('Bitte gib einen Namen ein.');
        if (f) {
          mutate(() => Object.assign(idx.folder.get(f.id) || {}, patch), () => backend.update('folders', f.id, patch));
        } else {
          const row = { id: Backend.uid(), ...patch, created_at: new Date().toISOString() };
          mutate(() => S.data.folders.push(row), () => backend.insert('folders', { ...row }))
            .then((ok) => { if (ok) location.hash = `#/ordner/${row.id}`; });
        }
      },
    });
  }

  function todoSheet(folderId) {
    sheet({
      title: 'Neues Todo',
      submit: 'Anlegen',
      body: `<label>Titel<input name="title" maxlength="300" required autofocus autocomplete="off"></label>
        <label>Ordner<select name="folder_id">${S.data.folders.map((f) => `<option value="${f.id}" ${f.id === folderId ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>
        <label>Fällig <span class="muted">(optional)</span><input name="due" type="datetime-local" max="9999-12-31T23:59"></label>
        <label class="switch"><span>Mich eintragen</span><input type="checkbox" name="join" role="switch"></label>`,
      onSubmit(v) {
        const title = v.title.trim();
        if (!title) throw new Error('Bitte gib einen Titel ein.');
        const { id, saved } = addTodo({ folder_id: v.folder_id, title, due_at: v.due ? new Date(v.due).toISOString() : null, join: !!v.join });
        saved.then((ok) => { if (ok) location.hash = `#/todo/${id}`; });
      },
    });
  }

  const inviteLink = (code) => `${location.href.split('#')[0]}#/einladung/${code}`;

  function inviteSheet(inv) {
    sheet({
      title: `Einladung für ${inv.name}`,
      submit: 'Link kopieren',
      cancel: 'Fertig',
      body: `<p>Schick diesen Link an ${esc(inv.name)}. Damit legt die Person ihr Passwort selbst fest. Der Link gilt nur für <b>${esc(inv.email)}</b> und nur einmal.</p>
        <input class="mono" readonly aria-label="Einladungslink" value="${esc(inviteLink(inv.code))}" onfocus="this.select()">`,
      async onSubmit() {
        try {
          await navigator.clipboard.writeText(inviteLink(inv.code));
        } catch {
          throw new Error('Kopieren ist hier nicht möglich. Bitte markiere den Link und kopiere ihn selbst.');
        }
        toast('Link kopiert');
      },
    });
  }

  function userSheet() {
    sheet({
      title: 'Nutzer hinzufügen',
      submit: backend.mode === 'demo' ? 'Hinzufügen' : 'Einladung erstellen',
      body: `<label>Name<input name="name" maxlength="80" required autofocus autocomplete="off"></label>
        <label>E-Mail<input name="email" type="email" required autocomplete="off"></label>
        <label>Rolle<select name="role"><option value="member">Mitglied</option><option value="admin">Admin</option></select></label>
        <small>${backend.mode === 'demo' ? 'Im Demo-Modus ist die Person sofort dabei. Mit Supabase bekommst du einen Einladungslink.' : 'Admins können Nutzer verwalten und andere bei Todos eintragen.'}</small>`,
      async onSubmit(v) {
        const row = { name: v.name.trim(), email: v.email.trim().toLowerCase(), role: v.role };
        if (!row.name) throw new Error('Bitte gib einen Namen ein.');
        if (S.data.profiles.some((p) => p.email === row.email)) throw new Error('Diese E-Mail ist bereits im Team.');
        const inv = await backend.invite(row);
        await refresh();
        if (inv) inviteSheet(inv);
        else toast(`${row.name} ist jetzt im Team`);
      },
    });
  }

  function nameSheet() {
    sheet({
      title: 'Name ändern',
      body: `<label>Name<input name="name" maxlength="80" required autofocus autocomplete="name" value="${esc(S.me.name)}"></label>`,
      onSubmit(v) {
        const name = v.name.trim();
        if (!name) throw new Error('Bitte gib einen Namen ein.');
        mutate(() => { S.me.name = name; }, () => backend.update('profiles', S.me.id, { name }));
      },
    });
  }

  function passwordSheet() {
    sheet({
      title: 'Passwort ändern',
      body: `<label>Neues Passwort<input name="password" type="password" minlength="10" required autofocus autocomplete="new-password"></label>
        <label>Wiederholen<input name="again" type="password" required autocomplete="new-password"></label><small>Mindestens 10 Zeichen</small>`,
      async onSubmit(v) {
        if (v.password !== v.again) throw new Error('Die Passwörter stimmen nicht überein.');
        await backend.changePassword(v.password);
        toast('Passwort geändert');
      },
    });
  }

  // ---------- Aktionen ------------------------------------------------------

  const statusItems = (t) => Object.entries(STATUS).map(([k, v]) => ({
    label: v, lead: statusIcon(k), checked: t.status === k, run: () => patchTodo(t.id, { status: k }),
  }));

  async function deleteTodo(t) {
    const n = descendants(t.id).length;
    if (!(await ask('Todo löschen?', `„${t.title}“${n ? ` und ${plural(n, 'Unter-Todo', 'Unter-Todos')}` : ''} wird endgültig gelöscht.`, 'Löschen', true))) return;
    const gone = new Set([t.id, ...descendants(t.id).map((x) => x.id)]);
    location.hash = t.parent_id ? `#/todo/${t.parent_id}` : `#/ordner/${t.folder_id}`;
    gone.forEach((id) => delete S.drafts[id]);
    mutate(() => { S.data.todos = S.data.todos.filter((x) => !gone.has(x.id)); }, () => backend.remove('todos', t.id));
  }

  async function deleteFolder(f) {
    const inside = S.data.todos.filter((t) => t.folder_id === f.id);
    if (!(await ask('Ordner löschen?', `„${f.name}“${inside.length ? ` mit ${plural(inside.length, 'Todo', 'Todos')}` : ''} wird für alle endgültig gelöscht.`, 'Löschen', true))) return;
    location.hash = '#/';
    inside.forEach((t) => delete S.drafts[t.id]);
    mutate(() => {
      S.data.folders = S.data.folders.filter((x) => x.id !== f.id);
      S.data.todos = S.data.todos.filter((t) => t.folder_id !== f.id);
    }, () => backend.remove('folders', f.id));
  }

  const setDrawer = (open) => { S.drawer = open; app.classList.toggle('drawer-open', open); };

  const actions = {
    reload: () => location.reload(),
    async 'sign-out'() {
      await backend.signOut();
      S.drafts = {};
      S.phase = 'login';
      location.hash = '#/';
      render({ force: true });
    },
    drawer: () => setDrawer(true),
    'close-drawer': () => setDrawer(false),
    scope(el) { S.scope = el.dataset.v; store.set('scope', S.scope); render(); },
    filter(el) { S.filter = S.filter === el.dataset.v ? 'pending' : el.dataset.v; render(); },
    twist(el) {
      const k = el.dataset.v;
      if (!S.collapsed.delete(k)) S.collapsed.add(k);
      store.set('collapsed', [...S.collapsed]);
      render();
    },
    'new-folder': () => folderSheet(),
    'new-todo': (el) => todoSheet(el.dataset.folder),
    'new-user': () => userSheet(),
    'status-menu': (el) => openMenu(el, statusItems(idx.todo.get(el.dataset.id))),
    'set-status': (el) => patchTodo(el.dataset.id, { status: el.dataset.v }),
    'clear-due': (el) => patchTodo(el.dataset.id, { due_at: null }, { force: true }),
    join: (el) => toggleAssign(el.dataset.id, S.me.id),
    'people-menu'(el) {
      const t = idx.todo.get(el.dataset.id);
      openMenu(el, S.data.profiles.filter((p) => p.active || who(t).includes(p)).map((p) => ({
        label: p.name, lead: avatar(p), checked: who(t).some((x) => x.id === p.id), run: () => toggleAssign(t.id, p.id),
      })));
    },
    'todo-menu'(el) {
      const t = idx.todo.get(el.dataset.id);
      openMenu(el, [
        { label: 'Als .md-Datei laden', icon: 'download', run: () => exportMd(t) },
        '-',
        { label: 'Todo löschen', icon: 'trash', danger: true, run: () => deleteTodo(t) },
      ]);
    },
    'folder-menu'(el) {
      const f = idx.folder.get(el.dataset.id);
      openMenu(el, [
        { label: 'Ordner bearbeiten', icon: 'pencil', run: () => folderSheet(f) },
        '-',
        { label: 'Ordner löschen', icon: 'trash', danger: true, run: () => deleteFolder(f) },
      ]);
    },
    'user-menu'(el) {
      const p = idx.profile.get(el.dataset.id);
      const set = (patch) => mutate(() => Object.assign(idx.profile.get(p.id) || {}, patch), () => backend.update('profiles', p.id, patch));
      openMenu(el, [
        p.active && { label: p.role === 'admin' ? 'Zum Mitglied machen' : 'Zum Admin machen', icon: 'person', run: () => set({ role: p.role === 'admin' ? 'member' : 'admin' }) },
        p.active && '-',
        p.active
          ? { label: 'Zugang sperren', icon: 'lock', danger: true, run: async () => (await ask('Zugang sperren?', `${p.name} kann danach nichts mehr sehen oder ändern. Du kannst das jederzeit rückgängig machen.`, 'Sperren', true)) && set({ active: false }) }
          : { label: 'Zugang wieder freigeben', icon: 'check', run: () => set({ active: true }) },
      ]);
    },
    'show-invite'(el) {
      const inv = S.data.invites.find((i) => i.id === el.dataset.id);
      if (inv) inviteSheet(inv);
    },
    async 'del-invite'(el) {
      const inv = S.data.invites.find((i) => i.id === el.dataset.id);
      if (!inv || !(await ask('Einladung löschen?', `Der Link für ${inv.name} funktioniert danach nicht mehr.`, 'Löschen', true))) return;
      mutate(() => { S.data.invites = S.data.invites.filter((i) => i.id !== inv.id); }, () => backend.remove('invites', inv.id));
    },
    'account-menu'(el) {
      const demo = backend.mode === 'demo';
      openMenu(el, [
        ...(demo ? S.data.profiles.filter((p) => p.active).map((p) => ({
          label: `Als ${p.name}`, lead: avatar(p), checked: p.id === S.me.id,
          run: () => { backend.switchUser(p.id); reindex(); render(); },
        })) : []),
        demo && '-',
        { label: 'Name ändern', icon: 'pencil', run: nameSheet },
        !demo && { label: 'Passwort ändern', icon: 'lock', run: passwordSheet },
        !demo && { label: 'Abmelden', icon: 'out', run: actions['sign-out'] },
        demo && {
          label: 'Demo zurücksetzen', icon: 'reset', danger: true,
          run: async () => {
            if (!(await ask('Demo zurücksetzen?', 'Alle Änderungen in der Demo gehen verloren.', 'Zurücksetzen', true))) return;
            backend.reset();
            S.drafts = {};
            location.hash = '#/';
            refresh();
          },
        },
      ]);
    },
    edit(el) {
      const t = idx.todo.get(el.dataset.id);
      S.drafts[t.id] = { text: t.body, base: t.body, preview: false };
      render({ force: true });
      document.getElementById('body').focus();
    },
    async 'cancel-edit'(el) {
      const id = el.dataset.id;
      const d = S.drafts[id];
      if (d.text !== d.base && !(await ask('Änderungen verwerfen?', 'Dein Text wurde noch nicht gesichert.', 'Verwerfen', true))) return;
      delete S.drafts[id];
      render({ force: true });
    },
    'save-edit': (el) => saveBody(el.dataset.id),
    tab(el) {
      S.drafts[route().id].preview = el.dataset.v === 'preview';
      render({ force: true });
    },
    tool(el) { Markdown.tools[el.dataset.v](document.getElementById('body')); },
  };

  // ---------- Ereignisse ----------------------------------------------------

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-a]');
    if (el && app.contains(el)) actions[el.dataset.a]?.(el);
    else if (e.target.closest('#side a')) setDrawer(false);
  });

  // Werkzeuge sollen dem Textfeld nicht den Fokus nehmen.
  document.addEventListener('mousedown', (e) => { if (e.target.closest('.tool')) e.preventDefault(); });

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (el.id === 'body' && S.drafts[el.dataset.id]) S.drafts[el.dataset.id].text = el.value;
    if (el.matches('textarea.title')) autosize(el);
  });

  document.addEventListener('keydown', (e) => {
    const el = e.target;
    if (el.id === 'body') {
      if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); saveBody(el.dataset.id); } else Markdown.onKey(e, el);
    } else if (el.matches?.('textarea.title')) {
      if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); el.blur(); }
      if (e.key === 'Escape') { el.value = idx.todo.get(el.dataset.id)?.title ?? el.value; el.blur(); }
    } else if (e.key === 'Escape' && S.drawer) setDrawer(false);
  });

  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.dataset.field === 'folder_id') return patchTodo(el.dataset.id, { folder_id: el.value });
    if (el.dataset.check !== undefined) {
      const id = el.closest('[data-md]')?.dataset.md;
      const t = idx.todo.get(id);
      if (t) patchTodo(id, { body: Markdown.toggleCheck(t.body, +el.dataset.check) });
      else el.checked = !el.checked;                   // in der Vorschau nur Anzeige
    }
  });

  // Titel und Datum werden beim Verlassen des Felds gesichert.
  document.addEventListener('focusout', (e) => {
    const el = e.target;
    const t = el.dataset?.field && idx?.todo.get(el.dataset.id);
    if (t && el.dataset.field === 'title') {
      const title = el.value.replace(/\s+/g, ' ').trim();
      if (title && title !== t.title) return void patchTodo(t.id, { title });
      el.value = t.title;
      autosize(el);
    }
    if (t && el.dataset.field === 'due_at') {
      if (el.validity.badInput) {
        toast('Bitte Datum und Uhrzeit vollständig angeben.', true);
        return;
      }
      if (el.value !== localInput(t.due_at)) {
        return void patchTodo(t.id, { due_at: el.value ? new Date(el.value).toISOString() : null });
      }
    }
    if (held) setTimeout(() => { if (held) render(); });
  });

  document.addEventListener('submit', async (e) => {
    const form = e.target;
    const kind = form.dataset.form;
    if (!kind) return;
    e.preventDefault();
    const v = Object.fromEntries(new FormData(form));
    if (kind === 'sub') {
      const title = v.title.trim();
      const parent = idx.todo.get(form.dataset.id);
      if (!title || !parent) return;
      form.reset();
      form.elements.title.focus();
      addTodo({ folder_id: parent.folder_id, parent_id: parent.id, title });
      return;
    }
    const btn = form.querySelector('.btn.primary');
    const err = form.querySelector('.form-error');
    err.textContent = '';
    btn.disabled = true;
    try {
      const email = v.email.trim().toLowerCase();
      if (kind === 'signin') await backend.signIn(email, v.password);
      else if (!(await backend.signUp(email, v.password, v.code.trim()))) {
        location.hash = '#/';
        toast('Fast fertig: Bitte bestätige den Link in deiner E-Mail und melde dich dann an.');
        return;
      }
      S.phase = 'loading';
      history.replaceState(null, '', '#/');
      render({ force: true });
      await refresh();
    } catch (ex) {
      err.textContent = errText(ex);
      btn.disabled = false;
    }
  });

  addEventListener('hashchange', () => {
    closeMenu();
    if (S.phase === 'ready') {
      const r = route();
      const t = r.page === 'todo' && idx.todo.get(r.id);
      if (t) [t.folder_id, ...ancestors(t).map((a) => a.id)].forEach((id) => S.collapsed.delete(id));
    }
    render();
  });
  addEventListener('beforeunload', (e) => {
    if (Object.values(S.drafts).some((d) => d.text !== d.base)) e.preventDefault();
  });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && S.phase === 'ready') refresh(); });

  (async function start() {
    render();
    try {
      await backend.init(refreshSoon, () => { S.phase = 'login'; render({ force: true }); });
      await refresh();
    } catch (e) {
      S.phase = 'error';
      S.error = errText(e);
      render({ force: true });
    }
  })();
})();
