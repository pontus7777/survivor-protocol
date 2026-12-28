-- Runs read from the game's own report files, sent in from the Runs page without an account.
--
-- The visitor's browser reads the file and calls submit_run() with only the fields below.
-- Other players' names, profile ids and the file itself never leave the visitor's computer.
-- A file can be edited by hand, so nothing here is proof that a run happened.

-- Runs -----------------------------------------------------------------------

alter table public.runs
  add column game_mode text not null default 'classic'
    check (game_mode in ('classic', 'eclipse', 'simulacrum', 'prismatic-trials')),
  add column ending text check (ending ~ '^\w{1,60}$'),    -- the game's own name for the ending
  add column total_seconds int check (total_seconds > 0),  -- duration_seconds leaves out paused time
  add column expansions text[] not null default '{}',      -- expansions that were turned on
  add column artifacts text[] not null default '{}',
  add column disabled_items text[] not null default '{}';  -- items that could not drop
-- 'other' is an ending the site doesn't know yet. The ending column still has its name.
alter table public.runs drop constraint runs_outcome_check;
alter table public.runs add constraint runs_outcome_check
  check (outcome in ('win', 'loss', 'obliterated', 'other'));
create index on public.runs (created_at desc);

alter table public.run_survivors
  -- Only the uploader's own name, and only if they asked for it to be shown.
  add column display_name text check (char_length(display_name) between 1 and 32),
  add column died boolean,
  add column killer text check (killer ~ '^\w{1,60}$'),    -- the game's own name for the killer
  add column kills int check (kills >= 0),
  add column minion_kills int check (minion_kills >= 0),
  add column damage_dealt bigint check (damage_dealt >= 0),
  add column minion_damage bigint check (minion_damage >= 0),
  add column damage_taken bigint check (damage_taken >= 0),
  add column items_collected int check (items_collected >= 0),
  add column gold bigint check (gold >= 0);

-- quantity is what the player held at the end. An item can also have been used up
-- (an empty Power Elixir) or picked up and later scrapped, which leaves a quantity of 0.
alter table public.run_items
  drop constraint run_items_quantity_check,
  add column used_up int not null default 0 check (used_up >= 0),
  add column collected int not null default 0 check (collected >= 0),
  add constraint run_items_quantity_check check (quantity >= 0 and quantity + used_up + collected > 0);

-- Pickups in order. Report files list each item once, by first pickup, only if it was still
-- held at the end, and have no times. A mod can add every pickup with its time and stage.
create table public.run_pickups (
  run_survivor_id bigint not null references public.run_survivors on delete cascade,
  position int not null check (position >= 1),
  item_slug text not null references public.items,
  seconds int check (seconds >= 0),
  stage int check (stage >= 1),
  primary key (run_survivor_id, position)
);
create index on public.run_pickups (item_slug);

alter table public.submissions
  -- A one-way code for the uploader's game profile, to tell apart many runs by one player
  -- from runs by many players. Not readable through the public API.
  add column uploader_key text check (uploader_key ~ '^[0-9a-f]{64}$'),
  add column uploader_player smallint;
alter table public.submissions drop constraint submissions_source_check;
alter table public.submissions add constraint submissions_source_check
  check (source in ('manual', 'screenshot', 'mod', 'report'));

-- Access ---------------------------------------------------------------------

-- Report runs can be opened right away. Set status to 'rejected' to hide one.
drop policy "Verified or own" on public.submissions;
create policy "Verified, uploaded report or own" on public.submissions for select
  using (
    status = 'verified'
    or (status = 'pending' and source = 'report')
    or user_id = (select auth.uid())
  );

alter table public.run_pickups enable row level security;
create policy "Run is visible" on public.run_pickups for select
  using (exists (select 1 from public.run_survivors p where p.id = run_survivor_id));
revoke all on public.run_pickups from anon, authenticated;
grant select on public.run_pickups to anon, authenticated;
grant all on public.run_pickups to service_role;

-- Uploading ------------------------------------------------------------------

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- Uploads per network address and hour. Rows older than a day go with the next upload.
create table private.upload_counts (
  address text not null,
  hour timestamptz not null,
  uploads int not null default 1,
  primary key (address, hour)
);
alter table private.upload_counts enable row level security;

-- The only way in for uploads. Returns {"status": "stored" | "duplicate", "id": run id}.
create function public.submit_run(p_run jsonb) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_headers jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
  v_address text := coalesce(
    v_headers ->> 'cf-connecting-ip', split_part(v_headers ->> 'x-forwarded-for', ',', 1), 'unknown');
  v_report uuid := (p_run ->> 'report_id')::uuid;
  v_uploads int;
  v_run uuid;
  v_player jsonb;
  v_survivor bigint;
begin
  if v_report is null
    or octet_length(p_run::text) > 200000
    or jsonb_array_length(p_run -> 'players') not between 1 and 16
    or (p_run ->> 'played_at')::timestamptz not between '2019-03-01' and now() + interval '1 day'
  then
    raise exception 'Not a valid run' using errcode = '22023';
  end if;

  delete from private.upload_counts where hour < now() - interval '1 day';
  insert into private.upload_counts as c (address, hour) values (v_address, date_trunc('hour', now()))
    on conflict (address, hour) do update set uploads = c.uploads + 1
    returning uploads into v_uploads;
  if v_uploads > 300 then
    raise exception 'Too many uploads, try again in an hour' using errcode = 'PT429';
  end if;

  -- Everyone in a co-op run has a report with the same id, so it is stored once.
  perform pg_advisory_xact_lock(hashtextextended(v_report::text, 0));
  select run_id into v_run from public.submissions where fingerprint = 'report:' || v_report;
  if found then
    return jsonb_build_object('status', 'duplicate', 'id', v_run);
  end if;

  insert into public.runs (
    difficulty, outcome, duration_seconds, stages_cleared, player_count, is_modded, played_at,
    game_mode, ending, total_seconds, expansions, artifacts, disabled_items)
  select
    r.difficulty, r.outcome, r.duration_seconds, r.stages_cleared, jsonb_array_length(p_run -> 'players'),
    r.is_modded, r.played_at, r.game_mode, r.ending, r.total_seconds, r.expansions, r.artifacts, r.disabled_items
  from jsonb_to_record(p_run) as r (
    difficulty text, outcome text, duration_seconds int, stages_cleared int, is_modded boolean,
    played_at timestamptz, game_mode text, ending text, total_seconds int, expansions text[],
    artifacts text[], disabled_items text[])
  returning id into v_run;

  for v_player in select value from jsonb_array_elements(p_run -> 'players') loop
    insert into public.run_survivors (
      run_id, player_number, survivor_slug, level, display_name, died, killer, kills, minion_kills, damage_dealt,
      minion_damage, damage_taken, items_collected, gold)
    select
      v_run, p.player_number, p.survivor_slug, p.level, p.display_name, p.died, p.killer, p.kills, p.minion_kills,
      p.damage_dealt, p.minion_damage, p.damage_taken, p.items_collected, p.gold
    from jsonb_to_record(v_player) as p (
      player_number smallint, survivor_slug text, level int, display_name text, died boolean, killer text,
      kills int, minion_kills int, damage_dealt bigint, minion_damage bigint, damage_taken bigint, items_collected int,
      gold bigint)
    returning id into v_survivor;

    insert into public.run_items (run_survivor_id, item_slug, quantity, used_up, collected)
    select v_survivor, i.item_slug, i.quantity, i.used_up, i.collected
    from jsonb_to_recordset(v_player -> 'items') as i (
      item_slug text, quantity int, used_up int, collected int);

    insert into public.run_pickups (run_survivor_id, position, item_slug, seconds, stage)
    select v_survivor, e.n, e.pickup ->> 'item_slug', (e.pickup ->> 'seconds')::int, (e.pickup ->> 'stage')::int
    from jsonb_array_elements(v_player -> 'pickups') with ordinality as e (pickup, n);
  end loop;

  insert into public.submissions (run_id, source, fingerprint, uploader_key, uploader_player)
  values (
    v_run, 'report', 'report:' || v_report, p_run ->> 'uploader_key', (p_run ->> 'uploader_player')::smallint);

  return jsonb_build_object('status', 'stored', 'id', v_run);
end;
$$;
revoke execute on function public.submit_run from public;
grant execute on function public.submit_run to anon, authenticated;
