# Value Bets — Frontend (Next.js)

A read-only dashboard over the Python backend API. App Router + TypeScript + Tailwind.
Server components fetch from the backend; SQLite is never touched directly.

## Setup
    cd frontend
    npm install
    cp .env.example .env.local        # set NEXT_PUBLIC_API_BASE_URL if not localhost:8000
    npm run dev                       # http://localhost:3000

The backend must be running first:
    cd ../backend
    python main.py serve-api          # http://127.0.0.1:8000

(Populate data with `python main.py run-daily` — or `--dry-run` for sample data.)

## Pages
- `/`      Today's value bets, sorted by EV. Shows edge, EV, best odds + book, stake, and the
           plain-language explanation. Empty state: "No value bets today" (a quiet day is correct).
- `/clv`   CLV dashboard — % positive CLV, mean CLV (price + prob), league/market breakdowns,
           and a prominent "not yet reliable" banner below ~150 settled bets. CLV is framed as
           primary; profit/loss is secondary.
- `/bets`  Bet log, filterable by open/closed.

## Conventions
- `NEXT_PUBLIC_API_BASE_URL` points at the backend (default `http://127.0.0.1:8000`).
- All fetches go through `lib/api.ts` (typed); response shapes live in `types/index.ts`.
- Single selections only — no parlay/accumulator UI anywhere.
- Loading states via `app/loading.tsx`; error states rendered inline per page.
