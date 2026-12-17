-- Run once after setup.sql. Existing artwork and layouts remain in place.
begin;
create table if not exists public.gallery_catalog (
  id integer primary key check (id = 1),
  revision integer not null default 0,
  sections jsonb not null check (jsonb_typeof(sections) = 'array')
);
insert into public.gallery_catalog (id, sections) values (1, '[{"id":"portraits","name":"Portraits"},{"id":"drawing-portfolio","name":"Drawing Portfolio"},{"id":"paint-portfolio","name":"Paint Portfolio"},{"id":"black-and-white","name":"Black & White"},{"id":"casual-color","name":"Casual Color"},{"id":"events-marketing","name":"Events & Marketing"},{"id":"couples-shoot","name":"Couples Shoot"},{"id":"halloween","name":"Halloween"},{"id":"valentines","name":"Valentines"}]')
  on conflict (id) do nothing;
alter table public.gallery_catalog enable row level security;
revoke all on public.gallery_catalog from anon, authenticated;
grant select on public.gallery_catalog to anon, authenticated;
grant update (sections, revision) on public.gallery_catalog to authenticated;
drop policy if exists "Read portfolio sections" on public.gallery_catalog;
create policy "Read portfolio sections" on public.gallery_catalog for select
  to anon, authenticated using (true);
drop policy if exists "Manage portfolio sections" on public.gallery_catalog;
create policy "Manage portfolio sections" on public.gallery_catalog for update
  to authenticated using ((select public.is_gallery_editor()))
  with check ((select public.is_gallery_editor()));

alter table public.gallery_layouts add column if not exists titles jsonb not null default '{}';
alter table public.gallery_layouts drop constraint if exists gallery_layouts_category_check;
alter table public.gallery_layouts add constraint gallery_layouts_category_check
  check (category ~ '^(portraits|drawing-portfolio|paint-portfolio|black-and-white|casual-color|events-marketing|couples-shoot|halloween|valentines|album-[0-9a-f-]{36})$');

drop policy if exists "Publish in custom sections" on storage.objects;
create policy "Publish in custom sections" on storage.objects for insert to authenticated
  with check (bucket_id = 'drew-gallery' and (select public.is_gallery_editor())
    and name ~ '^album-[0-9a-f-]{36}/[0-9a-f-]{36}[.](webp|jpg)$'
    and exists (select 1 from public.gallery_catalog c where
      c.sections @> jsonb_build_array(jsonb_build_object('id', split_part(storage.objects.name, '/', 1)))));
notify pgrst, 'reload schema';
commit;
