import { ChallengeTypeDef } from "./types";
import { avgnChallengeType } from "./avgn";

// Register additional challenge types here (e.g. "zero-death run") as they're added.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const CHALLENGE_REGISTRY: Record<string, ChallengeTypeDef<any>> = {
  [avgnChallengeType.id]: avgnChallengeType,
};
