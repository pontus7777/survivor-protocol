<div align="center">

<a href="https://survivor-protocol.vercel.app"><img src="docs/banner.jpg" alt="Survivor Protocol, your Risk of Rain 2 companion" width="100%"></a>

Look up items, survivors, monsters and stages, and share your runs.<br>
Free, and covers the base game and all four expansions.

<h3><a href="https://survivor-protocol.vercel.app">Open the site →</a></h3>

<sub>Built with Next.js, TypeScript, Tailwind CSS and Supabase. Hosted on Vercel.</sub>

</div>

## What you can do

<table>
<tr>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/items"><img src="public/items/crowbar.webp" height="64" alt=""><br><b>Items</b></a><br>
Look up all 257 items and pieces of equipment, how each one stacks and when to stop taking more. Hide the expansions you don't own.
</td>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/survivors"><img src="public/survivors/railgunner.webp" height="64" alt=""><br><b>Survivors</b></a><br>
Pick one of 21 on a screen like the game's, with stats, skills, skins, unlocks and best items.
</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/runs"><img src="public/items/delicate-watch.webp" height="64" alt=""><br><b>Runs</b></a><br>
Upload the run reports the game saves on your PC to share each run and see your win rates and what kills you most. No mod or account needed.
</td>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/synergies"><img src="public/artifacts/kin.webp" height="64" alt=""><br><b>Synergies</b></a><br>
See which items make each other better, which get in the way, and why.
</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/environments"><img src="public/environments/small/titanic-plains.webp" height="64" alt=""><br><b>Stages</b></a><br>
Find every way into a stage, its Newt Altars, secrets and monsters.
</td>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/monsters"><img src="public/monsters/mithrix.webp" height="64" alt=""><br><b>Monsters</b></a><br>
Health, attacks and how to beat all 73 monsters and bosses, at any Eclipse level.
</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/status-effects"><img src="public/effects/bleeding.webp" height="64" alt=""><br><b>Status effects</b></a><br>
Find out what each buff and debuff icon means and how it behaves.
</td>
<td width="50%" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/planner"><img src="public/items/57-leaf-clover.webp" height="64" alt=""><br><b>Build planner</b></a><br>
Pick a survivor and items, see the stats they add up to, and share the build with a link.
</td>
</tr>
<tr>
<td colspan="2" align="center" valign="top">
<a href="https://survivor-protocol.vercel.app/interactables"><img src="public/items/rusted-key.webp" height="64" alt=""><br><b>Interactables</b></a><br>
What every chest, shrine, printer and drone does, the odds of what drops, and what it costs at any point in a run.
</td>
</tr>
</table>

## Screenshots

<table>
<tr>
<td width="50%"><a href="https://survivor-protocol.vercel.app"><img src="docs/screenshots/front-page.jpg" alt="Front page with a search box over a view of Titanic Plains"></a></td>
<td width="50%"><a href="https://survivor-protocol.vercel.app/survivors/railgunner"><img src="docs/screenshots/survivor.jpg" alt="Railgunner on the survivor select screen"></a></td>
</tr>
<tr>
<td width="50%"><a href="https://survivor-protocol.vercel.app/items/soldiers-syringe"><img src="docs/screenshots/item.jpg" alt="Soldier's Syringe's page with its stacking type and when to stop"></a></td>
<td width="50%"><a href="https://survivor-protocol.vercel.app/monsters/mithrix"><img src="docs/screenshots/monster.jpg" alt="Mithrix's page with level and Eclipse pickers"></a></td>
</tr>
</table>

## Run it

You need Node.js 22 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000. The site works without a database, using the data in `src/data`. Only run uploads need one.

## Connect Supabase

1. Create a project at https://supabase.com.
2. In the SQL editor, run each file in `supabase/migrations` in name order, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.

The site then reads items and survivors from the database, and stores uploaded runs there. Changes there show up within about an hour.

## Where things are

<details>
<summary>Show the file guide</summary>

| Path | What it holds |
| --- | --- |
| `src/config/site.ts` | Site name, address and navigation. Rename or move the site here. |
| `src/data` | Item and survivor data. After an edit, run `npm run db:seed-file` to update the seed. |
| `src/data/synergies.json` | Which items help or hurt each other, grouped by game mechanic, with a reason for each |
| `src/data/synergy-doubts.json` | Pairs that probably work together but could be wrong, and why |
| `src/data/best-items.json` | Items for each survivor: ranked picks (`picks`), other good ones (`more`), ones to skip (`avoid`) and unconfirmed ones (`unsure`). `copies` is only for survivors who should stop at a different count than the item's own page says. |
| `src/data/stack-advice.json` | When to stop taking an item, for items the rule in `src/lib/stack-value.ts` can't calculate, with the reason. `stop` is null when there's no need to stop, and `limit` marks a limit in the game itself. |
| `src/lib/build.ts` | The build planner: how a build is written in its link, and how the totals are calculated |
| `src/data/item-priority.json` | What the priority list on the items page is calculated from: what each survivor is good at (`survivors`, 0 to 3), how strong each item is and what it needs (`items`), and items left out (`unranked`). The formula is in `src/lib/item-priority.ts`. |
| `src/data/status-effects.json` | Buffs and debuffs, grouped by what causes them, with how each one behaves |
| `src/data/status-effect-doubts.json` | Details about those effects that could be wrong, and why |
| `src/data/survivor-details.json` | Survivor skills, skins and unlocks. Not in the database yet. |
| `src/data/environments.json` | Every environment: ways in, Newt Altars, secrets and monsters. Not in the database yet. |
| `src/data/monsters.json` | Monsters and bosses: stats, attacks and how to beat them. Not in the database yet. |
| `src/data/interactables.json` | Chests, shrines, drones and portals: what they do, base prices, odds and stages, plus the details that could be wrong (`doubts`). To show a picture instead of a symbol, set `image` to its address, such as `/interactables/small-chest.webp`. |
| `src/lib/prices.ts` | How gold prices grow with time, stages, difficulty and players |
| `src/data/enemy-tips.json` | Tips on run pages for the enemies that hurt a player most |
| `src/data/artifacts.json` | Artifact codes and where each slab is |
| `src/data/environment-routes.json` | The paths shown on the environments page |
| `public/environments`, `public/monsters` | Environment pictures, with small ones for the picker, `altars` and `finds`, and monster icons |
| `public/artifacts` | Artifact icons, and pictures of their slabs |
| `public/items`, `public/survivors` | Icons, named by slug. `public/survivors/full` has the character select pictures. |
| `public/effects` | Buff and debuff icons |
| `public/skills`, `public/skins` | Skill and skin icons |
| `public/hero` | Front page background video, in two sizes, and its still. The stage names and their times are in `src/components/hero.tsx`. |
| `src/data/game-ids.json` | The game's internal names for items, survivors and monsters, used to read run reports. Add new ones after a game update. |
| `src/lib/run-report.ts` | Reads a run report file in the visitor's browser |
| `src/lib/runs.ts` | What a stored run holds, and the names of endings and artifacts |
| `src/lib/stats.ts` | How personal and community stats are counted, and how many runs a ranking needs |
| `src/lib/saved-runs.ts` | Keeps a visitor's own runs in their browser for their stats |
| `src/lib/stacking.ts` | Stacking formulas behind the calculators |
| `src/lib/stack-value.ts` | When to stop taking more of an item, and the rule behind it |
| `src/lib/seo.ts` | Item page titles and descriptions for search engines |
| `src/lib/preview-image.tsx` | Picture shown when a link is shared |
| `src/app/sitemap.ts` | List of pages for search engines |
| `src/lib/game.ts` | Rarity colors, expansions and stat formulas |
| `src/components` | Page sections and interface parts |
| `docs` | Banner and screenshots used in this file |
| `supabase` | Database schema and seed data |

</details>

## Data and artwork

Item text, stats and icons come from the [Risk of Rain 2 Wiki](https://riskofrain2.wiki.gg/). Effects are
the game's own descriptions. Where the wiki found that the game's text is wrong, the item's stacking note
says so and the numbers use the corrected value.

The icons are the game's artwork and belong to its owners. An item without one falls back to a
[Lucide](https://lucide.dev) symbol. [2K's policy](https://support.2k.com/hc/articles/201335153) says it
generally doesn't object to non-commercial fan use, which rules out ads, paid memberships and
merchandise. Keep the site free and ad-free while it uses this artwork.

The front page video is a camera move through still images of the game from the wiki, including the
publisher's store screenshots. No player's recording is used in it.

> [!NOTE]
> This is an unofficial fan project, not affiliated with Gearbox, 2K or Hopoo Games.
