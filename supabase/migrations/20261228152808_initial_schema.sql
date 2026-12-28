-- Initial schema: reference data, runs, submissions and aggregated statistics.
--
-- Access model: anyone can read reference data and verified runs. Nobody can write
-- through the public API except to edit their own profile. Run submissions will go
-- through a server-side endpoint that uses the secret key and validates them first.

-- Reference data -------------------------------------------------------------

create table public.expansions (
  id text primary key,
  name text not null,
  released_on date not null
);

create table public.game_versions (
  id text primary key,            -- the version string shown in game
  released_on date
);

create table public.items (
  slug text primary key,
  name text not null unique,
  rarity text not null check (rarity in (
    'common', 'uncommon', 'legendary', 'boss', 'lunar', 'void', 'meal', 'hallowed',
    'hex', 'page', 'equipment', 'lunar-equipment', 'elite-equipment')),
  expansion_id text not null references public.expansions,
  categories text[] not null default '{}'
    check (categories <@ array['damage', 'utility', 'healing', 'scrap']),
  cooldown_seconds double precision check (cooldown_seconds >= 0),
  description text,
  stacking text,                  -- how extra copies add up
  soft_cap text,
  image_path text,
  sort_order int not null
);
create index on public.items (expansion_id);

create table public.survivors (
  slug text primary key,
  name text not null unique,
  title text not null,
  expansion_id text not null references public.expansions,
  health double precision not null,
  health_per_level double precision not null,
  regen double precision not null,
  regen_per_level double precision not null,
  damage double precision not null,
  damage_per_level double precision not null,
  speed double precision not null,
  armor double precision not null,
  image_path text,
  sort_order int not null
);
create index on public.survivors (expansion_id);

create table public.survivor_skills (
  id bigint generated always as identity primary key,
  survivor_slug text not null references public.survivors on delete cascade,
  slot text not null check (slot in ('passive', 'primary', 'secondary', 'utility', 'special')),
  name text not null,
  description text,
  proc_coefficient double precision,
  cooldown_seconds double precision,
  is_default boolean not null default false,
  unique (survivor_slug, slot, name),
  unique (id, survivor_slug)      -- lets run loadouts check the skill fits the survivor
);

-- An item pairs with either another item or a survivor.
create table public.synergies (
  id bigint generated always as identity primary key,
  item_slug text not null references public.items on delete cascade,
  other_item_slug text references public.items on delete cascade,
  survivor_slug text references public.survivors on delete cascade,
  strength smallint not null check (strength between -2 and 2),  -- below 0: works against
  explanation text not null,
  check (num_nonnulls(other_item_slug, survivor_slug) = 1),
  check (item_slug < other_item_slug)                            -- store each pair once
);
create unique index on public.synergies (item_slug, other_item_slug) where other_item_slug is not null;
create unique index on public.synergies (item_slug, survivor_slug) where survivor_slug is not null;
create index on public.synergies (other_item_slug);
create index on public.synergies (survivor_slug);

-- Opinion-based tier lists. Kept apart from item_statistics so the two can never be mixed up.
create table public.curated_item_ratings (
  survivor_slug text not null references public.survivors on delete cascade,
  item_slug text not null references public.items on delete cascade,
  tier text not null check (tier in ('S', 'A', 'B', 'C', 'D')),
  reason text not null,
  updated_at timestamptz not null default now(),
  primary key (survivor_slug, item_slug)
);
create index on public.curated_item_ratings (item_slug);

-- Players and runs -----------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null unique check (char_length(display_name) between 2 and 32),
  created_at timestamptz not null default now()
);

create table public.runs (
  id uuid primary key default gen_random_uuid(),
  game_version_id text references public.game_versions,
  difficulty text not null check (difficulty in (
    'drizzle', 'rainstorm', 'monsoon', 'eclipse-1', 'eclipse-2', 'eclipse-3', 'eclipse-4',
    'eclipse-5', 'eclipse-6', 'eclipse-7', 'eclipse-8')),
  outcome text not null check (outcome in ('win', 'loss', 'obliterated')),
  duration_seconds int not null check (duration_seconds > 0),
  stages_cleared int check (stages_cleared >= 0),
  player_count smallint not null default 1 check (player_count >= 1),
  is_modded boolean not null default false,
  played_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.runs (game_version_id, difficulty);

-- One row per player in the run.
create table public.run_survivors (
  id bigint generated always as identity primary key,
  run_id uuid not null references public.runs on delete cascade,
  player_number smallint not null default 1 check (player_number >= 1),
  survivor_slug text not null references public.survivors,
  level int check (level >= 1),
  unique (run_id, player_number),
  unique (id, survivor_slug)
);
create index on public.run_survivors (survivor_slug);

create table public.run_survivor_skills (
  run_survivor_id bigint not null,
  survivor_slug text not null,
  skill_id bigint not null,
  primary key (run_survivor_id, skill_id),
  foreign key (run_survivor_id, survivor_slug)
    references public.run_survivors (id, survivor_slug) on delete cascade,
  foreign key (skill_id, survivor_slug)
    references public.survivor_skills (id, survivor_slug)
);

create table public.run_items (
  run_survivor_id bigint not null references public.run_survivors on delete cascade,
  item_slug text not null references public.items,
  quantity int not null check (quantity > 0),
  primary key (run_survivor_id, item_slug)
);
create index on public.run_items (item_slug);

-- Where a run came from and whether it has been checked.
create table public.submissions (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null unique references public.runs on delete cascade,
  user_id uuid references public.users on delete set null,
  source text not null check (source in ('manual', 'screenshot', 'mod')),
  status text not null default 'pending'
    check (status in ('pending', 'verified', 'rejected', 'duplicate')),
  screenshot_path text,
  fingerprint text unique,        -- hash of the run's contents, for spotting duplicates
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
create index on public.submissions (user_id);

-- Statistics -----------------------------------------------------------------

-- One row per item, survivor, difficulty, game version and solo or multiplayer.
-- Counts are stored rather than bare percentages, so a sample size always exists.
create table public.item_statistics (
  item_slug text not null references public.items on delete cascade,
  survivor_slug text not null references public.survivors on delete cascade,
  difficulty text not null,
  game_version_id text not null references public.game_versions,
  is_multiplayer boolean not null,
  runs_total int not null check (runs_total > 0),
  wins_total int not null check (wins_total between 0 and runs_total),
  runs_with_item int not null check (runs_with_item between 0 and runs_total),
  wins_with_item int not null check (wins_with_item between 0 and runs_with_item),
  win_rate_low double precision,  -- 95% confidence interval for wins with the item
  win_rate_high double precision,
  pick_rate double precision generated always as
    (runs_with_item::double precision / runs_total) stored,
  win_rate double precision generated always as
    (wins_with_item::double precision / nullif(runs_with_item, 0)) stored,
  baseline_win_rate double precision generated always as  -- same setting, without the item
    ((wins_total - wins_with_item)::double precision / nullif(runs_total - runs_with_item, 0)) stored,
  computed_at timestamptz not null default now(),
  primary key (item_slug, survivor_slug, difficulty, game_version_id, is_multiplayer),
  check (wins_total - wins_with_item <= runs_total - runs_with_item)
);
create index on public.item_statistics (survivor_slug, difficulty);
create index on public.item_statistics (game_version_id);

-- Row level security ---------------------------------------------------------

alter table public.expansions enable row level security;
alter table public.game_versions enable row level security;
alter table public.items enable row level security;
alter table public.survivors enable row level security;
alter table public.survivor_skills enable row level security;
alter table public.synergies enable row level security;
alter table public.curated_item_ratings enable row level security;
alter table public.users enable row level security;
alter table public.runs enable row level security;
alter table public.run_survivors enable row level security;
alter table public.run_survivor_skills enable row level security;
alter table public.run_items enable row level security;
alter table public.submissions enable row level security;
alter table public.item_statistics enable row level security;

create policy "Public read" on public.expansions for select using (true);
create policy "Public read" on public.game_versions for select using (true);
create policy "Public read" on public.items for select using (true);
create policy "Public read" on public.survivors for select using (true);
create policy "Public read" on public.survivor_skills for select using (true);
create policy "Public read" on public.synergies for select using (true);
create policy "Public read" on public.curated_item_ratings for select using (true);
create policy "Public read" on public.item_statistics for select using (true);
create policy "Public read" on public.users for select using (true);

create policy "Edit own profile" on public.users for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create policy "Verified or own" on public.submissions for select
  using (status = 'verified' or user_id = (select auth.uid()));
create policy "Submission is visible" on public.runs for select
  using (exists (select 1 from public.submissions s where s.run_id = runs.id));
create policy "Run is visible" on public.run_survivors for select
  using (exists (select 1 from public.runs r where r.id = run_survivors.run_id));
create policy "Run is visible" on public.run_survivor_skills for select
  using (exists (select 1 from public.run_survivors p where p.id = run_survivor_id));
create policy "Run is visible" on public.run_items for select
  using (exists (select 1 from public.run_survivors p where p.id = run_survivor_id));

-- Start from nothing, then allow only what the site needs.
revoke all on all tables in schema public from anon, authenticated;
grant select on
  public.expansions, public.game_versions, public.items, public.survivors,
  public.survivor_skills, public.synergies, public.curated_item_ratings,
  public.item_statistics, public.users, public.runs, public.run_survivors,
  public.run_survivor_skills, public.run_items
  to anon, authenticated;
-- Screenshot paths and fingerprints stay private.
grant select (id, run_id, user_id, source, status, created_at, reviewed_at)
  on public.submissions to anon, authenticated;
grant update (display_name) on public.users to authenticated;
grant all on all tables in schema public to service_role;
grant usage on all sequences in schema public to service_role;
