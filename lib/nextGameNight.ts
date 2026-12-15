import {
  GAME_NIGHT_TIME_ZONE,
  NEXT_GAME_NIGHT_DAY_OF_WEEK,
  NEXT_GAME_NIGHT_HOUR,
  NEXT_GAME_NIGHT_MINUTE,
} from "./constants";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Wall-clock fields of `date` as seen in `timeZone`.
function zonedParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    weekday: "short",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value;
  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    hour: Number(get("hour")),
    minute: Number(get("minute")),
    second: Number(get("second")),
    weekday: WEEKDAYS.indexOf(get("weekday")),
  };
}

// How far `timeZone`'s wall clock is ahead of UTC at instant `utcMs`.
function zoneOffsetMs(utcMs: number, timeZone: string): number {
  const p = zonedParts(new Date(utcMs), timeZone);
  const wallAsUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  return wallAsUtc - Math.floor(utcMs / 1000) * 1000;
}

// The instant at which `timeZone`'s wall clock reads the given date/time.
// Day overflow (e.g. day 35) is normalized, like Date.UTC.
function zonedWallTimeToDate(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timeZone: string,
): Date {
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute);
  // Two passes so a DST change between the guess and the answer is handled.
  let utc = wallAsUtc - zoneOffsetMs(wallAsUtc, timeZone);
  utc = wallAsUtc - zoneOffsetMs(utc, timeZone);
  return new Date(utc);
}

// Next game night (Thursday 6:00 PM in the family's time zone, America/Denver),
// independent of the viewing device's time zone.
export function getNextGameNight(from: Date = new Date(), timeZone: string = GAME_NIGHT_TIME_ZONE): Date {
  const now = zonedParts(from, timeZone);
  const daysUntil = (NEXT_GAME_NIGHT_DAY_OF_WEEK - now.weekday + 7) % 7;

  const target = zonedWallTimeToDate(
    now.year,
    now.month,
    now.day + daysUntil,
    NEXT_GAME_NIGHT_HOUR,
    NEXT_GAME_NIGHT_MINUTE,
    timeZone,
  );
  if (target.getTime() > from.getTime()) return target;

  // It's game-night day and the start time has passed: next week.
  return zonedWallTimeToDate(
    now.year,
    now.month,
    now.day + daysUntil + 7,
    NEXT_GAME_NIGHT_HOUR,
    NEXT_GAME_NIGHT_MINUTE,
    timeZone,
  );
}
