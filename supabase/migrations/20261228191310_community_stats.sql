-- Counts behind the community stats page: wins per survivor, items and causes of death.
--
-- Runs as its owner because it counts different uploaders, and uploader_key is not readable
-- through the public API. It only returns totals, never a key, a name or a single run.
create function public.community_stats() returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with counted as materialized (
    select r.id, r.outcome, s.uploader_key,
      case when r.difficulty like 'eclipse-%' then 'eclipse' else r.difficulty end as difficulty
    from public.runs r
    join public.submissions s on s.run_id = r.id
    where (s.status = 'verified' or (s.status = 'pending' and s.source = 'report'))
      and r.game_mode in ('classic', 'eclipse')  -- the modes with an ending to reach
      and not r.is_modded
  ),
  -- Two players on the same survivor in one run count once.
  played as (
    select distinct c.id, c.outcome, c.difficulty, c.uploader_key, p.survivor_slug
    from counted c join public.run_survivors p on p.run_id = c.id
  )
  select jsonb_build_object(
    'runs', (select count(*) from counted),
    'uploaders', (select count(distinct uploader_key) from counted),
    -- Without a difficulty: all of them together.
    'survivors', (
      select coalesce(jsonb_agg(t), '[]') from (
        select survivor_slug, difficulty,
          count(*) filter (where outcome = 'win') as wins,
          count(*) filter (where outcome = 'loss') as losses,
          count(distinct uploader_key) filter (where outcome in ('win', 'loss')) as uploaders
        from played
        group by grouping sets ((survivor_slug), (survivor_slug, difficulty))
      ) t),
    'items', (
      select coalesce(jsonb_agg(t), '[]') from (
        select i.item_slug, count(distinct c.id) as runs
        from counted c
        join public.run_survivors p on p.run_id = c.id
        join public.run_items i on i.run_survivor_id = p.id
        group by i.item_slug
      ) t),
    'killers', (
      select coalesce(jsonb_agg(t), '[]') from (
        select p.killer, count(*) as deaths
        from counted c join public.run_survivors p on p.run_id = c.id
        where p.died and p.killer is not null
        group by p.killer
      ) t)
  );
$$;
revoke execute on function public.community_stats from public;
grant execute on function public.community_stats to anon, authenticated;
