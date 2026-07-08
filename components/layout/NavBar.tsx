"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAdmin } from "@/lib/admin/AdminContext";
import { PlayerSwitcher } from "./PlayerSwitcher";
import { AdminLoginModal } from "./AdminLoginModal";
import { Button } from "@/components/ui/Button";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/picker", label: "Game Picker" },
  { href: "/all-week-long", label: "All Week Long" },
  { href: "/legendary", label: "Legendary" },
  { href: "/points", label: "Points" },
  { href: "/rewards", label: "Rewards" },
  { href: "/history", label: "History" },
];

export function NavBar() {
  const pathname = usePathname();
  const { isAdmin, logout } = useAdmin();
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-fuchsia-500/20 bg-[#0d0221]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <nav className="flex flex-wrap items-center gap-1">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                pathname === link.href
                  ? "bg-linear-to-r from-fuchsia-600 to-cyan-500 text-white shadow-[0_0_15px_rgba(217,70,239,0.45)]"
                  : "text-slate-300 hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <PlayerSwitcher />
          {isAdmin ? (
            <Button variant="secondary" onClick={logout}>
              Log out (admin)
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => setLoginOpen(true)}>
              Admin login
            </Button>
          )}
        </div>
      </div>
      <AdminLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </header>
  );
}
