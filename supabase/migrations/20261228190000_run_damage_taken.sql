-- How much damage each player took from each enemy, read from the run report.

create table public.run_damage_taken (
  run_survivor_id bigint not null references public.run_survivors on delete cascade,
  source text not null check (source ~ '^\w{1,60}$'),  -- the game's own name, like run_survivors.killer
  damage bigint not null check (damage > 0),
  primary key (run_survivor_id, source)
);
create index on public.run_damage_taken (source);

alter table public.run_damage_taken enable row level security;
create policy "Run is visible" on public.run_damage_taken for select
  using (exists (select 1 from public.run_survivors p where p.id = run_survivor_id));
revoke all on public.run_damage_taken from anon, authenticated;
grant select on public.run_damage_taken to anon, authenticated;
grant all on public.run_damage_taken to service_role;

-- The same function as before. New: it stores damage_sources, also for a run that is already there.
-- The only way in for uploads. Returns {"status": "stored" | "duplicate", "id": run id}.
create or replace function public.submit_run(p_run jsonb) returns jsonb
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
    -- Runs uploaded before damage was stored get it when someone uploads the file again.
    insert into public.run_damage_taken (run_survivor_id, source, damage)
    select s.id, d.source, d.damage
    from jsonb_to_recordset(p_run -> 'players') as p (
      player_number smallint, survivor_slug text, damage_taken bigint, damage_sources jsonb)
    join public.run_survivors s on s.run_id = v_run and s.player_number = p.player_number
      and s.survivor_slug = p.survivor_slug and s.damage_taken = p.damage_taken
    cross join jsonb_to_recordset(p.damage_sources) as d (source text, damage bigint)
    where not exists (select 1 from public.run_damage_taken t where t.run_survivor_id = s.id);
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

    insert into public.run_damage_taken (run_survivor_id, source, damage)
    select v_survivor, d.source, d.damage
    from jsonb_to_recordset(v_player -> 'damage_sources') as d (source text, damage bigint);
  end loop;

  insert into public.submissions (run_id, source, fingerprint, uploader_key, uploader_player)
  values (
    v_run, 'report', 'report:' || v_report, p_run ->> 'uploader_key', (p_run ->> 'uploader_player')::smallint);

  return jsonb_build_object('status', 'stored', 'id', v_run);
end;
$$;
