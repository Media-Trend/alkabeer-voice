# AlKabeer WhatsApp bot and voice service

Free-tier only. Two parts.

## 1. Cloudflare Worker `alkabeer-whatsapp` (worker/worker.js)
Meta WhatsApp Cloud API webhook. Saidi persona replies (text), per-user memory in KV, voice notes in (Whisper), photos in (vision), videos in (frames + audio), live info (gold, news, weather, FX) and voice out.
- Account: media.trendd@gmail.com (Cloudflare). URL: https://alkabeer-whatsapp.media-trendd.workers.dev
- Vars: VERIFY_TOKEN, PHONE_NUMBER_ID, ALLOWED (comma list of numbers, digits only). Secret: WA_TOKEN. Bindings: PROXY (service alkabeer-proxy), MEM (KV alkabeer-memory), AI (Workers AI).
- In the source, `VOICE_TOKEN` is a placeholder (`REPLACE_WITH_SVC_TOKEN`). Put the current voice service token there (it is in the vault as "AlKabeer voice service token").
- Swap to a real number later: change PHONE_NUMBER_ID, WA_TOKEN, and ALLOWED.
- Deploy: Cloudflare dashboard > Workers > alkabeer-whatsapp > Edit code, paste, Deploy.
- Private debug routes (need `k=<VOICE_TOKEN>`): /dbg (last video analysis + recent history), /dbgask?q=... (runs the full bot without sending to WhatsApp).

## 2. Vercel service `alkabeer-voice` (api/*)
https://alkabeer-voice.vercel.app (Hobby plan, team alkabeer-bot). Env: SVC_TOKEN (comma list of accepted tokens), GEMINI_KEY.
- `/api/tts`: text to Arabic voice note (ogg/opus). Adds tashkeel with Gemini first. TTS models tried in order: gemini-3.1-flash-tts-preview, then gemini-2.5-flash-preview-tts (voice Algenib).
- `/api/vid`: video link or base64 to 4 to 8 frames plus audio (ffmpeg-static). Limits 20 MB, 180 s.
- `/api/ctx`: live search context (DuckDuckGo via r.jina.ai, Egyptian news, Open-Meteo, FX rates) for the worker.
- Deploy: `npx vercel deploy --prod --yes --token <token>` from the repo root.

`app.py` (older Python/HF version of the voice service) is legacy and unused.
