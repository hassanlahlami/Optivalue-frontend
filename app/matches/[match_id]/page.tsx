import Link from "next/link";
import { getMatch } from "@/lib/api";
import type { ValueBet } from "@/types";

export const dynamic = "force-dynamic";

function pct(x: number) {
  return `${(x * 100).toFixed(1)}%`;
}
function fmtKickoff(iso?: string | null) {
  if (!iso) return null;
  const d = new Date(iso);
  return isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, { dateStyle: "full", timeStyle: "short" });
}

export default async function MatchPage({
  params,
}: {
  params: { match_id: string };
}) {
  let data;
  try {
    data = await getMatch(params.match_id);
  } catch (e) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        Couldn&apos;t load match: {(e as Error).message}
      </div>
    );
  }

  const { match, bets } = data;
  if (!match) {
    return (
      <div>
        <Link href="/" className="text-sm text-neutral-500 hover:underline">
          ← Value bets
        </Link>
        <p className="mt-6 text-neutral-600">Match not found.</p>
      </div>
    );
  }

  return (
    <section>
      <Link href="/" className="text-sm text-neutral-500 hover:underline">
        ← Value bets
      </Link>
      <h1 className="mt-3 text-2xl font-bold">
        {match.home} v {match.away}
      </h1>
      <div className="mt-1 flex flex-wrap gap-2 text-sm text-neutral-500">
        <span>{match.league}</span>
        {fmtKickoff(match.kickoff_utc) && <span>· {fmtKickoff(match.kickoff_utc)}</span>}
        <span>· {match.status}</span>
        {match.weather && <span>· {match.weather}</span>}
      </div>

      <h2 className="mt-8 font-semibold">Flagged selections ({bets.length})</h2>
      {bets.length === 0 ? (
        <p className="mt-2 text-sm text-neutral-500">
          No value bets flagged for this match.
        </p>
      ) : (
        <div className="mt-3 space-y-3">
          {bets.map((b) => (
            <SelectionRow key={b.bet_id} b={b} />
          ))}
        </div>
      )}
    </section>
  );
}

function SelectionRow({ b }: { b: ValueBet }) {
  return (
    <article className="rounded-lg border bg-white dark:bg-neutral-900 p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-medium">
          {b.market} · {b.selection}
          {b.line != null ? ` ${b.line}` : ""}
        </span>
        <span className="rounded bg-green-100 px-2 py-0.5 text-sm font-medium text-green-800">
          EV {b.ev >= 0 ? "+" : ""}
          {(b.ev * 100).toFixed(1)}%
        </span>
      </div>
      <div className="mt-2 flex flex-wrap gap-4 text-xs text-neutral-500">
        <span>Model {pct(b.model_prob)}</span>
        <span>Fair {pct(b.fair_prob)}</span>
        <span>Edge {pct(b.edge)}</span>
        <span>
          Best {b.best_odds} @ {b.book}
        </span>
        <span>Stake {b.stake}</span>
        <span>{b.status}</span>
      </div>
      {b.explanation && (
        <p className="mt-3 text-sm leading-relaxed text-neutral-700">{b.explanation}</p>
      )}
    </article>
  );
}
