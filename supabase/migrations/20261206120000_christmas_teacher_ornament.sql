begin;

alter table christmas_2026.ornaments
  drop constraint ornaments_slot_check,
  add constraint ornaments_slot_check check (slot between 1 and 29);

insert into christmas_2026.ornaments (slot, display_name)
values (29, 'Ornament 29');

commit;
