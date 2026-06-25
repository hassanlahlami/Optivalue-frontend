import Link from "next/link";
import { getBets } from "@/lib/api";
import type { ValueBet } from "@/types";

export const dynamic = "force-dynamic";

const filters = [
  { key: "", label: "All" },
  { key: "open", label: "Open" },
  { key: "closed", label: "Closed" },
];

const markets = [
  { key: "", label: "All markets" },
  { key: "h2h", label: "1X2" },
  { key: "totals_goals", label: "O/U Goals" },
  { key: "totals_corners", label: "O/U Corners" },
  { key: "btts", label: "BTTS" },
];

export default async function BetsPage({
  searchParams,
}: {
  searchParams: { status?: string; market?: string };
}) {
  const status =
    searchParams.status === "open" || searchParams.status === "closed"
      ? searchParams.status
      : undefined;
  const market = searchParams.market ?? "";

  let bets: ValueBet[];
  try {
    bets = await getBets(status);
  } catch (e) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        Couldn&apos;t load bets: {(e as Error).message}
      </div>
    );
  }
  if (market) bets = bets.filter((b) => b.market === market);

  const withMarket = (extra: Record<string, string>) => {
    const params = new URLSearchParams();
    if (searchParams.status) params.set("status", searchParams.status);
    if (market) params.set("market", market);
    for (const [k, v] of Object.entries(extra)) {
      if (v) params.set(k, v);
      else params.delete(k);
    }
    const q = params.toString();
    return q ? `/bets?${q}` : "/bets";
  };

  return (
    <section>
      <h1 className="text-2xl font-bold">Bet Log</h1>
      <div className="mt-4 flex flex-wrap gap-2">
        {filters.map((f) => {
          const active = (searchParams.status ?? "") === f.key;
          return (
            <Link
              key={f.key}
              href={withMarket({ status: f.key })}
              className={`rounded px-3 py-1 text-sm ${
                active ? "bg-neutral-900 text-white" : "border bg-white dark:bg-neutral-900 text-neutral-600"
              }`}
            >
              {f.label}
            </Link>
          );
        })}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {markets.map((m) => {
          const active = market === m.key;
          return (
            <Link
              key={m.key}
              href={withMarket({ market: m.key })}
              className={`rounded px-3 py-1 text-xs ${
                active ? "bg-blue-600 text-white" : "border bg-white dark:bg-neutral-900 text-neutral-500"
              }`}
            >
              {m.label}
            </Link>
          );
        })}
      </div>

      {bets.length === 0 ? (
        <p className="mt-8 text-neutral-500">No bets logged yet.</p>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-lg border bg-white dark:bg-neutral-900">
          <table className="w-full text-sm">
            <thead className="bg-neutral-100 dark:bg-neutral-800 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Match</th>
                <th className="px-3 py-2">Selection</th>
                <th className="px-3 py-2">Odds</th>
                <th className="px-3 py-2">EV</th>
                <th className="px-3 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {bets.map((b) => (
                <tr key={b.bet_id}>
                  <td className="whitespace-nowrap px-3 py-2">{b.timestamp?.slice(0, 10)}</td>
                  <td className="px-3 py-2">
                    {b.home ?? b.match_id} {b.away ? `v ${b.away}` : ""}
                  </td>
                  <td className="px-3 py-2">
                    {b.market} {b.selection}
                    {b.line != null ? ` ${b.line}` : ""}
                  </td>
                  <td className="px-3 py-2">
                    {b.best_odds} ({b.book})
                  </td>
                  <td className="px-3 py-2">{(b.ev * 100).toFixed(1)}%</td>
                  <td className="px-3 py-2">{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
