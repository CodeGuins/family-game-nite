// Prints the exact filename every game/challenge art image should use,
// derived from the current seed data. Re-run after editing gameList/avgnList
// in lib/seed.ts. Usage: npm run art:manifest
import { SEED_GAME_LIST, SEED_AVGN_LIST } from "../lib/seed";
import { slugify } from "../lib/slug";

const rows: { filename: string; title: string; source: string }[] = [];

for (const category of SEED_GAME_LIST) {
  for (const game of category.games) {
    rows.push({ filename: `${slugify(game.name)}.png`, title: game.name, source: category.name });
  }
}

for (const avgnGame of SEED_AVGN_LIST) {
  rows.push({ filename: `${slugify(avgnGame.title)}.png`, title: avgnGame.title, source: `AVGN / ${avgnGame.console}` });
}

const seen = new Map<string, string[]>();
for (const row of rows) {
  const existing = seen.get(row.filename) ?? [];
  existing.push(`${row.title} (${row.source})`);
  seen.set(row.filename, existing);
}

const unique = [...seen.entries()].sort(([a], [b]) => a.localeCompare(b));

console.log(`${unique.length} unique image files needed (drop into public/games/):\n`);
for (const [filename, sources] of unique) {
  const sharedNote = sources.length > 1 ? `  [shared by: ${sources.join(" · ")}]` : `  (${sources[0]})`;
  console.log(`${filename}${sharedNote}`);
}
console.log(
  `\n.png is the primary convention; .jpg/.jpeg/.webp also work if you have those instead — just match the filename before the extension.`,
);
