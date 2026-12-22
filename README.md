# Teamboard

Aufgabenverwaltung für kleine Teams. Statische Web-App ohne Build-Schritt, Datenbank und Anmeldung über Supabase.

## 1. Lokal ausprobieren

`index.html` doppelklicken. Solange in `config.js` keine Supabase-Daten stehen, läuft der Demo-Modus mit Beispieldaten, die nur in deinem Browser liegen. Unten links kannst du zwischen drei Beispielnutzern wechseln oder die Demo zurücksetzen.

Internet wird auch lokal gebraucht: Die Markdown-Bibliotheken kommen von jsDelivr.

## 2. Supabase einrichten

1. Auf supabase.com ein Projekt anlegen.
2. **Authentication → Sign In / Providers → Email**: „Confirm email“ **ausschalten**. Der eingebaute Mailversand von Supabase ist nur für Tests gedacht und erreicht deine Kollegen nicht. Registrieren kann sich trotzdem nur, wer einen gültigen Einladungscode hat.
3. In `supabase.sql` ganz unten deine E-Mail und deinen Namen eintragen.
4. Den gesamten Inhalt im **SQL Editor** ausführen. Das Ergebnis zeigt deinen Einladungscode.
5. Unter **Project Settings → API** die Projekt-URL und den *publishable* bzw. *anon* Key kopieren und in `config.js` eintragen.

Der anon Key darf öffentlich sein, die Zugriffsregeln (RLS) schützen die Daten. Den **secret / service_role Key niemals** eintragen.

## 3. Auf GitHub Pages veröffentlichen

1. Alle Dateien in ein Repository legen.
2. **Settings → Pages → Deploy from a branch**, Branch `main`, Ordner `/ (root)`.

Mit dem kostenlosen GitHub-Tarif muss das Repository öffentlich sein. Deine Todos liegen nicht darin. Trage deine E-Mail aber nur im SQL Editor ein, nicht in der hochgeladenen `supabase.sql`.

## 4. Team anlegen

1. Seite öffnen → **Ich habe eine Einladung** → E-Mail, Code aus Schritt 2.4 und ein Passwort eingeben. Du bist Admin.
2. **Team → Nutzer** → Name und E-Mail deiner Kollegen eintragen, Link kopieren und verschicken. Mach das auf der veröffentlichten Seite, denn der Link zeigt immer auf die Adresse, auf der er erstellt wurde.

Links gelten 14 Tage und nur einmal.

## Wer darf was?

| | Mitglied | Admin |
| --- | --- | --- |
| Ordner und Todos anlegen, ändern, löschen | ja | ja |
| Sich selbst eintragen | ja | ja |
| Andere eintragen | nein | ja |
| Nutzer einladen, sperren, Rolle ändern | nein | ja |

## Gut zu wissen

- **Passwort vergessen:** Ohne eigenen Mailserver gibt es keine Reset-Mail. Setze im SQL Editor ein vorläufiges Passwort, die Person ändert es danach unten links im Menü:

  ```sql
  update auth.users
     set encrypted_password = extensions.crypt('vorlaeufiges-passwort', extensions.gen_salt('bf'))
   where email = 'kollege@example.com';
  ```
- **Nutzer** immer über die Team-Seite hinzufügen. „Add user“ im Supabase-Dashboard wird absichtlich abgelehnt.
- **Kostenloser Supabase-Tarif:** Projekte werden nach etwa einer Woche ohne Nutzung pausiert und lassen sich im Dashboard wieder starten.
- **Name der App:** `appName` in `config.js`.

## Dateien

| Datei | Inhalt |
| --- | --- |
| `index.html` | Einstieg |
| `config.js` | App-Name und Supabase-Zugang |
| `css/style.css` | Design, hell und dunkel |
| `js/app.js` | Oberfläche |
| `js/backend.js` | Demo-Speicher und Supabase-Anbindung |
| `js/markdown.js` | Markdown-Anzeige und Editor-Werkzeuge |
| `supabase.sql` | Tabellen, Zugriffsregeln, erste Einladung |
