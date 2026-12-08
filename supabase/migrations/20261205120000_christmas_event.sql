-- Requires accounts.sql and the profile class selections migration.
begin;

create schema christmas_2026;
revoke all on schema christmas_2026 from public, anon, authenticated;

-- Enrollment is assigned by a project administrator separately from opting in.
create table christmas_2026.roster (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table christmas_2026.participants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  public_id uuid not null unique default gen_random_uuid(),
  display_name text not null check (char_length(display_name) between 1 and 28
    and display_name ~ '[^[:space:]]' and display_name !~ '[@[:cntrl:]]'),
  active boolean not null
);

create unique index christmas_active_display_name on christmas_2026.participants(lower(display_name)) where active;

create table christmas_2026.gifts (
  id uuid primary key default gen_random_uuid(),
  sender uuid references auth.users(id) on delete set null,
  recipient uuid not null references auth.users(id) on delete cascade,
  sender_name text not null,
  recipient_name text not null,
  design text not null check (design in ('holly', 'star', 'snow')),
  wish text not null check (char_length(wish) <= 280 and wish ~ '[^[:space:]]'),
  created_at timestamptz not null default clock_timestamp(),
  opened_at timestamptz,
  unique (sender, recipient),
  check (sender <> recipient)
);
create index christmas_gift_inbox on christmas_2026.gifts(recipient, created_at);

create table christmas_2026.reports (
  gift_id uuid primary key references christmas_2026.gifts(id) on delete cascade,
  reason text not null check (char_length(reason) <= 240 and reason ~ '[^[:space:]]'),
  reported_at timestamptz not null default clock_timestamp()
);

alter table christmas_2026.roster enable row level security;
alter table christmas_2026.participants enable row level security;
alter table christmas_2026.gifts enable row level security;
alter table christmas_2026.reports enable row level security;
revoke all on all tables in schema christmas_2026 from public, anon, authenticated, service_role;

create function christmas_2026.require_member()
returns uuid language plpgsql stable set search_path = '' as $$
declare actor uuid := auth.uid();
begin
  -- These are the existing school streams required by Classboard's signed-in class gate.
  if actor is null or not exists (
    select 1 from public.profiles p where p.id = actor
      and p.ec_class is not null and p.ee_class is not null and p.math_class is not null
  ) then raise exception 'Complete your Classboard class selections to join.'; end if;
  if public.my_role() <> 'admin' and not exists (select 1 from christmas_2026.roster r where r.user_id = actor) then
    raise exception 'Your account is not on the Christmas event roster. Ask a class administrator for access.';
  end if;
  return actor;
end;
$$;

create function christmas_2026.event_now()
returns timestamptz language sql volatile set search_path = '' as $$ select clock_timestamp() $$;

create function christmas_2026.unlock_at()
returns timestamptz language sql immutable set search_path = '' as $$
  select timestamptz '2026-12-25 00:00:00+08'
$$;

create function public.christmas_2026_state()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := christmas_2026.require_member();
  participant christmas_2026.participants%rowtype;
  server_now timestamptz := christmas_2026.event_now();
begin
  select * into participant from christmas_2026.participants where user_id = actor;
  return jsonb_build_object(
    'server_now', server_now,
    'unlock_at', christmas_2026.unlock_at(),
    'unlocked', server_now >= christmas_2026.unlock_at(),
    'participant', case when participant.user_id is not null then
      jsonb_build_object('display_name', participant.display_name, 'active', participant.active) end,
    'directory', case when participant.active and server_now < christmas_2026.unlock_at() then coalesce((
      select jsonb_agg(jsonb_build_object('id', p.public_id, 'display_name', p.display_name)
        order by p.display_name, p.user_id)
      from christmas_2026.participants p join public.profiles account on account.id = p.user_id
      where p.active and p.user_id <> actor
        and (account.role = 'admin' or exists (select 1 from christmas_2026.roster r where r.user_id = p.user_id))
        and account.ec_class is not null and account.ee_class is not null and account.math_class is not null
    ), '[]'::jsonb) else '[]'::jsonb end,
    -- Locked and unopened packages deliberately carry no sender or message fields.
    'inbox', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', g.id, 'design', g.design,
        'opened', g.opened_at is not null and server_now >= christmas_2026.unlock_at(),
        'reported', r.gift_id is not null
      ) order by g.created_at, g.id)
      from christmas_2026.gifts g left join christmas_2026.reports r on r.gift_id = g.id
      where g.recipient = actor
    ), '[]'::jsonb),
    'sent', coalesce((
      select jsonb_agg(jsonb_build_object('id', g.id, 'design', g.design,
        'recipient_name', g.recipient_name, 'wish', g.wish) order by g.created_at desc, g.id)
      from christmas_2026.gifts g where g.sender = actor
    ), '[]'::jsonb)
  );
end;
$$;

create function public.christmas_2026_participate(p_active boolean, p_name text)
returns void language plpgsql security definer set search_path = '' as $$
declare actor uuid := christmas_2026.require_member();
begin
  if p_active is false then
    update christmas_2026.participants set active = false where user_id = actor;
    return;
  end if;
  if p_active is null or p_name is null or char_length(btrim(p_name)) not between 1 and 28
    or p_name !~ '[^[:space:]]' or p_name ~ '[@[:cntrl:]]' then
    raise exception 'Choose a display name of 1–28 characters without an email address.';
  end if;
  if christmas_2026.event_now() >= christmas_2026.unlock_at() then
    raise exception 'Participation for sending gifts has closed.';
  end if;
  insert into christmas_2026.participants(user_id, display_name, active)
    values (actor, btrim(p_name), true)
    on conflict (user_id) do update set display_name = excluded.display_name, active = true;
exception when unique_violation then
  raise exception 'That display name is already in use. Choose a different one.';
end;
$$;

create function public.christmas_2026_send(p_recipient uuid, p_design text, p_wish text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := christmas_2026.require_member();
  recipient_id uuid;
  from_name text;
  to_name text;
begin
  select p.user_id into recipient_id from christmas_2026.participants p where p.public_id = p_recipient;
  if recipient_id = actor then raise exception 'Choose a classmate.'; end if;
  if recipient_id is null then raise exception 'This classmate is not accepting gifts.'; end if;
  if p_design is null or p_design not in ('holly', 'star', 'snow') then raise exception 'Choose a gift design.'; end if;
  if p_wish is null or char_length(p_wish) > 280 or p_wish !~ '[^[:space:]]' then
    raise exception 'Write a wish of 1–280 characters.';
  end if;
  -- Serialize one sender's concurrent sends. Share locks keep opt-outs consistent with delivery.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('christmas-2026:' || actor::text, 0));
  perform p.user_id from christmas_2026.participants p
    where p.user_id in (actor, recipient_id) order by p.user_id for share;
  if christmas_2026.event_now() >= christmas_2026.unlock_at() then raise exception 'Gift sending has closed.'; end if;
  select p.display_name into from_name from christmas_2026.participants p where p.user_id = actor and p.active;
  select p.display_name into to_name from christmas_2026.participants p join public.profiles account on account.id = p.user_id
    where p.user_id = recipient_id and p.active
      and (account.role = 'admin' or exists (select 1 from christmas_2026.roster r where r.user_id = p.user_id))
      and account.ec_class is not null and account.ee_class is not null and account.math_class is not null;
  if from_name is null then raise exception 'Opt in before sending gifts.'; end if;
  if to_name is null then raise exception 'This classmate is not accepting gifts.'; end if;
  if (select count(*) from christmas_2026.gifts where sender = actor) >= 10 then
    raise exception 'You have sent all 10 of your gifts.';
  end if;
  insert into christmas_2026.gifts(sender, recipient, sender_name, recipient_name, design, wish)
    values (actor, recipient_id, from_name, to_name, p_design, btrim(p_wish))
    on conflict (sender, recipient) do nothing;
  if not found then raise exception 'You have already sent a gift to this classmate.'; end if;
end;
$$;

create function public.christmas_2026_open(p_gift uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := christmas_2026.require_member();
  gift christmas_2026.gifts%rowtype;
  server_now timestamptz := christmas_2026.event_now();
begin
  if server_now < christmas_2026.unlock_at() then raise exception 'Presents are still locked.'; end if;
  update christmas_2026.gifts set opened_at = coalesce(opened_at, server_now)
    where id = p_gift and recipient = actor returning * into gift;
  if not found then raise exception 'This present is unavailable.'; end if;
  return jsonb_build_object('sender_name', gift.sender_name, 'wish', gift.wish);
end;
$$;

create function public.christmas_2026_report(p_gift uuid, p_reason text)
returns void language plpgsql security definer set search_path = '' as $$
declare actor uuid := christmas_2026.require_member();
begin
  if christmas_2026.event_now() < christmas_2026.unlock_at() or not exists (
    select 1 from christmas_2026.gifts where id = p_gift and recipient = actor and opened_at is not null
  ) then raise exception 'Open your present before reporting it.'; end if;
  if p_reason is null or char_length(p_reason) > 240 or p_reason !~ '[^[:space:]]' then
    raise exception 'Enter a report reason of 1–240 characters.';
  end if;
  insert into christmas_2026.reports(gift_id, reason) values (p_gift, btrim(p_reason))
    on conflict (gift_id) do nothing;
end;
$$;

create function public.christmas_2026_moderation()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform christmas_2026.require_member();
  if public.my_role() <> 'admin' then raise exception 'Administrator access required.'; end if;
  if christmas_2026.event_now() < christmas_2026.unlock_at() then return '[]'::jsonb; end if;
  return coalesce((
    select jsonb_agg(jsonb_build_object('id', g.id, 'sender_name', g.sender_name,
      'recipient_name', g.recipient_name, 'wish', g.wish, 'reason', r.reason,
      'sender_id', g.sender, 'recipient_id', g.recipient) order by r.reported_at desc, g.id)
    from christmas_2026.reports r join christmas_2026.gifts g on g.id = r.gift_id
  ), '[]'::jsonb);
end;
$$;

revoke all on all functions in schema christmas_2026 from public, anon, authenticated, service_role;
revoke all on function public.christmas_2026_state(), public.christmas_2026_participate(boolean,text),
  public.christmas_2026_send(uuid,text,text), public.christmas_2026_open(uuid), public.christmas_2026_report(uuid,text),
  public.christmas_2026_moderation() from public, anon, authenticated, service_role;
grant execute on function public.christmas_2026_state(), public.christmas_2026_participate(boolean,text),
  public.christmas_2026_send(uuid,text,text), public.christmas_2026_open(uuid), public.christmas_2026_report(uuid,text),
  public.christmas_2026_moderation() to authenticated;

notify pgrst, 'reload schema';
commit;
