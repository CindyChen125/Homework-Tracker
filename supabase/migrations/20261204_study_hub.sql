-- Apply after 20261117_homework_visibility.sql.
begin;

create function public.study_valid_practice(questions jsonb)
returns boolean language sql immutable strict set search_path = '' as $$
  select case when jsonb_typeof(questions) = 'array' then
    jsonb_array_length(questions) <= 8 and not exists (
      select 1
      from jsonb_array_elements(questions) as q(pair)
      where not (case when jsonb_typeof(pair) = 'array' then
        jsonb_array_length(pair) = 2
        and jsonb_typeof(pair -> 0) = 'string'
        and jsonb_typeof(pair -> 1) = 'string'
        and char_length(pair ->> 0) <= 500 and (pair ->> 0) ~ '[^[:space:]]'
        and char_length(pair ->> 1) <= 2000 and (pair ->> 1) ~ '[^[:space:]]'
      else false end)
    )
  else false end
$$;
revoke all on function public.study_valid_practice(jsonb) from public, anon;
grant execute on function public.study_valid_practice(jsonb) to authenticated;

create table public.study_resources (
  id uuid primary key default gen_random_uuid(),
  author_id uuid default auth.uid() references auth.users(id) on delete set null,
  subject_id text not null check (subject_id ~ '^[a-z0-9-]{1,64}$'),
  unit_id text not null check (unit_id ~ '^[a-z0-9-]{1,64}$'),
  topic_id text not null check (topic_id ~ '^[a-z0-9-]{1,64}$'),
  class_group text not null default 'all' check (class_group in (
    'all', 'EC(H)', 'EC(S+1)', 'EC(S+2)', 'EC(S)',
    'EE(H)', 'EE(S+1)', 'EE(S+2)', 'EE(S)',
    'Math(S+1)', 'Math(S+2)', 'Math(S+3)', 'Math(S)'
  )),
  title text not null check (char_length(title) <= 120 and title ~ '[^[:space:]]'),
  body text not null check (char_length(body) <= 16000 and body ~ '[^[:space:]]'),
  practice jsonb not null default '[]'::jsonb check (public.study_valid_practice(practice)),
  created_at timestamptz not null default now()
);

create index study_resources_order_idx on public.study_resources (created_at desc, id);
create index study_resources_author_idx on public.study_resources (author_id);
alter table public.study_resources enable row level security;

-- Editors can revise resources in their groups. Only the owner or an admin
-- may change an existing resource's audience.
create function public.study_keep_audience()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.class_group is distinct from old.class_group
      and old.author_id is distinct from auth.uid()
      and public.my_role() is distinct from 'admin' then
    raise exception 'Only the author or an admin may change a resource audience.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.study_keep_audience() from public, anon, authenticated;
create trigger study_keep_audience before update of class_group on public.study_resources
  for each row execute function public.study_keep_audience();

revoke all on public.study_resources from public, anon, authenticated;
grant select, delete on public.study_resources to authenticated;
grant insert (subject_id, unit_id, topic_id, class_group, title, body, practice),
      update (subject_id, unit_id, topic_id, class_group, title, body, practice)
  on public.study_resources to authenticated;

create policy "study read by class" on public.study_resources for select to authenticated
  using (public.can_see_homework(class_group));
create policy "study editor create" on public.study_resources for insert to authenticated
  with check (public.can_edit() and author_id = (select auth.uid()) and public.can_see_homework(class_group));
create policy "study editor update" on public.study_resources for update to authenticated
  using (public.can_edit() and public.can_see_homework(class_group))
  with check (public.can_edit() and public.can_see_homework(class_group));
create policy "study owner or admin delete" on public.study_resources for delete to authenticated
  using (public.can_edit() and public.can_see_homework(class_group)
    and (author_id = (select auth.uid()) or public.my_role() = 'admin'));

notify pgrst, 'reload schema';
commit;
