-- Run in a NEW Supabase project. No credentials go in this file.
begin;
create schema if not exists private;
create table if not exists private.gallery_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
revoke all on private.gallery_editors from public, anon, authenticated;
alter table private.gallery_editors enable row level security;

create or replace function public.is_gallery_editor()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from private.gallery_editors where user_id = auth.uid());
$$;
revoke all on function public.is_gallery_editor() from public, anon;
grant execute on function public.is_gallery_editor() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('drew-gallery', 'drew-gallery', true, 4194304, array['image/webp','image/jpeg']);

create policy "Published gallery photos" on storage.objects for select
to anon, authenticated using (bucket_id = 'drew-gallery');

create policy "Editors publish gallery photos" on storage.objects for insert
to authenticated with check (
  bucket_id = 'drew-gallery' and (select public.is_gallery_editor())
  and name ~ '^(portraits|drawing-portfolio|paint-portfolio|black-and-white|casual-color|events-marketing|couples-shoot|halloween|valentines)/[0-9a-f-]{36}[.](webp|jpg)$'
);

create policy "Editors remove gallery photos" on storage.objects for delete
to authenticated using (bucket_id = 'drew-gallery' and (select public.is_gallery_editor()));
create table public.gallery_layouts (
  category text primary key check (category in ('portraits','drawing-portfolio','paint-portfolio',
    'black-and-white','casual-color','events-marketing','couples-shoot','halloween','valentines')),
  sequence text[] not null default '{}',
  hidden text[] not null default '{}'
);
alter table public.gallery_layouts enable row level security;
revoke all on public.gallery_layouts from anon, authenticated;
grant select on public.gallery_layouts to anon, authenticated;
grant insert, update on public.gallery_layouts to authenticated;
create policy "View layout" on public.gallery_layouts for select to anon, authenticated using (true);
create policy "Create layout" on public.gallery_layouts for insert to authenticated
  with check ((select public.is_gallery_editor()));
create policy "Edit layout" on public.gallery_layouts for update to authenticated
  using ((select public.is_gallery_editor())) with check ((select public.is_gallery_editor()));
commit;
