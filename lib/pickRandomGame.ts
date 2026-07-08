import { GameCategory } from "./types";

export function pickRandomGame(category: GameCategory) {
  return category.games[Math.floor(Math.random() * category.games.length)];
}

export function pickRandomCategoryAndGame(categories: GameCategory[]) {
  const category = categories[Math.floor(Math.random() * categories.length)];
  return { category, game: pickRandomGame(category) };
}
