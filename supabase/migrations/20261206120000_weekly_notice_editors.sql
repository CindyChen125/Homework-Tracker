-- Apply after the Weekly Notice migration.
begin;

alter table public.profiles
  add column if not exists weekly_notice_editor boolean not null default false;

-- Existing profile UPDATE RLS restricts permission changes to admins. Class
-- selection and account creation RPCs do not write this column.
create or replace function public.can_edit_weekly_notice()
returns boolean language sql stable security definer set search_path = '' as $$
  select (select auth.uid()) is not null and (
    public.can_manage_news() or exists (
      select 1 from public.profiles p
      where p.id = (select auth.uid()) and p.weekly_notice_editor
    )
  )
$$;
revoke all on function public.can_edit_weekly_notice() from public, anon;
grant execute on function public.can_edit_weekly_notice() to authenticated;

drop policy if exists "weekly notice news manager writes" on public.weekly_notice;

drop policy if exists "weekly notice editor insert" on public.weekly_notice;
create policy "weekly notice editor insert" on public.weekly_notice for insert to authenticated
  with check ((select public.can_edit_weekly_notice()));

drop policy if exists "weekly notice editor update" on public.weekly_notice;
create policy "weekly notice editor update" on public.weekly_notice for update to authenticated
  using ((select public.can_edit_weekly_notice()))
  with check ((select public.can_edit_weekly_notice()));

drop policy if exists "weekly notice news manager delete" on public.weekly_notice;
create policy "weekly notice news manager delete" on public.weekly_notice for delete to authenticated
  using ((select auth.uid()) is not null and (select public.can_manage_news()));

notify pgrst, 'reload schema';
commit;
