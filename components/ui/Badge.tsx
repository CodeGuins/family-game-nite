export function Badge({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "gold" | "green" | "red" }) {
  const toneClasses = {
    default: "border border-white/15 bg-white/5 text-slate-300",
    gold: "border border-amber-400/40 bg-amber-400/10 text-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.2)]",
    green: "border border-emerald-400/40 bg-emerald-400/10 text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.2)]",
    red: "border border-rose-400/40 bg-rose-400/10 text-rose-200 shadow-[0_0_10px_rgba(251,113,133,0.2)]",
  }[tone];

  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${toneClasses}`}>{children}</span>;
}
