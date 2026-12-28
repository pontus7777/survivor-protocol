# Survivor Protocol

Live at https://survivor-protocol.vercel.app

A community database for Risk of Rain 2: items, survivors and, later, rankings built from real runs.
Covers the base game and all four expansions.

Built with Next.js, TypeScript, Tailwind CSS and Supabase (PostgreSQL).

## Run it

You need Node.js 22 or newer.

```
npm install
npm run dev
```

Then open http://localhost:3000. The site works without a database, using the data in `src/data`.

## Connect Supabase

1. Create a project at https://supabase.com.
2. In the SQL editor, run `supabase/migrations/20261228152808_initial_schema.sql`, then `supabase/seed.sql`.
3. Copy `.env.example` to `.env.local` and fill in the project URL and publishable key.

The site then reads items and survivors from the database. Changes there show up within about an hour.

## Where things are

| Path | What it holds |
| --- | --- |
| `src/config/site.ts` | Site name and navigation. Rename the site here. |
| `src/data` | Item and survivor data. After an edit, run `npm run db:seed-file` to update the seed. |
| `src/lib/game.ts` | Rarity colors, expansions and stat formulas |
| `src/components` | Page sections and interface parts |
| `supabase` | Database schema and seed data |

## Data and artwork

Item and survivor facts come from the [Risk of Rain 2 Wiki](https://riskofrain2.wiki.gg/). An item with no
type listed hasn't been confirmed yet.

The site uses [Lucide](https://lucide.dev) symbols and original artwork, not the game's assets.
[2K's policy](https://support.2k.com/hc/articles/201335153) says it generally doesn't object to
non-commercial fan use, which rules out ads, paid memberships and merchandise. Check it again before
adding game artwork.

This is an unofficial fan project, not affiliated with Gearbox, 2K or Hopoo Games.
