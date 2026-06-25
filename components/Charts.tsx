// Tiny dependency-free SVG charts (no chart library needed).

export function Sparkline({
  values,
  width = 280,
  height = 48,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  if (values.length < 2) {
    return <p className="text-xs text-neutral-400">Not enough data to chart yet.</p>;
  }
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const dx = width / (values.length - 1);
  const points = values
    .map((v, i) => `${(i * dx).toFixed(1)},${(height - ((v - min) / span) * height).toFixed(1)}`)
    .join(" ");
  // zero baseline (if 0 is within range)
  const zeroY = max >= 0 && min <= 0 ? height - ((0 - min) / span) * height : null;
  return (
    <svg width={width} height={height} className="overflow-visible">
      {zeroY !== null && (
        <line x1={0} y1={zeroY} x2={width} y2={zeroY} stroke="#d4d4d4" strokeDasharray="3 3" />
      )}
      <polyline points={points} fill="none" stroke="#2563eb" strokeWidth={2} />
    </svg>
  );
}

export function ModelMarketBar({ model, fair }: { model: number; fair: number }) {
  // Two stacked mini bars comparing our model probability to the market's fair probability.
  const row = (label: string, p: number, color: string) => (
    <div className="flex items-center gap-2">
      <span className="w-10 text-[10px] uppercase text-neutral-400">{label}</span>
      <div className="h-2 flex-1 rounded bg-neutral-100">
        <div className={`h-2 rounded ${color}`} style={{ width: `${Math.max(0, Math.min(1, p)) * 100}%` }} />
      </div>
      <span className="w-10 text-right text-[10px] text-neutral-500">{(p * 100).toFixed(0)}%</span>
    </div>
  );
  return (
    <div className="mt-2 space-y-1">
      {row("Model", model, "bg-blue-500")}
      {row("Market", fair, "bg-neutral-400")}
    </div>
  );
}
