import { getClvReport } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function ClvPage() {
  let r;
  try {
    r = await getClvReport();
  } catch (e) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        Couldn&apos;t load CLV report: {(e as Error).message}
      </div>
    );
  }

  return (
    <section>
      <h1 className="text-2xl font-bold">Closing Line Value</h1>
      <p className="mt-1 text-sm text-neutral-500">
        CLV is the real test of edge. Profit/loss is secondary.
      </p>

      {!r.reliable && (
        <div className="mt-4 rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-900">
          <p className="font-semibold">Verdict: not yet reliable</p>
          <p className="text-sm">
            Only {r.sample_size} settled bets — too few to trust. Keep logging (need ~150+).
          </p>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="% Positive CLV" value={`${r.pct_positive_clv.toFixed(1)}%`} />
        <Stat label="Mean CLV (price)" value={`${(r.mean_clv_price * 100).toFixed(2)}%`} />
        <Stat label="Mean CLV (prob)" value={`${(r.mean_clv_prob * 100).toFixed(2)}%`} />
        <Stat
          label="Sample size"
          value={`${r.sample_size}`}
          sub={r.reliable ? "reliable" : "not yet reliable"}
        />
      </div>

      <Breakdown title="By league" data={r.by_league} />
      <Breakdown title="By market" data={r.by_market} />
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border bg-white p-4">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
      {sub && <div className="text-xs text-neutral-400">{sub}</div>}
    </div>
  );
}

function Breakdown({ title, data }: { title: string; data: Record<string, number> }) {
  const entries = Object.entries(data);
  return (
    <div className="mt-8">
      <h2 className="font-semibold">{title}</h2>
      {entries.length === 0 ? (
        <p className="mt-2 text-sm text-neutral-500">No data yet.</p>
      ) : (
        <ul className="mt-2 divide-y rounded-lg border bg-white">
          {entries.map(([k, v]) => (
            <li key={k} className="flex justify-between px-4 py-2 text-sm">
              <span>{k}</span>
              <span className={v >= 0 ? "text-green-700" : "text-red-700"}>
                {(v * 100).toFixed(2)}%
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
