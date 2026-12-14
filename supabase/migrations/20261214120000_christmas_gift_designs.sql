begin;

create function christmas_2026.valid_gift_design(p_design text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_design in ('holly', 'star', 'snow', 'sugarplum', 'candy', 'midnight'), false)
$$;

alter table christmas_2026.gifts
  drop constraint gifts_design_check,
  add constraint gifts_design_check check (christmas_2026.valid_gift_design(design));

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
  if not christmas_2026.valid_gift_design(p_design) then raise exception 'Choose a gift design.'; end if;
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

create or replace function public.christmas_2026_edit_sent(p_gift uuid, p_design text, p_wish text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not christmas_2026.valid_gift_design(p_design) then raise exception 'Choose a gift design.'; end if;
  if p_wish is null or char_length(p_wish) > 280 or p_wish !~ '[^[:space:]]' then
    raise exception 'Write a wish of 1–280 characters.';
  end if;
  perform christmas_2026.lock_sent_gift(p_gift);
  update christmas_2026.gifts set design = p_design, wish = btrim(p_wish) where id = p_gift;
end;
$$;

notify pgrst, 'reload schema';
commit;
