-- Apply after the Christmas event migration. Account links are assigned explicitly.
begin;

create table christmas_2026.ornaments (
  slot smallint primary key check (slot between 1 and 28),
  display_name text not null unique,
  user_id uuid unique references auth.users(id) on delete set null
);
alter table christmas_2026.ornaments enable row level security;
revoke all on christmas_2026.ornaments from public, anon, authenticated, service_role;

insert into christmas_2026.ornaments (slot, display_name)
select slot, 'Ornament ' || slot from generate_series(1, 28) as slots(slot);

create function public.christmas_2026_roster()
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  perform christmas_2026.require_member();
  if public.my_role() <> 'admin' then raise exception 'Administrator access required.'; end if;
  return (select jsonb_agg(jsonb_build_object('slot', o.slot, 'display_name', o.display_name,
    'account_id', o.user_id) order by o.slot) from christmas_2026.ornaments o);
end;
$$;

create function public.christmas_2026_link_ornament(p_slot smallint, p_account uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform christmas_2026.require_member();
  if public.my_role() <> 'admin' then raise exception 'Administrator access required.'; end if;
  if p_account is not null and not exists (select 1 from auth.users u where u.id = p_account) then
    raise exception 'That account does not exist. Link it after the classmate registers.';
  end if;
  update christmas_2026.ornaments set user_id = p_account where slot = p_slot;
  if not found then raise exception 'That ornament does not exist.'; end if;
  if p_account is not null then
    insert into christmas_2026.roster(user_id) values (p_account) on conflict do nothing;
  end if;
exception when unique_violation then
  raise exception 'That account is already linked to another ornament.';
end;
$$;

create or replace function public.christmas_2026_state()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := christmas_2026.require_member();
  participant christmas_2026.participants%rowtype;
  ornament_name text;
  server_now timestamptz := christmas_2026.event_now();
begin
  select * into participant from christmas_2026.participants where user_id = actor;
  select o.display_name into ornament_name from christmas_2026.ornaments o where o.user_id = actor;
  return jsonb_build_object(
    'server_now', server_now,
    'unlock_at', christmas_2026.unlock_at(),
    'unlocked', server_now >= christmas_2026.unlock_at(),
    'participant', case when ornament_name is not null then
      jsonb_build_object('display_name', ornament_name, 'active', coalesce(participant.active, false)) end,
    'directory', case when ornament_name is not null and participant.active and server_now < christmas_2026.unlock_at() then coalesce((
      select jsonb_agg(jsonb_build_object('id', p.public_id, 'display_name', o.display_name,
        'slot', o.slot, 'is_self', p.user_id = actor) order by o.slot)
      from christmas_2026.ornaments o
      join christmas_2026.participants p on p.user_id = o.user_id
      join public.profiles account on account.id = p.user_id
      where p.active and account.ec_class is not null and account.ee_class is not null and account.math_class is not null
        and (account.role = 'admin' or exists (
          select 1 from christmas_2026.roster r where r.user_id = p.user_id
        ))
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

drop index christmas_2026.christmas_active_display_name;

create or replace function public.christmas_2026_participate(p_active boolean, p_name text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := christmas_2026.require_member();
  ornament_name text;
begin
  if p_active is false then
    update christmas_2026.participants set active = false where user_id = actor;
    return;
  end if;
  if p_active is not true then raise exception 'Choose whether to participate.'; end if;
  select o.display_name into ornament_name from christmas_2026.ornaments o where o.user_id = actor for share;
  if not found then raise exception 'Ask a class administrator to link your account to an ornament.'; end if;
  if christmas_2026.event_now() >= christmas_2026.unlock_at() then
    raise exception 'Participation for sending gifts has closed.';
  end if;
  -- Existing active and opted-out preferences stay on the account. Only an explicit opt-in changes them.
  insert into christmas_2026.participants(user_id, display_name, active)
    values (actor, ornament_name, true)
    on conflict (user_id) do update set active = true;
end;
$$;

create or replace function public.christmas_2026_send(p_recipient uuid, p_design text, p_wish text)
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
  perform o.slot from christmas_2026.ornaments o
    where o.user_id in (actor, recipient_id) order by o.slot for share;
  perform p.user_id from christmas_2026.participants p
    where p.user_id in (actor, recipient_id) order by p.user_id for share;
  if christmas_2026.event_now() >= christmas_2026.unlock_at() then raise exception 'Gift sending has closed.'; end if;
  select o.display_name into from_name
    from christmas_2026.participants p join christmas_2026.ornaments o on o.user_id = p.user_id
    where p.user_id = actor and p.active;
  select o.display_name into to_name
    from christmas_2026.participants p join christmas_2026.ornaments o on o.user_id = p.user_id
    join public.profiles account on account.id = p.user_id
    where p.user_id = recipient_id and p.active
      and (account.role = 'admin' or exists (
        select 1 from christmas_2026.roster r where r.user_id = p.user_id
      ))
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


revoke all on function public.christmas_2026_roster(), public.christmas_2026_link_ornament(smallint,uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.christmas_2026_roster(), public.christmas_2026_link_ornament(smallint,uuid) to authenticated;
notify pgrst, 'reload schema';
commit;
