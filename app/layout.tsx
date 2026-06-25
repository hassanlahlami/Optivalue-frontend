import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Value Bets",
  description: "Model-vs-market football value bets (CLV-first).",
};

const nav = [
  { href: "/", label: "Value Bets" },
  { href: "/clv", label: "CLV" },
  { href: "/report", label: "Report Card" },
  { href: "/bets", label: "Bet Log" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
        <header className="border-b bg-white dark:border-neutral-800 dark:bg-neutral-900">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-4">
            <span className="font-semibold">⚽ Value Bets</span>
            {nav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className="text-sm text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-100"
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
