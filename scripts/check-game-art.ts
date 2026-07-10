// Compares public/games/ against the filenames lib/seed.ts expects (see
// print-game-art-manifest.ts) and flags anything that won't actually match:
// typos, wrong separators, stray extensions, or art for games not in the
// seed data. Usage: npm run art:check
import { readdirSync } from "fs";
import path from "path";
import { SEED_GAME_LIST, SEED_AVGN_LIST } from "../lib/seed";
import { slugify } from "../lib/slug";

const GAMES_DIR = path.join(__dirname, "..", "public", "games");
const VALID_EXTENSIONS = ["png", "jpg", "jpeg", "webp"];

const expected = new Map<string, string[]>();
for (const category of SEED_GAME_LIST) {
  for (const game of category.games) {
    const slug = slugify(game.name);
    expected.set(slug, [...(expected.get(slug) ?? []), `${game.name} (${category.name})`]);
  }
}
for (const avgnGame of SEED_AVGN_LIST) {
  const slug = slugify(avgnGame.title);
  expected.set(slug, [...(expected.get(slug) ?? []), `${avgnGame.title} (AVGN / ${avgnGame.console})`]);
}

function levenshtein(a: string, b: string): number {
  const dp: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

function closestExpected(slug: string): { slug: string; distance: number } | null {
  let best: { slug: string; distance: number } | null = null;
  for (const candidate of expected.keys()) {
    const distance = levenshtein(slug, candidate);
    if (!best || distance < best.distance) best = { slug: candidate, distance };
  }
  return best;
}

const files = readdirSync(GAMES_DIR).filter((f) => f !== ".gitkeep");
const matchedSlugs = new Set<string>();
const problems: string[] = [];

for (const file of files) {
  if (/\s/.test(file)) {
    problems.push(`"${file}"  →  contains a space (likely a double-extension mistake, e.g. "name.png .webp")`);
    continue;
  }
  if (/[A-Z]/.test(file)) {
    problems.push(`"${file}"  →  contains uppercase letters, slugs are always lowercase`);
  }
  if (file.includes("_")) {
    problems.push(`"${file}"  →  uses underscores; slugs use hyphens only`);
  }

  const ext = file.split(".").pop() ?? "";
  const base = file.slice(0, -(ext.length + 1));

  if (!VALID_EXTENSIONS.includes(ext.toLowerCase())) {
    problems.push(`"${file}"  →  unrecognized extension ".${ext}"`);
    continue;
  }

  if (expected.has(base)) {
    matchedSlugs.add(base);
    continue;
  }

  const guess = closestExpected(base);
  if (guess && guess.distance <= 3) {
    problems.push(
      `"${file}"  →  no game matches "${base}". Did you mean "${guess.slug}.${ext}"? (${expected.get(guess.slug)!.join(" · ")})`,
    );
  } else {
    problems.push(`"${file}"  →  no game named "${base}" in the current seed data (not a close match to anything either)`);
  }
}

const missing = [...expected.keys()].filter((slug) => !matchedSlugs.has(slug)).sort();

console.log(`${files.length} files in public/games/, ${matchedSlugs.size}/${expected.size} expected games matched.\n`);

if (problems.length > 0) {
  console.log(`⚠️  ${problems.length} file(s) need attention:\n`);
  for (const p of problems) console.log(`  ${p}`);
  console.log();
} else {
  console.log("✅ No naming problems found among the files present.\n");
}

if (missing.length > 0) {
  console.log(`${missing.length} game(s) still have no art:\n`);
  for (const slug of missing) console.log(`  ${slug}.png  (${expected.get(slug)!.join(" · ")})`);
}
