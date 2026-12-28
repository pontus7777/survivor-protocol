-- The description again, with its key numbers tagged by what they do, such as
-- "<damage>25%</damage> chance". The site ignores it if its text differs from description.
alter table public.items add column description_markup text;
