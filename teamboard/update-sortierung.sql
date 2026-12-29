-- Einmal im Supabase-Dashboard unter "SQL Editor" ausführen, bevor die neuen Dateien online gehen.
-- Bestehende Todos bleiben erhalten und behalten ihre bisherige Reihenfolge.
begin;
alter table public.todos
  add column position bigint not null default (extract(epoch from clock_timestamp()) * 1000)::bigint;
update public.todos set position = (extract(epoch from created_at) * 1000)::bigint;
commit;

notify pgrst, 'reload schema';
