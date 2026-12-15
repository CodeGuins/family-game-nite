export const POINTS = {
  participation: 2,
  categoryWin: 8,
  versusWin: 6,
  tournamentWin: 12,
  legendary: 60,
} as const;

export interface RewardTier {
  name: string;
  tier: "low" | "medium" | "high";
  cost: number;
  pacing: string;
}

export const REWARDS: RewardTier[] = [
  { name: "Piece of candy", tier: "low", cost: 10, pacing: "Single average night" },
  { name: "Pick next car song / stay up 15 min late", tier: "low", cost: 8, pacing: "Single night" },
  { name: "Movie night (you pick the movie)", tier: "medium", cost: 45, pacing: "Great single night, or ~2 weeks combined" },
  { name: "1-on-1 game/sport time with a parent", tier: "medium", cost: 45, pacing: "~2 weeks" },
  { name: "Sleepover", tier: "medium", cost: 55, pacing: "~2-3 weeks" },
  { name: "Pick dinner", tier: "high", cost: 70, pacing: "~3 weeks" },
  { name: "Movie with just Mom / just Dad", tier: "high", cost: 65, pacing: "~3 weeks" },
  { name: "DQ trip for all", tier: "high", cost: 120, pacing: "~5 weeks — biggest reward" },
];

export const ADMIN_USERNAME = "abiv23";

// Game night is scheduled in the family's local time, regardless of the time
// zone of whichever device is showing the countdown.
export const GAME_NIGHT_TIME_ZONE = "America/Denver";
export const NEXT_GAME_NIGHT_DAY_OF_WEEK = 4; // Thursday (0 = Sunday)
export const NEXT_GAME_NIGHT_HOUR = 18; // 6:00 PM
export const NEXT_GAME_NIGHT_MINUTE = 0;
