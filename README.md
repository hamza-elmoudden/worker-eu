# worker-eu

One of two upload workers in the PilotIQ NestJS example. Handles file
uploads and reports its live load to the broker every 5 seconds.

- **Port:** 3001
- **Broker:** `http://localhost:4000` (configurable via `BROKER_URL`)
- **Reports as:** `upload-eu`

---

## Run

```bash
npm install
npm run start:dev
```

```
[upload-eu] running on http://localhost:3001
```

Make sure the broker (`../broker`) is already running — this worker
starts sending stats to it immediately on boot.

---

## What this worker does

```
┌─────────────┐   POST /files/upload    ┌──────────────┐
│   Client     │ ───────────────────────▶│  worker-eu   │
└─────────────┘                          └──────────────┘
                                                 │
                                                 │ every 5s
                                                 ▼
                                          POST {BROKER_URL}/report-stats/upload-eu
                                          { activeRequests, avgResponseMs, errorRate }
```

1. `upload.controller.ts` — the real endpoint. Accepts `POST /files/upload`
   and simulates processing (50–250ms). Also exposes `GET /` for PilotIQ's
   liveness ping.
2. `request-tracking.interceptor.ts` — wraps every request to track how
   many are active and how long each one takes.
3. `stats-reporter.service.ts` — every 5 seconds, computes current
   `activeRequests` / `avgResponseMs` / `errorRate` and reports them to
   the broker's `/report-stats/:name` route.

**Note:** `/report-stats/:name` is not a PilotIQ built-in — it's a route
the broker's own author wrote (see `broker/src/report-stats.controller.ts`).
PilotIQ only exposes `pilot.serverStatus(name, stats)` as a plain function;
this worker (or any client) can reach it however the broker's routes allow.

---

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `BROKER_URL` | `http://localhost:4000` | Where to POST stats every 5s |

```bash
BROKER_URL=http://broker.internal:4000 npm run start:dev
```

---

## Try it directly

```bash
curl -F "file=@photo.jpg" http://localhost:3001/files/upload
```

```json
{ "ok": true, "filename": "photo.jpg", "size": 82311, "worker": "upload-eu" }
```

---

## Files

| File | Purpose |
|---|---|
| `src/main.ts` | Boots the app, starts the stats reporter |
| `src/upload.controller.ts` | The actual upload endpoint + liveness route |
| `src/stats-reporter.service.ts` | Tracks metrics, reports to broker every 5s |
| `src/request-tracking.interceptor.ts` | Auto-tracks active requests & latency |
| `src/app.module.ts` | Wires everything together |
