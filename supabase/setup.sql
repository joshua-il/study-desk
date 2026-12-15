-- Study desk: one-time Supabase setup.
-- Paste this whole file into Supabase > SQL Editor > New query, change the
-- email on the last line to the one you sign in with, then press Run.

-- Everything the app saves (documents, highlights, cards, boards...) lives in
-- one table: one row per saved item, grouped by collection.
create table if not exists public.desk_docs (
  col        text not null,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (col, id)
);
create index if not exists desk_docs_sid on public.desk_docs (col, (data->>'sid'));

-- People who may change the desk. Everyone else can only look.
create table if not exists public.desk_editors (
  email text primary key
);

create or replace function public.is_desk_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.desk_editors
                 where lower(email) = lower(coalesce(auth.jwt()->>'email', '')));
$$;
grant execute on function public.is_desk_editor() to anon, authenticated;

alter table public.desk_docs    enable row level security;
alter table public.desk_editors enable row level security;

drop policy if exists "anyone reads the desk"   on public.desk_docs;
drop policy if exists "editors add"             on public.desk_docs;
drop policy if exists "editors change"          on public.desk_docs;
drop policy if exists "editors remove"          on public.desk_docs;
create policy "anyone reads the desk" on public.desk_docs for select using (true);
create policy "editors add"    on public.desk_docs for insert to authenticated with check (public.is_desk_editor());
create policy "editors change" on public.desk_docs for update to authenticated using (public.is_desk_editor()) with check (public.is_desk_editor());
create policy "editors remove" on public.desk_docs for delete to authenticated using (public.is_desk_editor());

-- PDFs and cut-out images: a public bucket (anyone with the link can read a
-- file), only editors can upload or delete. 50 MB per file on the free plan.
insert into storage.buckets (id, name, public)
values ('desk', 'desk', true)
on conflict (id) do update set public = true;

drop policy if exists "desk files readable" on storage.objects;
drop policy if exists "desk editors upload" on storage.objects;
drop policy if exists "desk editors update" on storage.objects;
drop policy if exists "desk editors delete" on storage.objects;
create policy "desk files readable" on storage.objects for select using (bucket_id = 'desk');
create policy "desk editors upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'desk' and public.is_desk_editor());
create policy "desk editors update" on storage.objects for update to authenticated
  using (bucket_id = 'desk' and public.is_desk_editor());
create policy "desk editors delete" on storage.objects for delete to authenticated
  using (bucket_id = 'desk' and public.is_desk_editor());

-- Your sign-in email (add more lines for other editors):
insert into public.desk_editors (email) values ('YOUR-EMAIL-HERE') on conflict do nothing;
