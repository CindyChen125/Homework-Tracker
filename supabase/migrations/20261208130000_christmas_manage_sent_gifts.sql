begin;

create function christmas_2026.lock_sent_gift(p_gift uuid)
returns void language plpgsql set search_path = '' as $$
declare actor uuid := christmas_2026.require_member();
begin
  perform g.id from christmas_2026.gifts g
    where g.id = p_gift and g.sender = actor and g.opened_at is null
    for update;
  if christmas_2026.event_now() >= christmas_2026.unlock_at() then
    raise exception 'Sent presents can only be changed before they unlock.';
  end if;
  if not found then raise exception 'That sent present is unavailable.'; end if;
end;
$$;

create function public.christmas_2026_edit_sent(p_gift uuid, p_design text, p_wish text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_design is null or p_design not in ('holly', 'star', 'snow') then raise exception 'Choose a gift design.'; end if;
  if p_wish is null or char_length(p_wish) > 280 or p_wish !~ '[^[:space:]]' then
    raise exception 'Write a wish of 1–280 characters.';
  end if;
  perform christmas_2026.lock_sent_gift(p_gift);
  update christmas_2026.gifts set design = p_design, wish = btrim(p_wish) where id = p_gift;
end;
$$;

create function public.christmas_2026_remove_sent(p_gift uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform christmas_2026.lock_sent_gift(p_gift);
  delete from christmas_2026.gifts where id = p_gift;
end;
$$;

revoke all on function christmas_2026.lock_sent_gift(uuid) from public, anon, authenticated, service_role;
revoke all on function public.christmas_2026_edit_sent(uuid,text,text), public.christmas_2026_remove_sent(uuid)
  from public, anon, authenticated, service_role;
grant execute on function public.christmas_2026_edit_sent(uuid,text,text), public.christmas_2026_remove_sent(uuid)
  to authenticated;

notify pgrst, 'reload schema';
commit;
