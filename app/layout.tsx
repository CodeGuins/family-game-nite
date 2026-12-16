import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppStateProvider } from "@/lib/state/AppStateContext";
import { AdminProvider } from "@/lib/admin/AdminContext";
import { PlayerProvider } from "@/lib/player/PlayerContext";
import { NavBar } from "@/components/layout/NavBar";
import { AppStateGate } from "@/components/layout/AppStateGate";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Family Game Night",
  description: "Point-tracking, spinner, and rewards shop for family game night",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* overflow-x-clip: the home page's full-bleed hero is 100vw wide, which
          includes the vertical scrollbar on desktop and caused sideways scroll.
          clip (not hidden) avoids creating a scroll container, so the sticky
          NavBar keeps working. */}
      <body className="min-h-full flex flex-col overflow-x-clip font-sans text-slate-100">
        <AdminProvider>
          <PlayerProvider>
            <AppStateProvider>
              <NavBar />
              <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
                <AppStateGate>{children}</AppStateGate>
              </main>
            </AppStateProvider>
          </PlayerProvider>
        </AdminProvider>
      </body>
    </html>
  );
}
