# Survivor Protocol

A free Risk of Rain 2 companion: look up items, survivors, monsters and stages, and share your runs.
Covers the base game and all four expansions.

**[Open the site](https://survivor-protocol.vercel.app)**

[![Front page of Survivor Protocol, with a search box over a view of Titanic Plains](docs/screenshots/front-page.jpg)](https://survivor-protocol.vercel.app)

## What you can do

- **[Items](https://survivor-protocol.vercel.app/items):** look up all 257 items and pieces of equipment, and hide the expansions you don't own.
- **[Survivors](https://survivor-protocol.vercel.app/survivors):** pick one of 21 on a screen like the game's. See stats by level, skills, skins, unlocks and the best items for them.
- **[Runs](https://survivor-protocol.vercel.app/runs):** upload the run reports the game saves on your PC. Each run gets a page to share, with items, damage and what hurt you most. No mod or account needed.
- **[Synergies](https://survivor-protocol.vercel.app/synergies):** see which items make each other better, which get in the way, and why.
- **[Mechanics](https://survivor-protocol.vercel.app/mechanics):** calculate what one more copy of an item gives you, and when to stop stacking.
- **[Environments](https://survivor-protocol.vercel.app/environments):** find every way into a stage, its Newt Altars, secrets and monsters.
- **[Monsters](https://survivor-protocol.vercel.app/monsters):** see health, attacks and how to beat all 73 monsters and bosses, at any Eclipse level.
- **[Status effects](https://survivor-protocol.vercel.app/status-effects):** find out what each buff and debuff icon means and how it behaves.

| Survivors | Mechanics | Monsters |
| --- | --- | --- |
| ![Railgunner on the survivor select screen](docs/screenshots/survivor.jpg) | ![Stacking calculator for Soldier's Syringe](docs/screenshots/mechanics.jpg) | ![Mithrix's page with level and Eclipse pickers](docs/screenshots/monster.jpg) |

## Built with

Next.js, TypeScript, Tailwind CSS and Supabase (PostgreSQL). Hosted on Vercel.

## Run it

You need Node.js 22 or newer.

```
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

| Path | What it holds |
| --- | --- |
| `src/config/site.ts` | Site name, address and navigation. Rename or move the site here. |
| `src/data` | Item and survivor data. After an edit, run `npm run db:seed-file` to update the seed. |
| `src/data/synergies.json` | Which items help or hurt each other, grouped by game mechanic, with a reason for each |
| `src/data/best-items.json` | Recommended items for each survivor, best first. `copies` is only for counts that can't be calculated. |
| `src/data/status-effects.json` | Buffs and debuffs, grouped by what causes them, with how each one behaves |
| `src/data/status-effect-doubts.json` | Details about those effects that could be wrong, and why |
| `src/data/survivor-details.json` | Survivor skills, skins and unlocks. Not in the database yet. |
| `src/data/environments.json` | Every environment: ways in, Newt Altars, secrets and monsters. Not in the database yet. |
| `src/data/monsters.json` | Monsters and bosses: stats, attacks and how to beat them. Not in the database yet. |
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
| `src/lib/stacking.ts` | Stacking formulas behind the calculators |
| `src/lib/stack-value.ts` | How many copies of an item are worth taking, and the rule behind it |
| `src/lib/seo.ts` | Item page titles and descriptions for search engines |
| `src/lib/preview-image.tsx` | Picture shown when a link is shared |
| `src/app/sitemap.ts` | List of pages for search engines |
| `src/lib/game.ts` | Rarity colors, expansions and stat formulas |
| `src/components` | Page sections and interface parts |
| `docs/screenshots` | Pictures used in this file |
| `supabase` | Database schema and seed data |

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

This is an unofficial fan project, not affiliated with Gearbox, 2K or Hopoo Games.
