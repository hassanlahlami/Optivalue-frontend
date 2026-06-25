import { getReportCard } from "@/lib/api";
import { Sparkline } from "@/components/Charts";

export const dynamic = "force-dynamic";

export default async function ReportPage() {
  let rc;
  try {
    rc = await getReportCard();
  } catch (e) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-red-800">
        Couldn&apos;t load report card: {(e as Error).message}
      </div>
    );
  }

  if (!rc.available) {
    return (
      <section>
        <h1 className="text-2xl font-bold">Model Report Card</h1>
        <div className="mt-4 rounded-lg border bg-white p-6 text-neutral-600 dark:bg-neutral-900 dark:text-neutral-300">
          {rc.note ?? "No report card yet."} Run{" "}
          <code className="rounded bg-neutral-100 px-1 dark:bg-neutral-800">python main.py backtest</code>.
        </div>
      </section>
    );
  }

  const beats = (rc.brier ?? 1) < (rc.baseline_brier ?? 0);
  const cal = rc.calibration_home ?? [];

  return (
    <section>
      <h1 className="text-2xl font-bold">Model Report Card</h1>
      <p className="mt-1 text-sm text-neutral-500">
        Out-of-sample skill. Lower Brier / log-loss is better; the model should beat the base-rate baseline.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat label="Brier" value={(rc.brier ?? 0).toFixed(4)} sub={beats ? "beats baseline" : "no skill vs baseline"} />
        <Stat label="Baseline Brier" value={(rc.baseline_brier ?? 0).toFixed(4)} />
        <Stat label="Log-loss" value={(rc.log_loss ?? 0).toFixed(4)} />
        <Stat label="ECE (home)" value={(rc.ece_home ?? 0).toFixed(4)} />
      </div>

      <h2 className="mt-8 font-semibold">Home-win calibration</h2>
      <p className="text-sm text-neutral-500">Mean predicted (blue) should track empirical frequency.</p>
      {cal.length === 0 ? (
        <p className="mt-2 text-sm text-neutral-400">No calibration data in the last backtest.</p>
      ) : (
        <>
          <div className="mt-3 flex flex-wrap gap-6 rounded-lg border bg-white p-4 dark:bg-neutral-900">
            <div>
              <div className="text-xs text-neutral-400">predicted</div>
              <Sparkline values={cal.map((c) => c.mean_pred * 100)} width={220} />
            </div>
            <div>
              <div className="text-xs text-neutral-400">empirical</div>
              <Sparkline values={cal.map((c) => c.empirical * 100)} width={220} />
            </div>
          </div>
          <div className="mt-3 overflow-x-auto rounded-lg border bg-white dark:bg-neutral-900">
            <table className="w-full text-sm">
              <thead className="bg-neutral-100 text-left text-xs uppercase text-neutral-500 dark:bg-neutral-800">
                <tr>
                  <th className="px-3 py-2">Prob bin</th>
                  <th className="px-3 py-2">n</th>
                  <th className="px-3 py-2">Mean pred</th>
                  <th className="px-3 py-2">Empirical</th>
                </tr>
              </thead>
              <tbody className="divide-y dark:divide-neutral-800">
                {cal.map((c, i) => (
                  <tr key={i}>
                    <td className="px-3 py-2">
                      {(c.bin_lo * 100).toFixed(0)}–{(c.bin_hi * 100).toFixed(0)}%
                    </td>
                    <td className="px-3 py-2">{c.n}</td>
                    <td className="px-3 py-2">{(c.mean_pred * 100).toFixed(1)}%</td>
                    <td className="px-3 py-2">{(c.empirical * 100).toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-lg border bg-white p-4 dark:bg-neutral-900">
      <div className="text-xs text-neutral-500">{label}</div>
      <div className="mt-1 text-lg font-semibold">{value}</div>
      {sub && <div className="text-xs text-neutral-400">{sub}</div>}
    </div>
  );
}
