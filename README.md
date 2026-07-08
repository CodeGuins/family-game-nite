# Family Game Night

Point-tracking, a live game-night spinner, a weekly AVGN challenge track, a standing "Legendary"
achievement board, and a rewards shop — built to make family game night sticky and recurring.

## Local development

```bash
cp .env.local.example .env.local   # set ADMIN_PASSWORD to whatever you want locally
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Admin login (unlocks logging results, awarding
AVGN/Legendary completions, and manual point adjustments) is username `abiv23`, password from
`ADMIN_PASSWORD`.

No external database is needed for local dev: when `KV_REST_API_URL` (or `UPSTASH_REDIS_REST_URL`)
isn't set, the app automatically falls back to a JSON file store at `.data/db.json` (gitignored),
seeded from `lib/seed.ts` on first read. Delete that file to reset to a clean seed state.

## Production storage

Production reads/writes Upstash Redis via `@upstash/redis`. Provision it through the **Vercel
Marketplace → Upstash** integration when you set up the Vercel project — that injects
`KV_REST_API_URL` / `KV_REST_API_TOKEN` automatically, which `lib/store/index.ts` detects to switch
from the file store to `lib/store/kv.ts`. Also set `ADMIN_PASSWORD` as a Vercel environment variable
(must match whatever password you tell the family to log in with).

## Project structure

- `app/` — pages (`/`, `/picker`, `/all-week-long`, `/legendary`, `/points`, `/rewards`, `/history`)
  and API routes (`app/api/*`)
- `lib/store/` — storage abstraction (`file.ts` for dev, `kv.ts` for production)
- `lib/challenges/` — the "All Week Long" challenge-type registry (AVGN is the first registered type;
  add more by implementing `ChallengeTypeDef` and registering it in `registry.ts`)
- `lib/constants.ts` — point values and reward tier costs
- `lib/seed.ts` — seed data for the game picker categories, the AVGN pool, and starter Legendary
  achievements
