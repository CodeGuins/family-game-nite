"use client";

import { useState } from "react";
import { slugify } from "@/lib/slug";

const EXTENSIONS = ["png", "jpg", "jpeg", "webp"];

// Renders /public/games/<slugified-name>.<ext> if it exists, trying a few
// extensions in turn, and collapses to nothing (no broken-image box) if none
// are found — lets art be added progressively, game by game.
//
// Keyed by gameName so the lookup state (extension index / failed) resets
// when the same card switches games, e.g. after a reroll. Without the key, a
// game with no art left `failed` set and hid art for every later game.
export function GameArt({ gameName }: { gameName: string }) {
  return <GameArtImage key={gameName} gameName={gameName} />;
}

function GameArtImage({ gameName }: { gameName: string }) {
  const [extIndex, setExtIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  const handleError = () => {
    if (extIndex < EXTENSIONS.length - 1) setExtIndex((i) => i + 1);
    else setFailed(true);
  };

  return (
    <div className="flex justify-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- local, variable-dimension, user-supplied art; next/image adds no value here */}
      <img
        src={`/games/${slugify(gameName)}.${EXTENSIONS[extIndex]}`}
        alt={gameName}
        className="max-h-80 max-w-full w-auto rounded-lg border border-white/10 bg-white/5 object-contain"
        onError={handleError}
      />
    </div>
  );
}
