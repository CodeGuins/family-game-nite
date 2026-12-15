import { AppState } from "../types";

export interface Store {
  getAll(): Promise<AppState>;
  mutate(updater: (state: AppState) => AppState): Promise<AppState>;
  // Smallest possible round trip to the backing database, used by the daily
  // keep-alive cron (app/api/keep-alive) so a free Upstash database never
  // counts as idle. Reads nothing meaningful and changes nothing.
  ping(): Promise<{ backend: string }>;
}
