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

No external database is needed for local dev: when none of the Upstash credential pairs below are
set, the app automatically falls back to a JSON file store at `.data/db.json` (gitignored), seeded
from `lib/seed.ts` on first read. Delete that file to reset to a clean seed state.

## Production storage

Production reads/writes Upstash Redis via `@upstash/redis`, connected through the **Vercel
Marketplace → Upstash** integration. `lib/store/kvConfig.ts` looks for the REST credentials in this
order and uses the first pair where both the URL and the token are set:

1. `FAM_GAME_TWO_KV_REST_API_URL` + `FAM_GAME_TWO_KV_REST_API_TOKEN` — production's current database,
   connected with the integration's `FAM_GAME_TWO_` prefix
2. `KV_REST_API_URL` + `KV_REST_API_TOKEN` — what the integration injects with no prefix
3. `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`

The integration's other variables (`*_KV_REST_API_READ_ONLY_TOKEN`, `*_KV_URL`, `*_REDIS_URL`) aren't
used. If the database is ever reconnected under a different prefix, add that pair to the top of
`KV_ENV_PAIRS` in `lib/store/kvConfig.ts`.

The file store is local-dev only: on Vercel (`VERCEL` env set) without those credentials, every API
call fails with a "Storage misconfigured" error (shown as an error screen in the UI) rather than
quietly writing to an ephemeral temp file. Also set `ADMIN_PASSWORD` as a Vercel environment variable
(must match whatever password you tell the family to log in with).

### Keep-alive cron

Upstash deletes free databases after about 30 days without requests. `vercel.json` schedules a daily
Vercel cron (09:17 UTC — hobby plans only allow daily crons, fired any time within that hour) that
calls `GET /api/keep-alive`, which makes one tiny read (`EXISTS players`) against the same database the
app uses. Crons only run on the production deployment.

The route requires Vercel's standard cron auth header, `Authorization: Bearer <CRON_SECRET>`, and
returns 401 for everything if **`CRON_SECRET`** isn't set — so set it in Vercel (Production; a random
string of at least 16 letters/digits) and redeploy. To check it by hand:

```bash
curl -H "Authorization: Bearer $CRON_SECRET" https://<your-production-domain>/api/keep-alive
# {"ok":true,"backend":"upstash (FAM_GAME_TWO_KV_REST_API_URL / FAM_GAME_TWO_KV_REST_API_TOKEN)",...}
```

The `backend` field names which variables were used (names only, never values). You can also run the
job from the Vercel dashboard under Settings → Cron Jobs.

## Design

The whole app commits to a single dark "retro arcade / synthwave" theme (no light/dark toggle —
see `lib/theme.ts` for the shared tokens: `PANEL`, `PANEL_REVEAL`, `PANEL_HIGHLIGHT`, `INPUT`,
`HEADING_GRADIENT`, `TEXT_MUTED`). Reuse those tokens rather than one-off colors when touching UI.

Uses Tailwind v4's canonical class names: `bg-linear-to-r` (not `bg-gradient-to-r`), `filter-[...]`
(not `[filter:...]`), fractional opacity like `bg-white/4` (not `bg-white/[0.04]`).

## Game art

Drop image files into `public/games/`, named to match the game's title slugified (lowercase,
punctuation/spaces → hyphens — e.g. `"Donkey Kong"` → `donkey-kong.png`). `.png`, `.jpg`, `.jpeg`,
and `.webp` are all supported. `components/ui/GameArt.tsx` looks up art by slug and renders nothing
(no broken-image box) if a file isn't there yet, so art can be added incrementally.

Two scripts help keep filenames correct:

```bash
npm run art:manifest   # prints the exact filename every game currently expects
npm run art:check      # compares public/games/ against the seed data — flags typos,
                        # wrong separators, stray extensions, and files that don't
                        # match any current game (fuzzy-matches close typos)
```

Run `art:check` after adding a batch of images. Run `art:manifest` after editing `gameList` or
`avgnList` in `lib/seed.ts` to get an updated filename checklist.

## Project structure

- `app/` — pages (`/`, `/picker`, `/all-week-long`, `/legendary`, `/points`, `/rewards`, `/history`)
  and API routes (`app/api/*`)
- `components/` — grouped by page/feature (`picker/`, `all-week-long/`, `legendary/`, `points/`,
  `rewards/`, `history/`, `layout/`), plus shared primitives in `components/ui/`
  (`Button`, `Modal`, `Badge`, `CountdownTimer`, `GameArt`)
- `lib/store/` — storage abstraction (`file.ts` for dev, `kv.ts` for production)
- `lib/challenges/` — the "All Week Long" challenge-type registry (AVGN is the first registered type;
  add more by implementing `ChallengeTypeDef` and registering it in `registry.ts`)
- `lib/theme.ts` — shared design tokens (see Design, above)
- `lib/constants.ts` — point values and reward tier costs
- `lib/seed.ts` — the game picker categories and the AVGN pool (always served straight from code, so
  edits ship with the next deploy; they're never read from the database), plus the starter Legendary
  achievements (only used to seed an empty database — edit those in-app afterward)
- `lib/slug.ts` — the game-name → art-filename slugifier, shared by `GameArt` and the `art:*` scripts
- `scripts/` — `print-game-art-manifest.ts` and `check-game-art.ts` (see Game art, above)
- `public/games/` — game/challenge art, gitignored-free (these ship with the site)

## Notes for future work

- Admin gating: client resends the password as an `x-admin-password` header on gated mutation
  routes (`log-result`, `adjust-points`, `challenge-complete`, `legendary-toggle`, `legendary-add`);
  each route checks it against `process.env.ADMIN_PASSWORD` server-side (`lib/admin/adminAuth.ts`).
  Reroll/swap and reward redemption are intentionally ungated — spec only gates point-*awarding*
  actions, not self-serve rolls/spend.
- `npm test` runs the unit tests in `tests/` (Node's built-in test runner via `tsx`, no extra
  dependencies). They call the real API route handlers against an in-memory store
  (`setStoreBackendForTests` in `lib/store/index.ts`) to pin down the point math: logging results,
  redeeming rewards, Legendary toggles — plus the America/Denver game-night countdown.
- No automated browser testing by default (no Playwright in the repo) — verify visual/CSS changes
  by running `npm run dev` and looking, and lean on `npx tsc --noEmit` + `npm run lint` otherwise.
  Reserve actual browser verification for changes with real functional/logic risk that reading the
  code can't settle (e.g. a validation bug in a multi-step form).
