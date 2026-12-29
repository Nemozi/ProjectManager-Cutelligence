const STATUS = { open: 'Offen', progress: 'In Bearbeitung', done: 'Erledigt' };
const app = document.getElementById('app');
const BRAND = '<div class="brand"><img src="logo.svg" alt=""><span><strong>Cutelligence</strong>Project Manager</span></div>';

let data = null;                 // alle Tabellen, siehe db.js
let me = null;                   // eigener Eintrag aus "members"
let onlyMine = false;            // Übersicht: nur eigene Todos
let month = new Date();          // angezeigter Kalendermonat
let authMode = 'signIn';         // signIn | signUp | reset


// ---------- Helfer ----------------------------------------------------------

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const byId = (table, id) => data[table].find((r) => r.id === id);
const byDue = (a, b) => (a.due_at ? new Date(a.due_at) : Infinity) - (b.due_at ? new Date(b.due_at) : Infinity) || 0;
const byPosition = (a, b) => (a.position ?? 0) - (b.position ?? 0);

const children = (id) => data.todos.filter((t) => t.parent_id === id);
const joined = (t, m) => data.assignments.some((a) => a.todo_id === t.id && a.member_id === m.id);
// Wer in einem Todo eingetragen ist, gehört automatisch auch zu allen darunter.
const people = (t) => data.members.filter((m) => [...path(t), t].some((x) => joined(x, m)));
const isLate = (t) => t.due_at && t.status !== 'done' && new Date(t.due_at) < new Date();

// Jeder Ordner und jede Person bekommt der Reihe nach eine von sechs Farben (style.css).
const hue = (table, r) => `hue-${data[table].indexOf(r) % 6}`;
const tag = (f) => (f ? `<span class="tag ${hue('folders', f)}">${esc(f.name)}</span>` : '');
const avatar = (m) => `<span class="avatar ${hue('members', m)}" title="${esc(m.name)}">${esc(m.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase())}</span>`;

// Weg vom Ordner bis zum Über-Todo
function path(t) {
  const parent = t.parent_id && byId('todos', t.parent_id);
  return parent ? [...path(parent), parent] : [byId('folders', t.folder_id)].filter(Boolean);
}

const fmtTime = (d) => new Date(d).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
const fmtDate = (d) => new Date(d).toLocaleString('de-DE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
// Lokale Zeit im Format der Datumsfelder: 2027-01-31T09:00
const toInput = (d) => (d ? new Date(new Date(d) - new Date(d).getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
const fromInput = (s) => (s ? new Date(s).toISOString() : null);

function errorText(e) {
  const known = {
    'Invalid login credentials': 'E-Mail oder Passwort ist falsch.',
    'Email not confirmed': 'Bitte bestätige zuerst den Link in deiner E-Mail.',
    'Failed to fetch': 'Keine Verbindung zum Server.',
    'Load failed': 'Keine Verbindung zum Server.',
    'rate limit': 'Zu viele E-Mails in kurzer Zeit. Bitte versuche es später erneut.',
    'not authorized': 'Supabase darf an diese Adresse keine E-Mails senden. Es fehlt ein eigener Mailversand (SMTP).',
    'Password should': 'Das Passwort ist zu schwach.',
    'different from the old': 'Das neue Passwort muss sich vom alten unterscheiden.',
    'members_email_key': 'Diese E-Mail ist schon im Team.',
    "'position' column": 'In der Datenbank fehlt die Spalte für die Reihenfolge. Bitte update-sortierung.sql ausführen.',
    'row-level security': 'Dafür fehlt dir die Berechtigung.',
  };
  const key = Object.keys(known).find((k) => e.message.includes(k));
  return key ? known[key] : e.message;
}

let toastTimer;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.textContent = ''; }, 6000);
}


// ---------- Laden und Speichern ---------------------------------------------

let loadNo = 0;
async function refresh() {
  const no = ++loadNo;
  try {
    const fresh = db.email ? await db.load() : null;
    if (no !== loadNo) return;   // es läuft schon eine neuere Anfrage
    data = fresh;
    data?.todos.sort(byPosition);
    me = data?.members.find((m) => m.email === db.email.toLowerCase());
  } catch (e) {
    toast(errorText(e));
  }
  render();
}

// Speichern und danach den neuen Stand anzeigen
async function run(change) {
  try {
    await change();
  } catch (e) {
    toast(errorText(e));
  }
  await refresh();
}

function setStatus(id, status) {
  byId('todos', id).status = status;   // sofort anzeigen
  render();
  run(() => db.update('todos', id, { status }));
}


// ---------- Seiten ----------------------------------------------------------

const dot = (t) => `<span class="dot ${t.status}" role="img" aria-label="${STATUS[t.status]}"></span>`;

function progress(t) {
  const subs = children(t.id);
  if (!subs.length) return '';
  const part = (s) => subs.filter((x) => x.status === s).length;
  return `<div class="steps">
    <div class="bar"><i class="done" style="flex:${part('done')}"></i><i class="progress" style="flex:${part('progress')}"></i><i style="flex:${part('open')}"></i></div>
    ${part('done')} von ${subs.length} erledigt${part('progress') ? `, ${part('progress')} in Bearbeitung` : ''}
  </div>`;
}

function card(t) {
  const team = people(t);
  const [folder, ...parents] = path(t);
  return `<a class="card ${t.status}" href="#/todo/${t.id}" draggable="false" data-todo="${t.id}">
    <strong>${esc(t.title)}</strong>
    <small>${tag(folder)}${parents.map((x) => esc(x.title)).join(' › ')}</small>
    ${progress(t)}
    ${t.due_at || team.length ? `<small class="card-foot"><span class="${isLate(t) ? 'late' : ''}">${t.due_at ? fmtDate(t.due_at) : ''}</span><span class="avatars">${team.map(avatar).join('')}</span></small>` : ''}
  </a>`;
}

function boardPage() {
  const list = data.todos.filter((t) => !onlyMine || people(t).includes(me)).sort(byDue);
  return `<header><h1>Hallo, ${esc(me.name.split(' ')[0])}<small>${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</small></h1>
      <div class="segmented">
        <button data-do="scope" aria-pressed="${!onlyMine}">Alle</button>
        <button data-do="scope" data-v="mine" aria-pressed="${onlyMine}">Meine</button>
      </div>
      <button class="primary" data-do="newTodo">Neues Todo</button>
    </header>
    <div class="board">${Object.entries(STATUS).map(([status, label]) => {
      const column = list.filter((t) => t.status === status);
      return `<section class="column" data-status="${status}">
        <h2>${dot({ status })}${label}<span class="muted">${column.length}</span></h2>${column.map(card).join('') || '<p class="empty">Noch nichts hier</p>'}
      </section>`;
    }).join('')}</div>`;
}

function calendarPage() {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = addDays(first, -((first.getDay() + 6) % 7));   // Montag vor dem Monatsersten
  const last = new Date(month.getFullYear(), month.getMonth() + 1, 0);
  const days = [];
  for (let d = start; d <= last || days.length % 7; d = addDays(d, 1)) days.push(d);

  const cell = (day) => {
    const next = addDays(day, 1);
    const events = data.events
      .filter((e) => new Date(e.starts_at) < next && (new Date(e.ends_at) > day || new Date(e.starts_at) >= day))
      .sort((a, b) => b.all_day - a.all_day || new Date(a.starts_at) - new Date(b.starts_at));
    const todos = data.todos.filter((t) => t.due_at && new Date(t.due_at) >= day && new Date(t.due_at) < next).sort(byDue);
    const cls = [
      day.getMonth() !== month.getMonth() && 'other',
      day.toDateString() === new Date().toDateString() && 'today',
      !events.length && !todos.length && 'free',
    ].filter(Boolean).join(' ');
    return `<div class="day ${cls}" data-do="newEvent" data-v="${toInput(day).slice(0, 10)}">
      <time><span>${day.toLocaleDateString('de-DE', { weekday: 'long' })}, </span><b>${day.getDate()}</b><span>. ${day.toLocaleDateString('de-DE', { month: 'long' })}</span></time>
      ${events.map((e) => `<button class="event" data-do="editEvent" data-id="${e.id}">${e.all_day || new Date(e.starts_at) < day ? '' : `${fmtTime(e.starts_at)} `}${esc(e.title)}</button>`).join('')}
      ${todos.map((t) => `<a class="due ${t.status}" href="#/todo/${t.id}">${dot(t)}${esc(t.title)}</a>`).join('')}
    </div>`;
  };

  return `<header><h1>${month.toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</h1>
      <div class="group">
        <button data-do="month" data-v="-1" aria-label="Vorheriger Monat">‹</button>
        <button data-do="month" data-v="0">Heute</button>
        <button data-do="month" data-v="1" aria-label="Nächster Monat">›</button>
      </div>
      <button class="primary" data-do="newEvent">Neuer Termin</button>
    </header>
    <div class="calendar">${['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'].map((d) => `<div class="weekday">${d}</div>`).join('')}${days.map(cell).join('')}</div>`;
}

function markdown(src) {
  if (!window.marked || !window.DOMPurify) return `<pre>${esc(src)}</pre>`;   // offline
  return DOMPurify.sanitize(marked.parse(src, { breaks: true }), {
    FORBID_TAGS: ['style', 'form', 'button'], FORBID_ATTR: ['style', 'class', 'id', 'name'], ALLOW_DATA_ATTR: false,
  });
}

function todoPage(t) {
  const names = people(t);
  const subs = children(t.id);
  const via = path(t).find((x) => joined(x, me));   // über ein höheres Todo eingetragen
  return `<nav class="path">${path(t).map((x) => (x.name ? tag(x) : `<a href="#/todo/${x.id}">${esc(x.title)}</a>`)).join(' › ')}</nav>
    <header><h1>${esc(t.title)}</h1><button data-do="download" data-id="${t.id}">Als .md laden</button><button data-do="editTodo" data-id="${t.id}">Bearbeiten</button></header>
    <dl>
      <dt>Status</dt><dd><div class="segmented">${Object.entries(STATUS).map(([k, label]) =>
        `<button data-do="status" data-id="${t.id}" data-v="${k}" aria-pressed="${t.status === k}">${label}</button>`).join('')}</div></dd>
      <dt>Fällig</dt><dd class="${isLate(t) ? 'late' : ''}">${t.due_at ? `${fmtDate(t.due_at)} Uhr` : 'Kein Datum'}</dd>
      <dt>Eingetragen</dt><dd class="people">${names.map((p) => `<span>${avatar(p)}${esc(p.name)}</span>`).join('') || 'Niemand'}
        ${via ? `<small>Du bist über „${esc(via.title)}“ dabei</small>` : `<button data-do="join" data-id="${t.id}">${names.includes(me) ? 'Austragen' : 'Mich eintragen'}</button>`}</dd>
    </dl>
    ${t.body ? `<article class="panel md" data-id="${t.id}">${markdown(t.body)}</article>` : ''}
    <section class="panel">
      <header><h2>Unter-Todos</h2><button data-do="newTodo" data-parent="${t.id}">Hinzufügen</button></header>
      ${progress(t)}
      ${subs.map((s) => `<a class="line ${s.status}" href="#/todo/${s.id}" draggable="false" data-todo="${s.id}">${dot(s)}<span>${esc(s.title)}</span><small>${s.due_at ? fmtDate(s.due_at) : ''}</small></a>`).join('')}
    </section>`;
}

function teamPage() {
  return `<header><h1>Team</h1><button class="primary" data-do="editMember">Nutzer hinzufügen</button></header>
    <p class="muted">Wer hier steht, kann mit seiner E-Mail-Adresse ein Konto erstellen und mitarbeiten.</p>
    <section class="panel">${data.members.map((m) => `<div class="line">
      ${avatar(m)}<span>${esc(m.name)}<br><small>${esc(m.email)}</small></span><small>${m.admin ? 'Admin' : 'Mitglied'}</small>
      ${m === me ? '<small>Du</small>' : `<button data-do="editMember" data-id="${m.id}">Bearbeiten</button>`}
    </div>`).join('')}</section>`;
}

function sidebar(route) {
  const link = (href, label) => `<a class="line" href="${href}" ${route === href ? 'aria-current="page"' : ''}>${label}</a>`;
  const tree = (list, depth) => list.map((t) => `<a class="line ${t.status}" style="--depth:${depth}" href="#/todo/${t.id}" draggable="false" data-todo="${t.id}"
      ${route === `#/todo/${t.id}` ? 'aria-current="page"' : ''}>${dot(t)}<span>${esc(t.title)}</span></a>${tree(children(t.id), depth + 1)}`).join('');
  return `${BRAND}<nav>${link('#/', 'Übersicht')}${link('#/kalender', 'Kalender')}${me.admin ? link('#/team', 'Team') : ''}
      ${data.folders.map((f) => `<h2 class="${hue('folders', f)}"><button data-do="editFolder" data-id="${f.id}" title="Ordner bearbeiten">${esc(f.name)}</button>
        <button data-do="newTodo" data-folder="${f.id}" aria-label="Neues Todo in ${esc(f.name)}">+</button></h2>
        ${tree(data.todos.filter((t) => t.folder_id === f.id), 0)}`).join('')}
      <button class="new-folder" data-do="editFolder">Neuer Ordner</button>
    </nav>
    <footer>${avatar(me)}<div>${esc(me.name)}${db.demo ? '<small>Demo, Daten nur in diesem Browser</small>'
      : '<button data-do="password">Passwort ändern</button><button data-do="signOut">Abmelden</button>'}</div></footer>`;
}

function authPage() {
  const [title, submit] = { signIn: ['Anmelden', 'Anmelden'], signUp: ['Konto erstellen', 'Konto erstellen'], reset: ['Passwort zurücksetzen', 'Link senden'] }[authMode];
  const other = { signIn: 'Ich habe schon ein Konto', signUp: 'Konto erstellen', reset: 'Passwort vergessen' };
  return `<form class="gate" data-auth>
    ${BRAND}
    <h1>${title}</h1>
    <label>E-Mail<input name="email" type="email" autocomplete="username" required></label>
    ${authMode === 'reset' ? '' : `<label>Passwort<input name="password" type="password" minlength="8" required autocomplete="${authMode === 'signUp' ? 'new' : 'current'}-password"></label>`}
    <p class="message" role="alert"></p>
    <button class="primary">${submit}</button>
    ${Object.keys(other).filter((m) => m !== authMode).map((m) => `<button type="button" class="link" data-do="authMode" data-v="${m}">${other[m]}</button>`).join('')}
  </form>`;
}

const scrolls = {};   // Scrollstände der Listen, damit sie beim Neuzeichnen bleiben
const eachScroller = (fn) => document.querySelectorAll('aside nav, .board, .column').forEach((el) => fn(el, el.dataset.status || el.className || 'nav'));

function render() {
  if (gesture?.mode) return;   // nicht mitten in einer Geste, endGesture zeichnet neu
  if (!db.email) { app.innerHTML = authPage(); return; }
  if (!data) { app.innerHTML = `<div class="gate">${BRAND}<p>Die Daten konnten nicht geladen werden.</p><button data-do="reload">Erneut versuchen</button><button data-do="signOut">Abmelden</button></div>`; return; }
  if (!me) { app.innerHTML = `<div class="gate">${BRAND}<p>Dein Konto ist noch nicht im Team. Bitte euren Admin, deine E-Mail-Adresse einzutragen.</p><button data-do="signOut">Abmelden</button></div>`; return; }

  if (!document.querySelector('main')) {
    app.innerHTML = '<aside></aside><main></main><nav id="tabs"></nav>';
  }
  const route = location.hash || '#/';
  const todo = route.startsWith('#/todo/') && byId('todos', route.slice(7));
  eachScroller((el, key) => { scrolls[key] = [el.scrollLeft, el.scrollTop]; });
  document.getElementById('tabs').innerHTML = [['#/', 'Übersicht'], ['#/kalender', 'Kalender']]
    .map(([href, label]) => `<a href="${href}" ${route === href ? 'aria-current="page"' : ''}>${label}</a>`).join('') + '<button data-do="menu">Listen</button>';
  document.querySelector('aside').innerHTML = sidebar(route);
  document.querySelector('main').innerHTML = todo ? todoPage(todo)
    : route === '#/kalender' ? calendarPage()
    : route === '#/team' && me.admin ? teamPage()
    : boardPage();
  document.querySelectorAll('.md input').forEach((i) => { i.disabled = false; });
  eachScroller((el, key) => scrolls[key] && el.scrollTo(...scrolls[key]));
}


// ---------- Formulare -------------------------------------------------------

// Öffnet ein Formular. save bekommt die Werte und darf einen Fehler werfen.
function form(title, fields, save, remove) {
  const dialog = document.createElement('dialog');
  dialog.innerHTML = `<form><h2>${title}</h2>${fields}<p class="message" role="alert"></p>
    <footer>${remove ? '<button type="button" class="danger" name="remove">Löschen</button>' : ''}
      <button type="button" name="cancel">Abbrechen</button><button class="primary" name="save">Sichern</button></footer></form>`;
  document.body.append(dialog);
  const el = dialog.querySelector('form');
  const values = () => Object.fromEntries(new FormData(el));
  let before;
  setTimeout(() => { before = JSON.stringify(values()); });
  const mayClose = () => JSON.stringify(values()) === before || confirm('Änderungen verwerfen?');

  async function submit(action) {
    el.elements.save.disabled = true;
    try {
      await action();
      dialog.close();
      refresh();
    } catch (e) {
      dialog.querySelector('.message').textContent = errorText(e);
      el.elements.save.disabled = false;
    }
  }
  el.onsubmit = (e) => { e.preventDefault(); submit(() => save(values())); };
  el.elements.cancel.onclick = () => mayClose() && dialog.close();
  if (remove) el.elements.remove.onclick = () => confirm(remove.question) && submit(remove.action);
  dialog.oncancel = (e) => { if (!mayClose()) e.preventDefault(); };
  dialog.onclose = () => dialog.remove();
  dialog.showModal();
  return el;
}

const input = (label, name, value = '', attrs = '') => `<label>${label}<input name="${name}" value="${esc(value)}" ${attrs}></label>`;
const textarea = (label, value = '', rows = 4) => `<label>${label}<textarea name="body" rows="${rows}">${esc(value)}</textarea></label>`;

const SNIPPETS = {
  Überschrift: '## Überschrift',
  Fett: '**fett**',
  Liste: '- Punkt\n- Punkt',
  Nummeriert: '1. Punkt\n2. Punkt',
  Checkliste: '- [ ] Punkt\n- [ ] Punkt',
  Tabelle: '| Spalte | Spalte |\n| --- | --- |\n| Text | Text |',
};

// Nur geänderte Felder speichern, damit parallele Änderungen anderer erhalten bleiben.
const changed = (old, row) => Object.fromEntries(Object.entries(row).filter(([k, v]) => v !== old[k]));
const store = (table, old, row) => (old ? db.update(table, old.id, changed(old, row)) : db.insert(table, row));

function todoForm(t, { folder, parent } = {}) {
  const inFolder = t ? !t.parent_id : !parent;
  const due = toInput(t?.due_at);
  const el = form(t ? 'Todo bearbeiten' : parent ? 'Neues Unter-Todo' : 'Neues Todo',
    input('Titel', 'title', t?.title, 'required autofocus')
    + (inFolder ? `<label>Ordner<select name="folder_id">${data.folders.map((f) => `<option value="${f.id}" ${f.id === (t?.folder_id || folder) ? 'selected' : ''}>${esc(f.name)}</option>`).join('')}</select></label>` : '')
    + input('Fällig', 'due', due, 'type="datetime-local"')
    + textarea('Beschreibung', t?.body, 10)
    + `<div class="snippets">${Object.keys(SNIPPETS).map((s) => `<button type="button" data-snippet="${s}">${s}</button>`).join('')}</div>`,
    (v) => store('todos', t, {
      title: v.title.trim(),
      body: v.body,
      due_at: v.due === due && t ? t.due_at : fromInput(v.due),
      ...(inFolder ? { folder_id: v.folder_id, ...(t && t.folder_id !== v.folder_id && { position: Date.now() }) } : t ? {} : { parent_id: parent }),
    }),
    t && {
      question: `„${t.title}“ mit allen Unter-Todos löschen?`,
      action: async () => { await db.remove('todos', t.id); location.hash = '#/'; },
    });

  // Baustein in eine eigene Zeile an der Schreibmarke setzen
  el.querySelector('.snippets').onclick = (e) => {
    const text = SNIPPETS[e.target.dataset.snippet];
    if (!text) return;
    const { body } = el.elements;
    const before = body.value.slice(0, body.selectionStart);
    const gap = !before ? '' : e.target.dataset.snippet === 'Fett' ? ' ' : before.endsWith('\n') ? '\n' : '\n\n';
    body.focus();
    body.setRangeText(gap + text, body.selectionStart, body.selectionEnd, 'end');
  };
}

function eventForm(ev, day) {
  const start = ev ? toInput(ev.starts_at) : `${day || toInput(new Date()).slice(0, 10)}T09:00`;
  const end = ev ? toInput(ev.ends_at) : `${start.slice(0, 10)}T10:00`;
  const el = form(ev ? 'Termin bearbeiten' : 'Neuer Termin',
    input('Titel', 'title', ev?.title, 'required autofocus')
    + `<label class="check"><input type="checkbox" name="all_day" ${ev?.all_day ? 'checked' : ''}>Ganztägig</label>`
    + input('Beginn', 'start', start, 'type="datetime-local" required')
    + input('Ende', 'end', end, 'type="datetime-local" required')
    + textarea('Notiz', ev?.body),
    (v) => {
      // Ganztägige Termine liegen auf 12 Uhr, damit der Tag auch in anderen Zeitzonen stimmt.
      const iso = (s) => fromInput(v.all_day ? `${s.slice(0, 10)}T12:00` : s);
      const row = { title: v.title.trim(), body: v.body, all_day: !!v.all_day, starts_at: iso(v.start), ends_at: iso(v.end) };
      if (row.ends_at < row.starts_at) throw new Error('Das Ende liegt vor dem Beginn.');
      return store('events', ev, row);
    },
    ev && { question: `„${ev.title}“ löschen?`, action: () => db.remove('events', ev.id) });

  const { all_day, start: from, end: to } = el.elements;
  const switchType = () => [from, to].forEach((field) => {
    const [date, time = '09:00'] = field.value.split('T');
    field.type = all_day.checked ? 'date' : 'datetime-local';
    field.value = all_day.checked || !date ? date : `${date}T${time}`;
  });
  all_day.onchange = switchType;
  switchType();
  // Beginn verschoben: Ende mitnehmen, wenn es sonst davor läge
  from.onchange = () => { if (to.value < from.value) to.value = from.value; };
}

function folderForm(f) {
  form(f ? 'Ordner bearbeiten' : 'Neuer Ordner', input('Name', 'name', f?.name, 'required autofocus'),
    (v) => store('folders', f, { name: v.name.trim() }),
    f && { question: `„${f.name}“ mit allen Todos darin löschen?`, action: () => db.remove('folders', f.id) });
}

function memberForm(m) {
  form(m ? 'Nutzer bearbeiten' : 'Nutzer hinzufügen',
    input('Name', 'name', m?.name, 'required autofocus')
    + input('E-Mail', 'email', m?.email, 'type="email" required')
    + `<label class="check"><input type="checkbox" name="admin" ${m?.admin ? 'checked' : ''}>Admin, darf Nutzer verwalten</label>`,
    (v) => store('members', m, { name: v.name.trim(), email: v.email.trim().toLowerCase(), admin: !!v.admin }),
    m && { question: `${m.name} den Zugriff entziehen?`, action: () => db.remove('members', m.id) });
}

function passwordForm() {
  form('Neues Passwort', input('Passwort (mindestens 8 Zeichen)', 'password', '', 'type="password" minlength="8" required autofocus autocomplete="new-password"'),
    async (v) => { await db.setPassword(v.password); toast('Passwort geändert.'); });
}


// ---------- Aktionen (data-do="…") ------------------------------------------

function changeMonth(step) {
  month = step ? new Date(month.getFullYear(), month.getMonth() + step, 1) : new Date();
  render();
}

const actions = {
  menu: () => document.body.classList.add('menu-open'),
  reload: () => location.reload(),
  scope(el) { onlyMine = el.dataset.v === 'mine'; render(); },
  month: (el) => changeMonth(Number(el.dataset.v)),
  newTodo: (el) => (data.folders.length ? todoForm(null, el.dataset) : folderForm()),
  editTodo: (el) => todoForm(byId('todos', el.dataset.id)),
  newEvent: (el) => eventForm(null, el.dataset.v),
  editEvent: (el) => eventForm(byId('events', el.dataset.id)),
  editFolder: (el) => folderForm(byId('folders', el.dataset.id)),
  editMember: (el) => memberForm(byId('members', el.dataset.id)),
  status: (el) => setStatus(el.dataset.id, el.dataset.v),
  join(el) {
    const mine = data.assignments.find((a) => a.todo_id === el.dataset.id && a.member_id === me.id);
    run(() => (mine ? db.remove('assignments', mine.id) : db.insert('assignments', { todo_id: el.dataset.id, member_id: me.id })));
  },
  download(el) {
    const t = byId('todos', el.dataset.id);
    const info = [`Status: ${STATUS[t.status]}`, t.due_at && `Fällig: ${fmtDate(t.due_at)} Uhr`].filter(Boolean).join('  \n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([`# ${t.title}\n\n${info}\n\n${t.body}\n`], { type: 'text/markdown' }));
    link.download = `${t.title.replace(/[\\/:*?"<>|]/g, '')}.md`;
    link.click();
  },
  authMode(el) { authMode = el.dataset.v; render(); },
  password: passwordForm,
  signOut: () => run(db.signOut),
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('a, [data-do]');
  if (el?.closest('aside a, #tabs a')) document.body.classList.remove('menu-open');
  if (el?.dataset.do) actions[el.dataset.do](el);
});

// Checkliste in der Beschreibung abhaken: das n-te Kästchen im Text umschalten
document.addEventListener('change', (e) => {
  const box = e.target.closest('.md');
  if (!box) return;
  let n = [...box.querySelectorAll('input')].indexOf(e.target);
  const body = byId('todos', box.dataset.id).body.replace(/^(\s*(?:[-*+]|\d+[.)])\s+)\[([ xX])\]/gm,
    (match, start, mark) => (n-- === 0 ? `${start}[${mark === ' ' ? 'x' : ' '}]` : match));
  run(() => db.update('todos', box.dataset.id, { body }));
});


// ---------- Ziehen und Wischen ----------------------------------------------
//
// Karten und Zeilen (data-todo) verschieben: mit der Maus direkt ziehen, auf dem Handy lange drücken.
// Handy: Zeile nach rechts wischen = erledigt, Kalender wischen = Monat, Formular nach unten ziehen = schließen.

let gesture = null;
let blockClick = false;   // nach einer Geste keinen Link öffnen

const sameList = (a, b) => a.parent_id === b.parent_id && a.folder_id === b.folder_id;

// Todo vor ein anderes setzen, ohne next ans Ende
function reorder(t, next) {
  const list = data.todos.filter((x) => x !== t && sameList(x, t));
  list.splice(next ? list.indexOf(next) : list.length, 0, t);
  const moved = list.map((x, i) => [x, i + 1]).filter(([x, position]) => x.position !== position);
  moved.forEach(([x, position]) => { x.position = position; });
  data.todos.sort(byPosition);
  render();
  run(() => Promise.all(moved.map(([x, position]) => db.update('todos', x.id, { position }))));
}

// Ziel unter dem Zeiger suchen und zeigen. g.drop ist die Aktion fürs Loslassen.
function findDrop(g) {
  const under = document.elementFromPoint(g.x, g.y);
  const t = byId('todos', g.item.dataset.todo);

  if (g.item.matches('.card')) {
    const column = under?.closest('.column');
    document.querySelectorAll('.column').forEach((c) => c.classList.toggle('over', c === column));
    g.drop = column && column.dataset.status !== t.status ? () => setStatus(t.id, column.dataset.status) : null;
    return;
  }

  // Liste: Der Platzhalter wandert mit, die anderen Zeilen machen Platz.
  const row = under?.closest('.line[data-todo]');
  if (!row || !g.box.contains(row)) return;
  const hit = byId('todos', row.dataset.todo);
  const target = [...path(hit), hit].find((p) => 'status' in p && sameList(p, t));   // Eintrag derselben Ebene
  if (!target || target === t) return;
  const { top, height } = row.getBoundingClientRect();
  const list = data.todos.filter((p) => p !== t && sameList(p, t));
  const next = target === hit && g.y < top + height / 2 ? target : list[list.indexOf(target) + 1];
  const key = next?.id ?? 'end';
  if (g.key === key) return;
  g.key = key;
  g.drop = () => reorder(t, next);
  if (next) rowsOf(g.box, next)[0].before(...g.gap);
  else rowsOf(g.box, target).pop().after(...g.gap);
}

// Zeilen eines Todos samt Unter-Todos
const rowsOf = (box, t) => [...box.querySelectorAll('.line[data-todo]:not(.lifted)')].filter((r) => {
  const x = byId('todos', r.dataset.todo);
  return x === t || path(x).includes(t);
});

// Am Zeiger hängt nur ein kleines Etikett, damit das Ziel sichtbar bleibt.
function moveGhost({ ghost, touch, x, y }) {
  const left = touch ? x - ghost.offsetWidth / 2 : x + 16;
  ghost.style.left = `${Math.max(8, Math.min(left, innerWidth - ghost.offsetWidth - 8))}px`;
  ghost.style.top = `${y - (touch ? 70 : ghost.offsetHeight / 2)}px`;
}

function startDrag() {
  const g = gesture;
  const t = byId('todos', g.item.dataset.todo);
  g.mode = 'drag';
  g.ghost = document.createElement('div');
  g.ghost.className = 'ghost';
  g.ghost.innerHTML = `${dot(t)}<span>${esc(t.title)}</span>`;
  document.body.append(g.ghost);
  document.body.classList.add('is-dragging');
  if (g.item.matches('.card')) {
    g.item.classList.add('dragging');
  } else {
    // Die echten Zeilen bleiben unsichtbar stehen: Safari verliert sonst die Berührung.
    g.box = g.item.closest('nav, .panel');
    const rows = rowsOf(g.box, t);
    g.gap = rows.map((r) => r.cloneNode(true));
    g.gap.forEach((r) => r.classList.add('gap'));
    rows[0].before(...g.gap);
    rows.forEach((r) => r.classList.add('lifted'));
  }
  moveGhost(g);
  navigator.vibrate?.(10);
  requestAnimationFrame(autoScroll);
}

// Am Rand weiterscrollen, solange gezogen wird
function autoScroll() {
  if (gesture?.mode !== 'drag') return;
  const { x, y } = gesture;
  const under = document.elementFromPoint(x, y);
  ['.column', '.board', 'aside nav', 'main'].forEach((selector) => {
    const el = under?.closest(selector);
    if (!el) return;
    const r = el.getBoundingClientRect();
    const step = (pos, from, to) => (pos < from + 45 ? -9 : pos > to - 45 ? 9 : 0);
    el.scrollBy(selector === '.board' ? step(x, r.left, r.right) : 0, step(y, r.top, r.bottom));
  });
  findDrop(gesture);
  requestAnimationFrame(autoScroll);
}

function endGesture(done) {
  const g = gesture;
  if (!g) return;
  clearTimeout(g.timer);
  if (done && g.mode === 'drag') findDrop(g);
  const drop = done && g.drop;
  gesture = null;
  if (!g.mode) return;
  blockClick = true;
  setTimeout(() => { blockClick = false; }, 400);
  const dx = g.x - g.startX;

  if (g.mode === 'sheet') {
    g.sheet.style.translate = '';
    if (done && g.y - g.startY > 90) g.sheet.querySelector('[name=cancel]').click();
    return;
  }
  g.ghost?.remove();
  document.body.classList.remove('is-dragging');
  if (drop) drop();
  else if (done && g.mode === 'swipe' && g.item && dx > 70) {
    const t = byId('todos', g.item.dataset.todo);
    setStatus(t.id, t.status === 'done' ? 'open' : 'done');
  } else if (done && g.mode === 'swipe' && !g.item && Math.abs(dx) > 60) changeMonth(dx < 0 ? 1 : -1);
  else render();
}

document.addEventListener('pointerdown', (e) => {
  if (!e.isPrimary || e.button) return;
  endGesture(false);
  const touch = e.pointerType !== 'mouse';
  const item = e.target.closest('[data-todo]');
  const sheet = touch && innerWidth <= 800 && e.target.closest('dialog h2')?.closest('dialog');
  const swipe = touch && (item ? item.matches('.line') : e.target.closest('main')?.querySelector('.calendar'));
  if (!item && !sheet && !swipe) return;
  gesture = { item, sheet, swipe, touch, startX: e.clientX, startY: e.clientY, x: e.clientX, y: e.clientY };
  if (item && touch) gesture.timer = setTimeout(startDrag, 350);
});

document.addEventListener('pointermove', (e) => {
  const g = gesture;
  if (!g || !e.isPrimary) return;
  g.x = e.clientX;
  g.y = e.clientY;
  const dx = g.x - g.startX;
  const dy = g.y - g.startY;
  if (!g.mode && Math.hypot(dx, dy) > 8) {
    clearTimeout(g.timer);
    if (g.sheet) g.mode = 'sheet';
    else if (!g.touch) startDrag();
    else if (g.swipe && Math.abs(dx) > Math.abs(dy)) g.mode = 'swipe';
    else gesture = null;   // normales Scrollen
  }
  if (g.mode === 'sheet') g.sheet.style.translate = `0 ${Math.max(0, dy)}px`;
  if (g.mode === 'swipe' && g.item) g.item.style.translate = `${Math.min(90, Math.max(0, dx))}px`;
  if (g.mode === 'drag') {
    moveGhost(g);
    findDrop(g);
  }
});

document.addEventListener('pointerup', (e) => e.isPrimary && endGesture(true));
document.addEventListener('pointercancel', () => endGesture(false));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && gesture?.mode === 'drag') endGesture(false); });
document.addEventListener('touchmove', (e) => { if (gesture?.mode) e.preventDefault(); }, { passive: false });
document.addEventListener('contextmenu', (e) => { if (gesture?.touch && gesture.item) e.preventDefault(); });
document.addEventListener('click', (e) => {
  if (blockClick && e.isTrusted) { e.preventDefault(); e.stopPropagation(); }
}, true);


document.addEventListener('submit', async (e) => {
  if (!e.target.matches('[data-auth]')) return;
  e.preventDefault();
  const { email, password } = Object.fromEntries(new FormData(e.target));
  const message = e.target.querySelector('.message');
  message.textContent = 'Einen Moment …';
  try {
    if (authMode === 'signIn') await db.signIn(email, password);
    if (authMode === 'signUp') await db.signUp(email, password);
    if (authMode === 'reset') await db.sendReset(email);
    if (authMode !== 'signIn') message.textContent = 'Wir haben dir eine E-Mail geschickt. Bitte öffne den Link darin.';
  } catch (err) {
    message.textContent = errorText(err);
  }
});

addEventListener('hashchange', () => {
  render();
  document.querySelector('main')?.scrollTo(0, 0);
});


// ---------- Start -----------------------------------------------------------

if (location.hash.includes('error_description')) toast('Der Link ist ungültig oder abgelaufen. Bitte fordere einen neuen an.');

let changeTimer;
db.start((event) => {
  refresh();
  if (event === 'PASSWORD_RECOVERY') passwordForm();   // Link aus der Passwort-Mail
}, () => {
  clearTimeout(changeTimer);
  changeTimer = setTimeout(refresh, 200);
});
