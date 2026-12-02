# WhatsApp Status bonus (+10) — WAHA setup

The daily product is posted to **WhatsApp Status** (Story) via **WAHA** (WhatsApp HTTP
API — free, open-source, runs locally via Docker) using a **secondary number**. This is
the assignment's WhatsApp Status bonus.

## How it fits
`ai/post.js` (the daily cron job) already generates the AI image + caption. It now ALSO
posts that to WhatsApp Status through `ai/waha.js`. When WAHA isn't configured it runs in
**demo mode** (logs the status to `ai/out/whatsapp-status.jsonl`), so the workflow is
complete and switches to real posting the moment a number is linked.

## Setup (one-time)

**1. Start WAHA (Docker):**
```bash
docker compose -f ai/docker-compose.waha.yml up -d
```
WAHA dashboard: <http://localhost:3000/dashboard>

**2. Link a SECONDARY WhatsApp number:**
- On a spare phone, install WhatsApp and register the secondary number.
- Open <http://localhost:3000/dashboard> → Sessions → **Start** → scan the QR with that phone.
- (Do NOT use your primary number.)

**3. Point the workflow at WAHA** (e.g. in `server/.env` or the cron environment):
```bash
export WAHA_URL=http://localhost:3000
export WAHA_SESSION=default
# optional:
export WAHA_API_KEY=change-me
```

**4. Test / run:**
```bash
node ai/post.js          # generates the daily post AND posts it to WhatsApp Status
```

The daily cron (`0 9 * * * node ai/post.js`) then posts to **both Instagram and WhatsApp
Status** automatically — no manual work.

## Notes
- WAHA endpoint used: `POST {WAHA_URL}/api/{session}/status/image` (image status) or
  `/api/{session}/status` (text). Adjust `ai/waha.js` if your WAHA version differs.
- Keep the secondary phone online (WhatsApp Web session) for status posting to work.
- If the API key is set in WAHA, set the same `WAHA_API_KEY` here.
