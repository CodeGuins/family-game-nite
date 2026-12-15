"use client";

import { useState } from "react";
import { useAppState } from "@/lib/state/AppStateContext";
import { GameArt } from "@/components/ui/GameArt";
import { Button } from "@/components/ui/Button";
import { PANEL, PANEL_HOVER, TEXT_ERROR, TEXT_MUTED } from "@/lib/theme";
import { NETWORK_ERROR, responseError } from "@/lib/api/responseError";

function avgnEpisodeSearchUrl(gameTitle: string): string {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`Angry Video Game Nerd ${gameTitle}`)}`;
}

export function AvgnCardPicker({ player }: { player: string }) {
  const { state, refetch } = useAppState();
  const [submittingTitle, setSubmittingTitle] = useState<string | null>(null);
  // Shown under the card that failed, so it's visible where the user clicked.
  const [error, setError] = useState<{ title: string; message: string } | null>(null);

  if (!state) {
    return null;
  }

  const chooseGame = async (gameTitle: string, consoleName: string) => {
    setSubmittingTitle(gameTitle);
    setError(null);
    try {
      const res = await fetch("/api/challenge-roll-commit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          player,
          challengeType: "avgn",
          payload: { gameTitle, console: consoleName },
        }),
      });

      if (res.ok) {
        await refetch();
      } else {
        setError({ title: gameTitle, message: await responseError(res, "Couldn't set this as the challenge") });
      }
    } catch {
      setError({ title: gameTitle, message: NETWORK_ERROR });
    } finally {
      setSubmittingTitle(null);
    }
  };

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-slate-100">Choose a specific AVGN game</h2>
        <p className={TEXT_MUTED}>Pick from cards below to assign a challenge directly for {player}.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {state.avgnList.map((game) => {
          const isSubmitting = submittingTitle === game.title;
          const episodeUrl = avgnEpisodeSearchUrl(game.title);

          return (
            <article key={game.title} className={`${PANEL} ${PANEL_HOVER} flex flex-col gap-3 p-4`}>
              <div className="overflow-hidden rounded-lg border border-white/10 bg-black/20 p-2">
                <GameArt gameName={game.title} />
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="text-sm font-bold text-slate-100">Angry Video Game Nerd - {game.title}</h3>
                <p className={`text-xs ${TEXT_MUTED}`}>{game.console}</p>
                <a
                  href={episodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-medium text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200"
                >
                  Watch episode on YouTube
                </a>
              </div>

              <Button
                variant="secondary"
                onClick={() => chooseGame(game.title, game.console)}
                disabled={Boolean(submittingTitle)}
              >
                {isSubmitting ? "Assigning..." : "Set as challenge"}
              </Button>
              {error?.title === game.title && (
                <p role="alert" className={`text-xs ${TEXT_ERROR}`}>
                  {error.message}
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
