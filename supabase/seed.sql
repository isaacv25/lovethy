insert into public.mock_rewards (id, name, bp_cost, active) values
  ('coffee-5', '$5 Coffee Gift Card', 500, true),
  ('grocery-10', '$10 Grocery Gift Card', 1000, true),
  ('gift-25', '$25 Amazon/Target-style Gift Card', 2500, true)
on conflict (id) do update set
  name = excluded.name,
  bp_cost = excluded.bp_cost,
  active = excluded.active;
