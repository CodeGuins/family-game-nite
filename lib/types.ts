export const PLAYER_NAMES = ["Dad", "Mom", "Luca", "Bianca", "Leo"] as const;
export type PlayerName = (typeof PLAYER_NAMES)[number];

export interface Player {
  name: string;
  pointTotal: number;
}

export type GameOutcome = "win" | "participate" | "none";

export interface GameResultHistoryEntry {
  type: "game-result";
  id: string;
  timestamp: string;
  categoryName: string;
  gameName: string;
  tournament: boolean;
  results: { player: string; outcome: GameOutcome; points: number }[];
}

export interface AvgnCompleteHistoryEntry {
  type: "avgn-complete";
  id: string;
  timestamp: string;
  player: string;
  gameTitle: string;
  points: number;
}

export interface LegendaryCompleteHistoryEntry {
  type: "legendary-complete";
  id: string;
  timestamp: string;
  player: string;
  achievementTitle: string;
  points: number;
  reversed?: boolean;
}

export interface PointAdjustHistoryEntry {
  type: "point-adjust";
  id: string;
  timestamp: string;
  player: string;
  amount: number;
  reason: string;
}

export interface RewardRedeemHistoryEntry {
  type: "reward-redeem";
  id: string;
  timestamp: string;
  rewardName: string;
  totalCost: number;
  contributions: { player: string; amount: number }[];
}

export type HistoryEntry =
  | GameResultHistoryEntry
  | AvgnCompleteHistoryEntry
  | LegendaryCompleteHistoryEntry
  | PointAdjustHistoryEntry
  | RewardRedeemHistoryEntry;

export interface ActiveChallenge {
  challengeType: string;
  payload: Record<string, unknown>;
  startedAt: string;
}

export interface GameCategory {
  id: string;
  name: string;
  winPointType: "category" | "versus";
  games: { name: string; winCondition: string }[];
}

export type AvgnConsole = "NES" | "SNES" | "Genesis" | "Game Boy";

export interface AvgnGame {
  title: string;
  console: AvgnConsole;
}

export type LegendaryCategory = "1cc" | "avgn" | "other";

export interface LegendaryAchievement {
  id: string;
  title: string;
  category: LegendaryCategory;
  points: number;
}

export interface LegendaryState {
  achievements: LegendaryAchievement[];
  completions: Record<string, Record<string, { completedAt: string }>>;
}

export interface AppState {
  players: Player[];
  history: HistoryEntry[];
  activeChallenges: Record<string, ActiveChallenge>;
  legendaryProgress: LegendaryState;
  gameList: GameCategory[];
  avgnList: AvgnGame[];
}
