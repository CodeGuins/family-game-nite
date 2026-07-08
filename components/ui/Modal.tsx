"use client";

import { ReactNode } from "react";

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-fuchsia-500/30 bg-[#150a2e] p-6 shadow-[0_0_40px_rgba(217,70,239,0.2)]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-500 hover:text-white">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
