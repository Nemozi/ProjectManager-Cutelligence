// Zwei austauschbare Datenquellen mit derselben Schnittstelle:
//   LocalBackend    – Demo-Modus, speichert im localStorage
//   SupabaseBackend – Team-Modus
(function () {
  'use strict';

  function uid() {
    if (crypto.randomUUID) return crypto.randomUUID();
    const b = crypto.getRandomValues(new Uint8Array(16));
    b[6] = (b[6] & 15) | 64;
    b[8] = (b[8] & 63) | 128;
    const h = [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  // ---------- Demo ----------------------------------------------------------

  const KEY = 'teamboard-demo-v1';
  const USER_KEY = 'teamboard-demo-user';

  function demoData() {
    const at = (days, h, m = 0) => {
      const d = new Date();
      d.setDate(d.getDate() + days);
      d.setHours(h, m, 0, 0);
      return d.toISOString();
    };
    const now = new Date().toISOString();
    const [alex, kim, robin] = [uid(), uid(), uid()];
    const [mkt, fin, prod] = [uid(), uid(), uid()];
    const todos = [];
    const todo_assignees = [];
    const add = (folder_id, title, status, due_at, who, body = '', parent_id = null) => {
      const id = uid();
      todos.push({
        id, folder_id, parent_id, title, body, due_at, status, created_by: alex,
        created_at: new Date(Date.now() + todos.length).toISOString(), updated_at: now,
        completed_at: status === 'done' ? now : null,
      });
      who.forEach((user_id) => todo_assignees.push({ todo_id: id, user_id }));
      return id;
    };

    const web = add(mkt, 'Neue Website veröffentlichen', 'progress', at(6, 12), [alex, kim],
`Die neue Website soll **vor dem Messeauftritt** online sein.

## Umfang

| Seite | Inhalt | Stand |
| --- | --- | --- |
| Startseite | Claim, Referenzen | fertig |
| Leistungen | drei Angebote | in Arbeit |
| Kontakt | Formular, Karte | offen |

## Vor dem Livegang

- [x] Domain umziehen
- [ ] Impressum und Datenschutz prüfen
- [ ] Auf dem Handy testen
`);
    add(mkt, 'Texte für die Leistungsseite schreiben', 'progress', at(1, 17), [kim], '', web);
    const photos = add(mkt, 'Teamfotos organisieren', 'open', at(3, 10), [alex], 'Kurz und unkompliziert, am besten bei Tageslicht.', web);
    add(mkt, 'Termin mit Fotograf vereinbaren', 'open', at(0, 23, 30), [], '', photos);
    add(mkt, 'Startseite gestalten', 'done', at(-2, 12), [kim], '', web);
    add(mkt, 'Newsletter vorbereiten', 'open', null, []);
    add(fin, 'Belege an die Steuerberatung schicken', 'open', at(-1, 18), [alex],
      '1. Kontoauszüge exportieren\n2. Offene Belege nachreichen\n3. Alles als **eine** PDF senden');
    add(fin, 'Angebot für Versicherung vergleichen', 'open', at(12, 9), [robin]);
    add(prod, 'Feedback der ersten Kunden auswerten', 'progress', at(2, 15), [robin, alex]);
    add(prod, 'Preise für das kommende Jahr festlegen', 'open', at(20, 11), []);

    return {
      profiles: [
        { id: alex, name: 'Alex Muster', email: 'alex@example.com', role: 'admin', active: true, created_at: now },
        { id: kim, name: 'Kim Beispiel', email: 'kim@example.com', role: 'member', active: true, created_at: now },
        { id: robin, name: 'Robin Demo', email: 'robin@example.com', role: 'member', active: true, created_at: now },
      ],
      invites: [],
      folders: [
        { id: mkt, name: 'Marketing', icon: 'megaphone', color: 'orange', created_at: at(-9, 9) },
        { id: fin, name: 'Finanzen', icon: 'euro', color: 'blue', created_at: at(-8, 9) },
        { id: prod, name: 'Produkt', icon: 'box', color: 'purple', created_at: at(-7, 9) },
      ],
      todos,
      todo_assignees,
    };
  }

  class LocalBackend {
    constructor() {
      this.mode = 'demo';
    }

    read() {
      try {
        const d = JSON.parse(localStorage.getItem(KEY));
        if (d && d.profiles) return d;
      } catch { /* beschädigte Demo-Daten werden ersetzt */ }
      const fresh = demoData();
      this.write(fresh);
      return fresh;
    }

    write(d) {
      localStorage.setItem(KEY, JSON.stringify(d));
    }

    async init(onChange) {
      const d = this.read();
      const saved = sessionStorage.getItem(USER_KEY);
      this.userId = d.profiles.some((p) => p.id === saved && p.active) ? saved : d.profiles[0].id;
      window.addEventListener('storage', (e) => e.key === KEY && onChange());
    }

    switchUser(id) {
      sessionStorage.setItem(USER_KEY, id);
      this.userId = id;
    }

    reset() {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(USER_KEY);
      this.userId = this.read().profiles[0].id;
    }

    async load() {
      return this.read();
    }

    async insert(table, row) {
      const d = this.read();
      d[table].push(row);
      this.write(d);
    }

    async update(table, id, patch) {
      const d = this.read();
      const row = d[table].find((r) => r.id === id);
      if (!row) throw new Error('Der Eintrag wurde inzwischen gelöscht.');
      Object.assign(row, patch);
      if (table === 'todos') {
        row.updated_at = new Date().toISOString();
        if (patch.status) row.completed_at = patch.status === 'done' ? row.updated_at : null;
        if (patch.folder_id) {
          const move = (pid) => d.todos.filter((t) => t.parent_id === pid).forEach((t) => {
            t.folder_id = patch.folder_id;
            move(t.id);
          });
          move(id);
        }
      }
      this.write(d);
    }

    async remove(table, id) {
      const d = this.read();
      const gone = new Set();
      const drop = (tid) => {
        gone.add(tid);
        d.todos.filter((t) => t.parent_id === tid).forEach((t) => drop(t.id));
      };
      if (table === 'todos') drop(id);
      else d[table] = d[table].filter((r) => r.id !== id);
      if (table === 'folders') d.todos.filter((t) => t.folder_id === id).forEach((t) => gone.add(t.id));
      d.todos = d.todos.filter((t) => !gone.has(t.id));
      d.todo_assignees = d.todo_assignees.filter((a) => !gone.has(a.todo_id));
      this.write(d);
    }

    async assign(todo_id, user_id) {
      const d = this.read();
      if (!d.todo_assignees.some((a) => a.todo_id === todo_id && a.user_id === user_id)) {
        d.todo_assignees.push({ todo_id, user_id });
      }
      this.write(d);
    }

    async unassign(todo_id, user_id) {
      const d = this.read();
      d.todo_assignees = d.todo_assignees.filter((a) => !(a.todo_id === todo_id && a.user_id === user_id));
      this.write(d);
    }

    async currentBody(id) {
      return this.read().todos.find((t) => t.id === id)?.body;
    }

    // Im Demo-Modus gibt es keine Registrierung: Der Nutzer ist sofort dabei.
    async invite({ name, email, role }) {
      const d = this.read();
      if (d.profiles.some((p) => p.email === email)) throw new Error('Diese E-Mail ist bereits im Team.');
      d.profiles.push({ id: uid(), name, email, role, active: true, created_at: new Date().toISOString() });
      this.write(d);
      return null;
    }
  }

  // ---------- Supabase ------------------------------------------------------

  const LIB = {
    src: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js',
    integrity: 'sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p',
  };

  function loadScript({ src, integrity }) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      Object.assign(s, { src, integrity, crossOrigin: 'anonymous', onload: resolve });
      s.onerror = () => reject(new Error('Die Supabase-Bibliothek konnte nicht geladen werden. Bitte Internetverbindung prüfen.'));
      document.head.append(s);
    });
  }

  class SupabaseBackend {
    constructor(url, key) {
      this.mode = 'team';
      this.url = url;
      this.key = key;
      this.userId = null;
    }

    async init(onChange, onSignedOut) {
      await loadScript(LIB);
      this.sb = window.supabase.createClient(this.url, this.key);
      this.onChange = onChange;
      const { data, error } = await this.sb.auth.getSession();
      if (error) throw error;
      this.setUser(data.session?.user);
      this.sb.auth.onAuthStateChange((event) => {
        // Supabase-Aufrufe direkt in diesem Callback können blockieren.
        if (event === 'SIGNED_OUT' && this.userId) setTimeout(() => { this.setUser(null); onSignedOut(); });
      });
    }

    setUser(user) {
      this.userId = user?.id ?? null;
      if (this.channel) {
        this.sb.removeChannel(this.channel);
        this.channel = null;
      }
      if (this.userId) {
        this.channel = this.sb.channel('teamboard')
          .on('postgres_changes', { event: '*', schema: 'public' }, () => this.onChange())
          .subscribe();
      }
    }

    async signIn(email, password) {
      const { data, error } = await this.sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
      this.setUser(data.user);
    }

    // Liefert false, wenn die E-Mail erst noch bestätigt werden muss.
    async signUp(email, password, invite_code) {
      const { data, error } = await this.sb.auth.signUp({ email, password, options: { data: { invite_code } } });
      if (error) throw error;
      if (!data.session) return false;
      this.setUser(data.user);
      return true;
    }

    async signOut() {
      this.setUser(null);
      await this.sb.auth.signOut({ scope: 'local' });
    }

    async changePassword(password) {
      const { error } = await this.sb.auth.updateUser({ password });
      if (error) throw error;
    }

    // Supabase liefert höchstens 1000 Zeilen pro Anfrage.
    async all(table, ...order) {
      const rows = [];
      for (let from = 0; ; from += 1000) {
        let q = this.sb.from(table).select('*');
        order.forEach((c) => { q = q.order(c); });
        const { data, error } = await q.range(from, from + 999);
        if (error) throw error;
        rows.push(...data);
        if (data.length < 1000) return rows;
      }
    }

    async load() {
      const [profiles, invites, folders, todos, todo_assignees] = await Promise.all([
        this.all('profiles', 'created_at', 'id'),
        this.all('invites', 'created_at', 'id'),
        this.all('folders', 'created_at', 'id'),
        this.all('todos', 'created_at', 'id'),
        this.all('todo_assignees', 'todo_id', 'user_id'),
      ]);
      return { profiles, invites, folders, todos, todo_assignees };
    }

    async insert(table, row) {
      const { error } = await this.sb.from(table).insert(row);
      if (error) throw error;
    }

    async update(table, id, patch) {
      const { data, error } = await this.sb.from(table).update(patch).eq('id', id).select('id');
      if (error) throw error;
      if (!data.length) throw new Error('Der Eintrag wurde inzwischen gelöscht oder du hast keinen Zugriff mehr.');
    }

    async remove(table, id) {
      const { error } = await this.sb.from(table).delete().eq('id', id);
      if (error) throw error;
    }

    async assign(todo_id, user_id) {
      const { error } = await this.sb.from('todo_assignees').insert({ todo_id, user_id });
      if (error && error.code !== '23505') throw error;   // bereits eingetragen
    }

    async unassign(todo_id, user_id) {
      const { error } = await this.sb.from('todo_assignees').delete().eq('todo_id', todo_id).eq('user_id', user_id);
      if (error) throw error;
    }

    async currentBody(id) {
      const { data, error } = await this.sb.from('todos').select('body').eq('id', id).maybeSingle();
      if (error) throw error;
      return data?.body;
    }

    async invite(row) {
      const { data, error } = await this.sb.from('invites').insert(row).select('*').single();
      if (error?.code === '23505') throw new Error('Für diese E-Mail gibt es schon eine Einladung.');
      if (error) throw error;
      return data;
    }
  }

  window.Backend = {
    uid,
    create(cfg) {
      return cfg.supabaseUrl && cfg.supabaseKey
        ? new SupabaseBackend(cfg.supabaseUrl.trim(), cfg.supabaseKey.trim())
        : new LocalBackend();
    },
  };
})();
