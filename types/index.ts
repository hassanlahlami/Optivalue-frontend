// TypeScript shapes mirroring the backend JSON (FastAPI read layer over SQLite).

export interface ValueBet {
  bet_id: number;
  timestamp: string;
  match_id: string;
  league: string;
  market: string; // h2h | totals_goals | totals_corners
  selection: string;
  line: number | null;
  model_prob: number;
  fair_prob: number;
  edge: number;
  ev: number;
  taken_odds: number;
  best_odds: number;
  book: string;
  stake: number;
  status: string; // open | closed
  explanation: string | null;
  home: string | null;
  away: string | null;
  kickoff_utc: string | null;
  weather: string | null;
  placed: number; // 0/1 — did you actually place this bet?
}

export interface CalibrationBin {
  bin_lo: number;
  bin_hi: number;
  n: number;
  mean_pred: number;
  empirical: number;
}

export interface ReportCard {
  available: boolean;
  note?: string;
  sample_size?: number;
  skipped?: number;
  brier?: number;
  baseline_brier?: number;
  log_loss?: number;
  ece_home?: number;
  calibration_home?: CalibrationBin[];
}

export interface ClvReport {
  sample_size: number;
  pct_positive_clv: number;
  mean_clv_price: number;
  mean_clv_prob: number;
  clv_price_ci_low: number;
  clv_price_ci_high: number;
  significant: boolean;
  reliable: boolean;
  by_league: Record<string, number>;
  by_market: Record<string, number>;
}

export interface BankrollReport {
  starting: number;
  current: number;
  settled_count: number;
  curve: number[];
  open_count: number;
  risk_of_ruin: number;
  median_final: number;
  p05_final: number;
}

export interface ClvPoint {
  settled_at: string;
  clv_price: number;
}

export interface MatchInfo {
  match_id: string;
  league: string;
  home: string;
  away: string;
  kickoff_utc: string;
  status: string;
  weather: string | null;
}

export interface MatchDetail {
  match: MatchInfo | null;
  bets: ValueBet[];
}

export interface Health {
  status: string;
}
