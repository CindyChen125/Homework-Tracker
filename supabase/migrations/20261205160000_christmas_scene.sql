-- Apply after the Christmas roster migration.
begin;

alter table christmas_2026.gifts drop constraint gifts_sender_recipient_key;
create index christmas_gift_sent on christmas_2026.gifts(sender, created_at desc, id);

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
    'ornaments', (select jsonb_agg(jsonb_build_object('slot', o.slot, 'display_name', o.display_name,
      'is_self', coalesce(o.user_id = actor, false)) order by o.slot) from christmas_2026.ornaments o),
    'star_message', case when server_now >= christmas_2026.unlock_at() then
      'Merry Christmas, Classboard! Here’s to the classmates who helped us keep going, made us laugh, and made ordinary school days a little brighter. Take that kindness with you into the new year.' end,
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
  -- Share locks keep opt-outs and account relinking consistent with delivery.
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
  insert into christmas_2026.gifts(sender, recipient, sender_name, recipient_name, design, wish)
    values (actor, recipient_id, from_name, to_name, p_design, btrim(p_wish));
end;
$$;

notify pgrst, 'reload schema';
commit;
