-- Seed 5 sample unassigned UniLinked NFC cards for testing
insert into public.cards (card_code, owner_id, is_active)
values
  ('UL-0001', null, true),
  ('UL-0002', null, true),
  ('UL-0003', null, true),
  ('UL-0004', null, true),
  ('UL-0005', null, true)
on conflict (card_code) do nothing;
