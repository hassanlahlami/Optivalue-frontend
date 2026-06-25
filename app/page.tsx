import Link from "next/link";
import { getValueBets } from "@/lib/api";
import { ModelMarketBar } from "@/components/Charts";
import { PlacedToggle } from "@/components/PlacedToggle";
import type { ValueBet } from "@/types";

export const dynamic = "force-dynamic";

function pct(x: number) {
  return `${(x * 100).toFixed(1)}%`;
}
function todayISO() {
  return new Date().toISOString().slice(0, 10);
}
export function fmtKickoff(iso: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default async function Page({
  searchParams,
}: {
  searchParams: { date?: string };
}) {
  const date = searchParams.date ?? todayISO();

  let bets: ValueBet[];
  try {
    bets = await getValueBets(date);
  } catch (e) {
    return <ErrorState message={(e as Error).message} />;
  }

  return (
    <section>
      <h1 className="text-2xl font-bold">Today&apos;s Value Bets</h1>
      <p className="mt-1 text-sm text-neutral-500">
        {date} · sorted by expected value · single selections only
      </p>

      {bets.length === 0 ? (
        <div className="mt-8 rounded-lg border bg-white dark:bg-neutral-900 p-8 text-center text-neutral-600">
          No value bets today. A quiet day is a correct result, not an error.
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {bets.map((b) => (
            <BetCard key={b.bet_id} b={b} />
          ))}
        </div>
      )}
    </section>
  );
}

function BetCard({ b }: { b: ValueBet }) {
  return (
    <article className="rounded-lg border bg-white dark:bg-neutral-900 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <Link
          href={`/matches/${b.match_id}`}
          className="font-semibold text-neutral-900 hover:underline"
        >
          {b.home ?? b.match_id} {b.away ? `v ${b.away}` : ""}
        </Link>
        <div className="flex items-center gap-2">
          <PlacedToggle betId={b.bet_id} placed={b.placed === 1} />
          <span className="rounded bg-green-100 px-2 py-0.5 text-sm font-medium text-green-800">
            EV {b.ev >= 0 ? "+" : ""}
            {(b.ev * 100).toFixed(1)}%
          </span>
        </div>
      </div>
      <p className="mt-0.5 text-xs text-neutral-500">
        {b.league}
        {fmtKickoff(b.kickoff_utc) ? ` · ${fmtKickoff(b.kickoff_utc)}` : ""}
        {b.weather ? ` · ${b.weather}` : ""}
      </p>
      <p className="mt-1 text-sm">
        <span className="font-medium">{b.selection}</span>
        {b.line != null ? ` ${b.line}` : ""} · {b.market} · best{" "}
        <span className="font-medium">{b.best_odds}</span> @ {b.book}
      </p>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-neutral-500">
        <span>Edge {pct(b.edge)}</span>
        <span>Stake {b.stake}</span>
      </div>
      <ModelMarketBar model={b.model_prob} fair={b.fair_prob} />
      {b.explanation && (
        <p className="mt-3 text-sm leading-relaxed text-neutral-700">{b.explanation}</p>
      )}
    </article>
  );
}

function ErrorState({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
      <p className="font-semibold">Couldn&apos;t reach the backend API.</p>
      <p className="mt-1 text-sm">{message}</p>
      <p className="mt-2 text-sm">
        Is the backend running?{" "}
        <code className="rounded bg-red-100 px-1">cd backend &amp;&amp; python main.py serve-api</code>
      </p>
    </div>
  );
}
