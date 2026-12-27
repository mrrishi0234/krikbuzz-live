# Krikbuzz Live

A mobile-first, real-time cricket match centre with a continuously running demo match, ordered ball events, WebSocket replay, predictions, leaderboard, fan chat and grounded match Q&A.
# Krikbuzz Live 🏏

**Live Website:** https://krikbuzz-live-client-elbj.onrender.com

**GitHub Repository:** https://github.com/mrrishi0234/krikbuzz-live

A real-time cricket match centre featuring live scores, ball-by-ball updates, AI-powered match insights, predictions, leaderboard, and fan chat.
## Stack
- React + Vite frontend
- Node.js + Express API
- SQLite persistence (`better-sqlite3`, WAL mode)
- Native WebSocket (`ws`)
- JWT + bcrypt authentication
- Optional Groq-compatible LLM for ball commentary; deterministic factual fallback when no API key is configured

## Requirements
Node.js 20+ and npm.

## Run locally
```bash
npm install
npm --prefix server install
npm --prefix client install
cp server/.env.example server/.env
# Edit JWT_SECRET and ADMIN_PASSWORD in server/.env
npm run dev
```

Frontend: http://localhost:5173  
API: http://localhost:4000  
Health: http://localhost:4000/api/health

The `demo` match simulator starts automatically and inserts a delivery every 3 seconds. Data persists in `server/data/krikbuzz.sqlite`.

## Optional AI commentary
Set `GROQ_API_KEY` and optionally `GROQ_MODEL` in `server/.env`. The prompt sends only the delivery fields and explicitly prohibits inferred statistics. The live ball is broadcast and persisted before commentary generation completes. The same optional provider is used to classify fan chat; a local high-severity abuse filter remains active. If the provider is unavailable, commentary falls back to a factual template and moderation falls back to the local filter.

## Admin
On first boot, the server creates an admin account from `ADMIN_EMAIL` and `ADMIN_PASSWORD`. Admin credentials must be set in the server environment. The `/api/matches/:id/simulate` endpoint requires a valid admin bearer token.

## API contract
- `GET /api/health`
- `POST /api/auth/signup` `{email,password,name}`
- `POST /api/auth/login` `{email,password}`
- `GET /api/matches`
- `GET /api/matches/:id/balls?since=<seq>`
- `GET /ws?matchId=<id>&since=<seq>` — replays persisted balls after `since`, in ascending sequence order, then streams live events.
- `POST /api/matches/:id/predictions` `{innings,over,bucket}` (`0-5`, `6-10`, `11+`)
- `GET /api/matches/:id/leaderboard`
- `GET /api/matches/:id/chat`
- `POST /api/matches/:id/chat` `{text}`
- `POST /api/matches/:id/ask` `{question}`
- `POST /api/matches/:id/simulate` — admin only

All protected endpoints require `Authorization: Bearer <token>`.

## Reconnect strategy
Every delivery is committed to SQLite with a unique, increasing `seq` per match. A client stores its latest received sequence and reconnects using `?since=<seq>`. The server queries `seq > since ORDER BY seq`, sends the replay synchronously during the WebSocket upgrade callback, then adds the socket to the live fan-out set. This closes the replay/live gap in the single-process implementation. Clients should de-duplicate by sequence as an additional safeguard.

## Prediction rules
A fan can submit one prediction per user/match/innings/over. The unique database constraint prevents duplicates. Predictions are rejected once the target over has started. At the end of an over, the actual total is bucketed; exact bucket earns 10, adjacent bucket earns 3, otherwise 0.

## Notes / production hardening
This is an executable assessment starter, not a claim of production-scale readiness. For a 100k-fan deployment: move SQLite to PostgreSQL, use Redis Pub/Sub or Streams for multi-instance fan-out, partition/shard match traffic, use a dedicated event log, add connection limits and backpressure, move AI calls to a queue, cache leaderboard reads, and run behind a load balancer with sticky or shared pub/sub delivery. Replace the simple moderation baseline with a provider moderation endpoint and add stronger profanity/abuse coverage. Add CSRF/origin policy, structured logging, metrics, observability, and rate limits by account/IP at the edge.

## Tests
```bash
npm test
```
