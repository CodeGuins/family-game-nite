// Shared synthwave design tokens. The app commits to a single dark theme
// (no light/dark toggle) so the retro-arcade identity stays consistent
// everywhere rather than flipping look with OS preference.

export const PANEL = "rounded-xl border border-fuchsia-500/20 bg-white/4 backdrop-blur-sm";
export const PANEL_HOVER = "hover:border-fuchsia-400/40 hover:bg-white/7";
export const PANEL_HIGHLIGHT =
  "rounded-xl border border-cyan-400/40 bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.15)]";
export const PANEL_REVEAL =
  "rounded-xl border border-fuchsia-400/40 bg-linear-to-br from-fuchsia-500/10 to-cyan-500/10 shadow-[0_0_30px_rgba(217,70,239,0.2)]";

export const TEXT_MUTED = "text-slate-400";
export const TEXT_BODY = "text-slate-200";

// Error feedback (failed requests etc.) — rose matches the Badge "danger" tone.
export const TEXT_ERROR = "text-rose-300";
export const ALERT_ERROR = "rounded-lg border border-rose-400/40 bg-rose-500/10 p-3 text-sm text-rose-200";

export const HEADING_GRADIENT =
  "text-transparent bg-clip-text bg-linear-to-r from-cyan-200 via-fuchsia-200 to-fuchsia-400";

export const INPUT =
  "rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-slate-100 placeholder:text-slate-500 focus:border-fuchsia-400/60 focus:outline-none focus:ring-1 focus:ring-fuchsia-400/40";

export const PAGE_INTRO_LABEL = "text-sm font-semibold uppercase tracking-[0.2em] text-fuchsia-300/70";
