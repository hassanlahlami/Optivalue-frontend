import { getClvReport, getClvSeries, getBankroll } from "@/lib/api";
import { Sparkline } from "@/components/Charts";
import type { ClvPoint, BankrollReport } from "@/types";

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
  // Charts are best-effort: a failure here shouldn't take down the headline verdict.
  let series: ClvPoint[] = [];
  let bankroll: BankrollReport | null = null;
  try {
    [series, bankroll] = await Promise.all([getClvSeries(), getBankroll()]);
  } catch {
    /* leave charts empty */
  }

  const verdict = r.significant
    ? { cls: "border-green-300 bg-green-50 text-green-900", title: "Verdict: beating the close (significant)" }
    : r.reliable
      ? { cls: "border-amber-300 bg-amber-50 text-amber-900", title: "Verdict: reliable sample, not statistically significant" }
      : { cls: "border-amber-300 bg-amber-50 text-amber-900", title: "Verdict: not yet reliable" };

  return (
    <section>
      <h1 className="text-2xl font-bold">Closing Line Value</h1>
      <p className="mt-1 text-sm text-neutral-500">
        CLV is the real test of edge. Profit/loss is secondary.
      </p>

      <div className={`mt-4 rounded-lg border p-4 ${verdict.cls}`}>
        <p className="font-semibold">{verdict.title}</p>
        <p className="text-sm">
          {r.sample_size} settled bets · mean CLV {(r.mean_clv_price * 100).toFixed(2)}% (95% CI{" "}
          {(r.clv_price_ci_low * 100).toFixed(2)}% to {(r.clv_price_ci_high * 100).toFixed(2)}%)
          {!r.reliable && " — keep logging (need ~150+)"}
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="% Positive CLV" value={`${r.pct_positive_clv.toFixed(1)}%`} />
        <Stat label="Mean CLV (price)" value={`${(r.mean_clv_price * 100).toFixed(2)}%`} />
        <Stat label="Mean CLV (prob)" value={`${(r.mean_clv_prob * 100).toFixed(2)}%`} />
        <Stat
          label="Sample size"
          value={`${r.sample_size}`}
          sub={r.significant ? "significant" : r.reliable ? "reliable" : "not yet reliable"}
        />
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border bg-white dark:bg-neutral-900 p-4">
          <h2 className="text-sm font-semibold">CLV per bet (over time)</h2>
          <div className="mt-3">
            <Sparkline values={series.map((p) => p.clv_price * 100)} />
          </div>
        </div>
        {bankroll && (
          <div className="rounded-lg border bg-white dark:bg-neutral-900 p-4">
            <h2 className="text-sm font-semibold">Bankroll &amp; risk</h2>
            <p className="mt-1 text-xl font-semibold">
              {bankroll.current.toFixed(1)}u{" "}
              <span className="text-xs font-normal text-neutral-400">
                / start {bankroll.starting.toFixed(0)}u
              </span>
            </p>
            <p className="text-xs text-neutral-500">
              {bankroll.settled_count} settled · risk-of-ruin{" "}
              {(bankroll.risk_of_ruin * 100).toFixed(1)}% over {bankroll.open_count} open
            </p>
            <div className="mt-2">
              <Sparkline values={bankroll.curve} />
            </div>
          </div>
        )}
      </div>

      <Breakdown title="By league" data={r.by_league} />
      <Breakdown title="By market" data={r.by_market} />
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border bg-white dark:bg-neutral-900 p-4">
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
        <ul className="mt-2 divide-y rounded-lg border bg-white dark:bg-neutral-900">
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
