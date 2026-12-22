-- The Drew Gallery. Run in the existing project after the secure1 site is live.
-- This changes read permissions, not your artwork, editor list or login accounts.
begin;

do $$
begin
  if not exists (select 1 from public.gallery_catalog where id = 1)
     or exists (select 1 from public.gallery_catalog c,
          lateral jsonb_array_elements(c.sections) s
          where jsonb_typeof(s->'items') is distinct from 'array') then
    raise exception 'Save the current catalog in Artist Studio before running this update.';
  end if;
end $$;

alter table private.gallery_editors enable row level security;
alter table public.gallery_catalog enable row level security;
alter table public.gallery_layouts enable row level security;
revoke all on private.gallery_editors from public, anon, authenticated;
revoke all on public.gallery_catalog, public.gallery_layouts from public, anon;
revoke all on function public.is_gallery_editor() from public, anon;
grant execute on function public.is_gallery_editor() to authenticated;

drop policy if exists "Read portfolio sections" on public.gallery_catalog;
create policy "Read portfolio sections" on public.gallery_catalog for select
  to authenticated using ((select public.is_gallery_editor()));
drop policy if exists "View layout" on public.gallery_layouts;
create policy "View layout" on public.gallery_layouts for select
  to authenticated using ((select public.is_gallery_editor()));
drop policy if exists "Published gallery photos" on storage.objects;
create policy "Published gallery photos" on storage.objects for select
  to authenticated using (bucket_id = 'drew-gallery' and (select public.is_gallery_editor()));

-- Only project an explicit list of visitor-facing properties. Preserve visual order.
create or replace function public.published_gallery()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('sections',coalesce(jsonb_agg(
    jsonb_build_object('id',s->>'id','name',s->>'name',
      'cover',case when visible.photos @> jsonb_build_array(jsonb_build_object('path',s->>'cover'))
        then s->>'cover' end,
      'items',visible.photos) order by section_order), '[]'::jsonb))
  from public.gallery_catalog c
  cross join lateral jsonb_array_elements(c.sections) with ordinality as sections(s,section_order)
  cross join lateral (
    select coalesce(jsonb_agg(jsonb_build_object('path',p->>'path',
      'title',p->>'title','alt',p->>'alt','star',p->'star') order by photo_order),'[]'::jsonb) as photos
    from jsonb_array_elements(s->'items') with ordinality as items(p,photo_order)
    where coalesce(p->>'hidden','false') = 'false'
      and coalesce(p->>'removed','false') = 'false'
      and coalesce(p->>'deleted','false') = 'false'
  ) visible
  where c.id = 1 and coalesce(s->>'deleted','false') = 'false'
    and coalesce(s->>'removed','false') = 'false'
$$;
revoke all on function public.published_gallery() from public;
grant execute on function public.published_gallery() to anon, authenticated;
notify pgrst, 'reload schema';
commit;
