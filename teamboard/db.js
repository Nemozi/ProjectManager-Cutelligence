// Datenzugriff. Demo und Supabase bieten dieselben Funktionen an.
const TABLES = ['members', 'folders', 'todos', 'assignments', 'events'];
const db = CONFIG.supabaseUrl ? supabaseDb() : demoDb();

function supabaseDb() {
  const sb = supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseKey);
  const here = location.origin + location.pathname;
  let channel;

  const check = ({ data, error }) => {
    if (error) throw error;
    return data;
  };

  // Supabase liefert höchstens 1000 Zeilen pro Anfrage.
  async function all(table) {
    const rows = [];
    let part;
    do {
      part = check(await sb.from(table).select().order('created_at').order('id').range(rows.length, rows.length + 999));
      rows.push(...part);
    } while (part.length === 1000);
    return rows;
  }

  const self = {
    email: null,

    // onAuth läuft beim Start und bei jeder An- und Abmeldung, onChange bei fremden Änderungen.
    start(onAuth, onChange) {
      sb.auth.onAuthStateChange((event, session) => {
        if (event === 'TOKEN_REFRESHED') return;
        self.email = session?.user.email ?? null;
        setTimeout(() => {   // Supabase-Aufrufe direkt in diesem Callback können blockieren
          if (self.email && !channel) {
            channel = sb.channel('team').on('postgres_changes', { event: '*', schema: 'public' }, onChange).subscribe();
          } else if (!self.email && channel) {
            sb.removeChannel(channel);
            channel = null;
          }
          onAuth(event);
        });
      });
    },

    async load() {
      const rows = await Promise.all(TABLES.map(all));
      return Object.fromEntries(TABLES.map((t, i) => [t, rows[i]]));
    },
    insert: async (table, row) => check(await sb.from(table).insert(row)),
    remove: async (table, id) => check(await sb.from(table).delete().eq('id', id)),
    async update(table, id, patch) {
      const rows = check(await sb.from(table).update(patch).eq('id', id).select('id'));
      if (!rows.length) throw new Error('Der Eintrag existiert nicht mehr.');
    },

    signIn: async (email, password) => check(await sb.auth.signInWithPassword({ email, password })),
    signUp: async (email, password) => check(await sb.auth.signUp({ email, password, options: { emailRedirectTo: here } })),
    sendReset: async (email) => check(await sb.auth.resetPasswordForEmail(email, { redirectTo: here })),
    setPassword: async (password) => check(await sb.auth.updateUser({ password })),
    signOut: async () => check(await sb.auth.signOut({ scope: 'local' })),
  };
  return self;
}

function demoDb() {
  const KEY = 'teamboard-demo-v2';
  const read = () => JSON.parse(localStorage.getItem(KEY)) || sample();
  const save = (data) => localStorage.setItem(KEY, JSON.stringify(data));

  function sample() {
    const at = (days, hour) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      d.setHours(hour, 0, 0, 0);
      return d.toISOString();
    };
    const todo = (id, place, title, status, due_at = null, body = '') =>
      ({ id, folder_id: null, parent_id: null, ...place, title, status, due_at, body });
    return {
      members: [
        { id: 'm1', name: 'Alex Muster', email: 'alex@example.com', admin: true },
        { id: 'm2', name: 'Kim Beispiel', email: 'kim@example.com', admin: false },
        { id: 'm3', name: 'Robin Demo', email: 'robin@example.com', admin: false },
      ],
      folders: [{ id: 'f1', name: 'Marketing' }, { id: 'f2', name: 'Finanzen' }, { id: 'f3', name: 'Produkt' }],
      todos: [
        todo('t1', { folder_id: 'f1' }, 'Neue Website veröffentlichen', 'progress', at(6, 12),
          'Soll **vor der Messe** online sein.\n\n| Seite | Stand |\n| --- | --- |\n| Startseite | fertig |\n| Kontakt | offen |\n\n- [x] Domain umziehen\n- [ ] Impressum prüfen\n'),
        todo('t2', { parent_id: 't1' }, 'Startseite gestalten', 'done'),
        todo('t3', { parent_id: 't1' }, 'Texte schreiben', 'progress', at(1, 17)),
        todo('t4', { parent_id: 't1' }, 'Teamfotos organisieren', 'open'),
        todo('t5', { folder_id: 'f1' }, 'Newsletter vorbereiten', 'open'),
        todo('t6', { folder_id: 'f2' }, 'Belege an die Steuerberatung schicken', 'open', at(-1, 18)),
        todo('t7', { folder_id: 'f2' }, 'Versicherungen vergleichen', 'done'),
        todo('t8', { folder_id: 'f3' }, 'Kundenfeedback auswerten', 'open', at(3, 15)),
      ],
      assignments: [
        { id: 'a1', todo_id: 't1', member_id: 'm1' }, { id: 'a2', todo_id: 't1', member_id: 'm2' },
        { id: 'a3', todo_id: 't3', member_id: 'm2' }, { id: 'a4', todo_id: 't6', member_id: 'm1' },
      ],
      events: [
        { id: 'e1', title: 'Teambesprechung', body: '', starts_at: at(1, 9), ends_at: at(1, 10), all_day: false },
        { id: 'e2', title: 'Messe', body: 'Stand 12, Halle B', starts_at: at(7, 12), ends_at: at(9, 12), all_day: true },
      ],
    };
  }

  return {
    demo: true,
    email: 'alex@example.com',
    start(onAuth, onChange) {
      addEventListener('storage', onChange);
      onAuth();
    },
    load: async () => read(),
    async insert(table, row) {
      const data = read();
      data[table].push({ id: String(Math.random()).slice(2), folder_id: null, parent_id: null, status: 'open', position: Date.now(), ...row });
      save(data);
    },
    async update(table, id, patch) {
      const data = read();
      Object.assign(data[table].find((r) => r.id === id), patch);
      save(data);
    },
    async remove(table, id) {
      const data = read();
      const has = (t, key) => data[t].some((r) => r.id === key);
      data[table] = data[table].filter((r) => r.id !== id);
      for (let before = -1; before !== data.todos.length;) {   // Unter-Todos gehen mit
        before = data.todos.length;
        data.todos = data.todos.filter((t) => has('folders', t.folder_id) || has('todos', t.parent_id));
      }
      data.assignments = data.assignments.filter((a) => has('todos', a.todo_id) && has('members', a.member_id));
      save(data);
    },
  };
}
