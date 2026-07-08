"use client";

import { ButtonHTMLAttributes } from "react";

type Variant = "primary" | "secondary" | "danger" | "ghost";

const VARIANT_CLASSES: Record<Variant, string> = {
  primary:
    "bg-linear-to-r from-fuchsia-600 to-cyan-500 text-white shadow-[0_0_15px_rgba(217,70,239,0.35)] hover:shadow-[0_0_25px_rgba(34,211,238,0.5)] disabled:opacity-40 disabled:shadow-none",
  secondary:
    "border border-cyan-400/30 bg-white/5 text-slate-100 hover:bg-white/10 hover:border-cyan-400/50 disabled:opacity-40",
  danger:
    "bg-linear-to-r from-rose-600 to-orange-500 text-white shadow-[0_0_15px_rgba(244,63,94,0.35)] hover:shadow-[0_0_25px_rgba(244,63,94,0.5)] disabled:opacity-40 disabled:shadow-none",
  ghost: "bg-transparent text-slate-300 hover:bg-white/5 hover:text-white disabled:text-slate-600",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  );
}
