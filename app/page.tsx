"use client";

import { useState } from "react";
import Link from "next/link";
import { useAppState } from "@/lib/state/AppStateContext";
import { usePlayer } from "@/lib/player/PlayerContext";
import { GameCategory } from "@/lib/types";
import { pickRandomCategoryAndGame } from "@/lib/pickRandomGame";
import { CHALLENGE_REGISTRY } from "@/lib/challenges/registry";
import { CountdownTimer } from "@/components/ui/CountdownTimer";
import { GameRevealCard } from "@/components/picker/GameRevealCard";
import { LogResultForm } from "@/components/picker/LogResultForm";
import { TopThreePodium } from "@/components/points/TopThreePodium";

export default function HomePage() {
  const { state, loading } = useAppState();
  const { whoAmI } = usePlayer();
  const [category, setCategory] = useState<GameCategory | null>(null);
  const [game, setGame] = useState<{ name: string; winCondition: string } | null>(null);
  const [rerollUsed, setRerollUsed] = useState(false);

  const activeChallenge = whoAmI && state ? state.activeChallenges[whoAmI] : null;
  const challengeType = activeChallenge ? CHALLENGE_REGISTRY[activeChallenge.challengeType] : null;
  const challengeDisplay = activeChallenge && challengeType ? challengeType.renderActive(activeChallenge.payload) : null;
  const activeQuestRows = state
    ? Object.entries(state.activeChallenges)
        .map(([player, challenge]) => {
          const def = CHALLENGE_REGISTRY[challenge.challengeType];
          if (!def) {
            return null;
          }

          const display = def.renderActive(challenge.payload);
          return {
            player,
            label: def.label,
            title: display.title,
          };
        })
        .filter((row): row is { player: string; label: string; title: string } => row !== null)
        .sort((a, b) => a.player.localeCompare(b.player))
    : [];

  const spin = () => {
    if (!state) return;
    const picked = pickRandomCategoryAndGame(state.gameList);
    setCategory(picked.category);
    setGame(picked.game);
    setRerollUsed(false);
  };

  const handleReroll = () => {
    if (!state || rerollUsed) return;
    const picked = pickRandomCategoryAndGame(state.gameList);
    setCategory(picked.category);
    setGame(picked.game);
    setRerollUsed(true);
  };

  const handleStartOver = () => {
    setCategory(null);
    setGame(null);
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Full-bleed synthwave hero — breaks out of the layout's max-w-5xl container */}
      <div className="relative left-1/2 right-1/2 -mx-[50vw] w-screen overflow-hidden bg-[linear-gradient(180deg,#0d0221_0%,#1a0b3d_55%,#0d0221_100%)] px-4 py-16">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 18% 20%, rgba(217,70,239,0.35) 0%, transparent 45%), radial-gradient(circle at 82% 15%, rgba(34,211,238,0.3) 0%, transparent 40%)",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(to bottom, #fff 0px, #fff 1px, transparent 1px, transparent 3px)",
          }}
        />

        <div className="relative mx-auto flex max-w-xl flex-col items-center gap-8 text-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-fuchsia-300/80">Family Game Night</p>
            <h1 className="mt-3 text-4xl font-black text-transparent bg-clip-text bg-linear-to-r from-cyan-200 via-fuchsia-200 to-fuchsia-400 filter-[drop-shadow(0_0_18px_rgba(217,70,239,0.45))] sm:text-5xl">
              Next game night starts in…
            </h1>
          </div>

          <CountdownTimer />

          <div className="rounded-full border border-cyan-400/40 bg-cyan-400/10 px-6 py-2 text-sm font-medium text-cyan-100 shadow-[0_0_20px_rgba(34,211,238,0.25)]">
            This week&apos;s theme: bring your A-game 🎮
          </div>

          {!category || !game ? (
            <div className="flex flex-col items-center gap-3">
              <button
                onClick={spin}
                disabled={loading}
                className="rounded-xl bg-linear-to-r from-fuchsia-600 to-cyan-500 px-8 py-4 text-lg font-black text-white shadow-[0_0_25px_rgba(217,70,239,0.5)] transition-shadow hover:shadow-[0_0_40px_rgba(34,211,238,0.7)] disabled:opacity-60"
              >
                Spin for tonight&apos;s game →
              </button>
              <Link href="/picker" className="text-sm text-cyan-200/80 underline decoration-cyan-400/50 hover:text-cyan-100">
                Want to pick a specific category instead?
              </Link>
            </div>
          ) : (
            <p className="text-sm text-fuchsia-200/70">Tonight&apos;s pick is in ↓</p>
          )}
        </div>
      </div>

      {state && (
        <div className="mx-auto w-full max-w-3xl rounded-xl border border-fuchsia-400/25 bg-white/4 p-5">
          <h2 className="text-lg font-bold text-slate-100">Active Week-Long Quests</h2>
          {activeQuestRows.length > 0 ? (
            <div className="mt-3 flex flex-col gap-2">
              {activeQuestRows.map((row) => (
                <p key={`${row.player}-${row.title}`} className="text-sm text-slate-200">
                  <span className="font-semibold text-cyan-200">{row.player}</span>: {row.label}: {row.title}
                </p>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-400">No active week-long quests yet.</p>
          )}
          <Link href="/all-week-long" className="mt-3 inline-block text-sm text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200">
            Manage weekly quests
          </Link>
        </div>
      )}

      {state && <TopThreePodium players={state.players} />}

      {whoAmI && challengeDisplay && challengeType && (
        <div className="mx-auto w-full max-w-xl rounded-xl border border-cyan-400/30 bg-cyan-500/8 px-5 py-4">
          <p className="text-sm font-semibold text-cyan-200">
            {whoAmI} is attempting: {challengeType.label}: {challengeDisplay.title}
          </p>
          {challengeDisplay.subtitle && <p className="mt-1 text-xs text-cyan-100/70">{challengeDisplay.subtitle}</p>}
          <Link href="/all-week-long" className="mt-2 inline-block text-sm text-cyan-300 underline decoration-cyan-400/50 hover:text-cyan-200">
            View all weekly challenge actions
          </Link>
        </div>
      )}

      {category && game && (
        <div className="mx-auto flex w-full max-w-xl flex-col gap-6 text-left">
          <GameRevealCard
            category={category}
            game={game}
            canReroll={!rerollUsed}
            onReroll={handleReroll}
            secondaryLabel="Start over"
            onSecondaryAction={handleStartOver}
          />
          <LogResultForm key={`${category.id}-${game.name}`} defaultCategoryId={category.id} defaultGameName={game.name} />
        </div>
      )}
    </div>
  );
}
