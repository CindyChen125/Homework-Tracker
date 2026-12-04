-- Requires Class News and authenticated class access migrations.
begin;

create table public.weekly_notice (
  id smallint primary key default 1 check (id = 1),
  week_number smallint not null check (week_number between 1 and 53),
  starts_on date not null check (starts_on between date '0001-01-01' and date '9999-12-31'),
  ends_on date not null check (ends_on between starts_on and date '9999-12-31'),
  body text not null check (char_length(body) <= 16000 and body ~ '[^[:space:]]')
);

alter table public.weekly_notice enable row level security;
revoke all on public.weekly_notice from public, anon, authenticated;
grant select, insert, update, delete on public.weekly_notice to authenticated;

create policy "weekly notice authenticated read" on public.weekly_notice for select to authenticated
  using ((select auth.uid()) is not null);

create policy "weekly notice news manager writes" on public.weekly_notice for all to authenticated
  using ((select auth.uid()) is not null and (select public.can_manage_news()))
  with check ((select auth.uid()) is not null and (select public.can_manage_news()));

notify pgrst, 'reload schema';
commit;
