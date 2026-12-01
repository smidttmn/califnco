# Califnco — AI Automation (Daily Instagram Post)

Automatically posts **1 product per day** to Instagram with an **AI-generated image**
and **AI-generated caption + hashtags**. No manual work.

## Pipeline
`pick product (rotates daily) → AI image (Pollinations) → AI caption (Pollinations) → publish (Meta Graph API / demo)`

## Free tools (₹0, no API keys required)
| Step | Tool | Notes |
|------|------|-------|
| AI image | **Pollinations.ai** | free, no key (`image.pollinations.ai`) |
| AI caption | **Pollinations.ai** | free, no key (`text.pollinations.ai`) |
| Hosting | Cloudinary / ImgBB (optional) | for a public image URL |
| Publish | **Meta Graph API** | needs `META_ACCESS_TOKEN` + `IG_USER_ID` |

Alternative AI providers (optional env): `GROQ_API_KEY` / `GEMINI_API_KEY` (caption),
`HUGGINGFACE_TOKEN` (image) — swap in `post.js` if preferred.

## Run
```bash
node ai/post.js                 # generate + (demo)-publish one post now
DEMO=1 node ai/post.js          # force demo mode
```

## Schedule (daily, no manual input)
```bash
crontab -e
# every day at 09:00
0 9 * * * cd /path/to/califnco && node ai/post.js >> ai/out/cron.log 2>&1
```

## Real Instagram publishing
Set env before running (or in `.env`):
```
META_ACCESS_TOKEN=<long-lived token with instagram_content_publish>
IG_USER_ID=<your IG business/user id>
PUBLIC_IMAGE_URL=<publicly reachable URL of the generated image>
```
Without these, the workflow runs in **DEMO mode**: it generates a real AI image +
caption and saves the ready-to-publish post to `ai/out/post_*.json` (state this as
the free alternative when no Meta token is available).

## Output
- `ai/out/post_*.jpg` — AI-generated product images
- `ai/out/post_*.json` — saved posts (demo mode)
- `ai/out/post-log.jsonl` — run log (product picked, image, caption, publish result)
