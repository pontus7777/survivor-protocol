-- Item stats for the stacking calculators, pickup text, and which items a void item replaces.
-- The page text itself uses the description, stacking, soft_cap and image_path columns
-- from the first migration.
alter table public.items
  add column quote text,
  add column stats jsonb not null default '[]' check (jsonb_typeof(stats) = 'array'),
  add column corrupts text[] not null default '{}';  -- item names
