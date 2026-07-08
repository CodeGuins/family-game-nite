import { Store } from "./types";
import { hasKvCredentials, kvStore } from "./kv";
import { fileStore } from "./file";

let store: Store | null = null;

export function getStore(): Store {
  if (!store) {
    store = hasKvCredentials() ? kvStore : fileStore;
  }
  return store;
}
