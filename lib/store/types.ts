import { AppState } from "../types";

export interface Store {
  getAll(): Promise<AppState>;
  mutate(updater: (state: AppState) => AppState): Promise<AppState>;
}
