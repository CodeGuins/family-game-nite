import { AvgnGame } from "@/lib/types";
import { ChallengeTypeDef } from "./types";

function youtubeSearchUrl(gameTitle: string): string {
  const query = `avgn ${gameTitle}`;
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

export const avgnChallengeType: ChallengeTypeDef<AvgnGame> = {
  id: "avgn",
  label: "AVGN Challenge",
  rerollCap: 2,
  getPool: (state) => state.avgnList,
  toPayload: (item) => ({ gameTitle: item.title, console: item.console }),
  renderActive: (payload) => {
    const gameTitle = payload.gameTitle as string;
    const consoleName = payload.console as string;
    return {
      title: gameTitle,
      subtitle: consoleName,
      link: { label: "Search on YouTube", href: youtubeSearchUrl(gameTitle) },
    };
  },
};
