import { NEXT_GAME_NIGHT_DAY_OF_WEEK, NEXT_GAME_NIGHT_HOUR, NEXT_GAME_NIGHT_MINUTE } from "./constants";

export function getNextGameNight(from: Date = new Date()): Date {
  const target = new Date(from);
  target.setHours(NEXT_GAME_NIGHT_HOUR, NEXT_GAME_NIGHT_MINUTE, 0, 0);

  let daysUntil = (NEXT_GAME_NIGHT_DAY_OF_WEEK - from.getDay() + 7) % 7;
  if (daysUntil === 0 && target.getTime() <= from.getTime()) {
    daysUntil = 7;
  }

  target.setDate(from.getDate() + daysUntil);
  return target;
}
