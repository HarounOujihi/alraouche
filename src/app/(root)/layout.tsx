import type { Metadata } from "next";
import "../globals.css";

export const metadata: Metadata = {
  title: "Al Raouche · الروشة",
  robots: { index: false },
};

/** Minimal root layout for `/`, which only forwards to a locale. */
export default function RootRedirectLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="grid min-h-dvh place-items-center bg-paper text-ink">{children}</body>
    </html>
  );
}
