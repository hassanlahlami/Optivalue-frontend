// Single typed wrapper around the backend API. No fetch calls live in components.
import type {
  ValueBet, ClvReport, Health, MatchDetail, BankrollReport, ClvPoint, ReportCard,
} from "@/types";

const BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`API ${path} failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

export function getValueBets(date: string): Promise<ValueBet[]> {
  return getJson<ValueBet[]>(`/api/value-bets?date=${encodeURIComponent(date)}`);
}

export function getBets(status?: "open" | "closed"): Promise<ValueBet[]> {
  const q = status ? `?status=${status}` : "";
  return getJson<ValueBet[]>(`/api/bets${q}`);
}

export function getMatch(matchId: string): Promise<MatchDetail> {
  return getJson<MatchDetail>(`/api/matches/${encodeURIComponent(matchId)}`);
}

export function getClvReport(): Promise<ClvReport> {
  return getJson<ClvReport>(`/api/clv-report`);
}

export function getClvSeries(): Promise<ClvPoint[]> {
  return getJson<ClvPoint[]>(`/api/clv-series`);
}

export function getBankroll(): Promise<BankrollReport> {
  return getJson<BankrollReport>(`/api/bankroll`);
}

export function getHealth(): Promise<Health> {
  return getJson<Health>(`/api/health`);
}

export function getReportCard(): Promise<ReportCard> {
  return getJson<ReportCard>(`/api/report-card`);
}

export async function setPlaced(betId: number, placed: boolean): Promise<void> {
  const res = await fetch(`${BASE}/api/bets/${betId}/placed`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ placed }),
  });
  if (!res.ok) throw new Error(`Failed to update bet ${betId}: ${res.status}`);
}

export { BASE as API_BASE };
