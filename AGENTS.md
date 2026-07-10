<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Family Game Night — project notes

A gamified family game-night tracker (spinner-based game picker, weekly AVGN challenge track,
standing "Legendary" achievements, per-person point economy, reward shop, history log). Full
product spec and point/reward tables live in conversation history / the original spec doc, not
duplicated here — see `README.md` for the practical/build-facing summary.

## Conventions to follow

- **Single dark theme, no light/dark toggle.** The app commits to a retro-arcade/synthwave look
  everywhere. Reuse the shared tokens in `lib/theme.ts` (`PANEL`, `PANEL_REVEAL`, `PANEL_HIGHLIGHT`,
  `INPUT`, `HEADING_GRADIENT`, `TEXT_MUTED`) instead of inventing new one-off colors, and don't
  add `dark:` variants — there's only one theme.
- **Tailwind v4 canonical class names.** Use `bg-linear-to-r` (not `bg-gradient-to-r`),
  `filter-[...]` (not `[filter:...]`), and fractional opacity like `bg-white/4` (not
  `bg-white/[0.04]`). The IDE's `suggestCanonicalClasses` diagnostic will flag violations — fix them
  rather than ignoring.
- **Storage abstraction.** `lib/store/` has a `Store` interface (`getAll`/`mutate`) with two
  implementations: `file.ts` (local dev, `.data/db.json`, auto-selected when no KV env vars are
  present) and `kv.ts` (`@upstash/redis`, production). All point math/validation/history-entry
  construction lives in the API route handlers, not in either store implementation — keep it that
  way so the two backends can't drift.
- **Game art.** `public/games/<slugified-game-name>.<ext>`, looked up via `lib/slug.ts` +
  `components/ui/GameArt.tsx`. Run `npm run art:check` after the user adds/renames image files, and
  `npm run art:manifest` after editing `gameList`/`avgnList` in `lib/seed.ts` — don't hand-compute
  slugs, the scripts exist so nobody has to.
- **Challenge type extensibility.** "All Week Long" (Track 2) is built around a
  `ChallengeTypeDef` registry (`lib/challenges/registry.ts`); AVGN is just the first registered
  type. New challenge types (e.g. "zero-death run") should implement that interface and register
  there, not get special-cased into `ChallengeSpinner`.
- **Admin gating.** Client resends the password as an `x-admin-password` header on gated mutation
  routes; server checks it against `process.env.ADMIN_PASSWORD` (`lib/admin/adminAuth.ts`). This is
  deliberately not full auth (per the original spec — "not security sensitive") but it is a real
  server-side check, not merely a client-side UI gate. Keep both halves in sync if adding new gated
  actions.
- **Modals render via a portal** (`components/ui/Modal.tsx`, `createPortal` to `document.body`).
  Don't remove that — rendering in place breaks because the `NavBar`'s `backdrop-blur-md` creates a
  new CSS containing block for `position: fixed` descendants, which centers/clips modals against the
  header instead of the viewport.

## Verification

- No Playwright/browser automation by default — the user prefers `npx tsc --noEmit` + `npm run lint`
  plus running `npm run dev` themselves for visual/CSS changes. Only reach for actual browser
  verification when a change has real functional/logic risk that can't be settled by reading the
  code (e.g. a validation bug in a multi-step form) — and say so if you do.
- When testing locally against the file store, `.data/db.json` accumulates test data — clean it up
  (delete the file) before handing back so the user's next `npm run dev` starts from a fresh seed.
