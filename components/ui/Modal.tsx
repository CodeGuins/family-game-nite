"use client";

import { ReactNode, useEffect, useState } from "react";
import { createPortal } from "react-dom";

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
  // Portal straight to <body>: rendering in place would nest the modal inside
  // the sticky, backdrop-blurred NavBar, whose backdrop-filter creates a new
  // containing block for position:fixed descendants — centering the modal on
  // the (short) header instead of the viewport and clipping it off-screen.
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    // document.body isn't available during SSR; flip after mount, client-only.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!open || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-fuchsia-500/30 bg-[#150a2e] p-6 shadow-[0_0_40px_rgba(217,70,239,0.2)]">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-100">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="text-slate-500 hover:text-white">
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
