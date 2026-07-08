import { AppState } from "@/lib/types";

export interface ActiveChallengeDisplay {
  title: string;
  subtitle?: string;
  link?: { label: string; href: string };
}

export interface ChallengeTypeDef<Item = unknown> {
  id: string;
  label: string;
  rerollCap: number;
  getPool: (state: AppState) => Item[];
  toPayload: (item: Item) => Record<string, unknown>;
  renderActive: (payload: Record<string, unknown>) => ActiveChallengeDisplay;
}
