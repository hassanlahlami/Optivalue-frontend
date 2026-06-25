// Single typed wrapper around the backend API. No fetch calls live in components.
import type { ValueBet, ClvReport, Health, MatchDetail } from "@/types";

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

export function getHealth(): Promise<Health> {
  return getJson<Health>(`/api/health`);
}

export { BASE as API_BASE };
