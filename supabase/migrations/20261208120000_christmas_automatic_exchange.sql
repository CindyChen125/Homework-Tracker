begin;

-- Keep previously issued recipient IDs and all gift history.
insert into christmas_2026.participants (user_id, display_name, active)
select user_id, display_name, true
from christmas_2026.ornaments
where user_id is not null
on conflict (user_id) do update
set display_name = excluded.display_name, active = true;

create function christmas_2026.activate_linked_ornament()
returns trigger language plpgsql set search_path = '' as $$
begin
  insert into christmas_2026.participants (user_id, display_name, active)
  values (new.user_id, new.display_name, true)
  on conflict (user_id) do update
  set display_name = excluded.display_name, active = true;
  return new;
end;
$$;

create trigger christmas_activate_linked_ornament
after insert or update of user_id on christmas_2026.ornaments
for each row when (new.user_id is not null)
execute function christmas_2026.activate_linked_ornament();

-- Sending and directory access still require a current ornament link.
drop function public.christmas_2026_participate(boolean, text);

notify pgrst, 'reload schema';
commit;
