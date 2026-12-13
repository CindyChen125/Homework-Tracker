begin;

alter table public.profiles
  add column if not exists homeroom_teacher boolean not null default false;

create or replace function public.is_homeroom_teacher()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and homeroom_teacher
  )
$$;

revoke all on function public.is_homeroom_teacher() from public, anon;
grant execute on function public.is_homeroom_teacher() to authenticated;

drop policy if exists "homework class read guard" on public.items;
create policy "homework class read guard" on public.items as restrictive
  for select to authenticated
  using (public.can_see_homework(subject) or (select public.is_homeroom_teacher()));

commit;
