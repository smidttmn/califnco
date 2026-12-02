# WhatsApp Status bonus (+10) — via wa-bridge

The daily product is posted to **WhatsApp Status** (Story) through **wa-bridge** — the same
WhatsApp gateway the tezmed/markerapp projects use, at `http://10.1.72.123:9991`. This is the
assignment's WhatsApp Status bonus.

## How it fits
`ai/post.js` (the daily cron job) generates the AI image + caption, then posts it to WhatsApp
Status through `ai/waha.js`, which calls the wa-bridge gateway endpoint **`POST /status`**:

- **image status** → `{ imageBase64, caption, mimetype }` → wa-bridge posts to `status@broadcast`
  via whatsapp-web.js `MessageMedia`.
- **text status** → `{ text }`.

Auth: header **`x-gw-token`** = `WA_GW_TOKEN` (the gateway token from
`/home/smidt/assistant/wa-bridge/.env` on the wa-bridge host).

When wa-bridge isn't reachable / `WA_GW_TOKEN` isn't set, it runs in **demo mode** (logs the
status to `ai/out/whatsapp-status.jsonl`), so the workflow is complete and switches to real
posting the moment the gateway is configured.

## The wa-bridge `/status` endpoint
Added to the wa-bridge gateway (`bot.js`) — see `tools/wa_bridge_add_status.py`. It validates
the WhatsApp client is connected, then sends to `status@broadcast`. It lives alongside the
existing `/send`, `/chats`, `/health`, `/logout` gateway routes.

## Setup
```bash
# on the post runner (where ai/post.js runs):
export WA_BRIDGE_URL=http://10.1.72.123:9991     # default
export WA_GW_TOKEN=<token from wa-bridge/.env>   # required
node ai/post.js          # generates the daily post AND posts it to WhatsApp Status
```

The daily cron (`0 9 * * * node ai/post.js`) then posts to **both Instagram and WhatsApp
Status** automatically — no manual work.

## Notes
- wa-bridge runs under systemd (`wa-bridge.service`, `Restart=always`) with whatsapp-web.js
  `LocalAuth` (session survives restarts). If it's killed with SIGKILL the WhatsApp session can
  hang on restore and need a fresh QR (`WA_QR_TG=1` + restart auto-sends the QR to Telegram).
- Keep the linked phone online (WhatsApp Web session) for status posting to work.
