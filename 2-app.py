import os, base64, subprocess, requests
from fastapi import FastAPI, Request, Response

app = FastAPI()
KEY = os.environ.get("GEMINI_KEY", "")
TOKEN = os.environ.get("SVC_TOKEN", "")
MODEL = "gemini-2.5-flash-preview-tts"
VOICES = {"charon","achernar","aoede","autonoe","callirrhoe","despina","erinome","gacrux","kore","puck","zephyr","fenrir","leda","orus","enceladus","iapetus","umbriel","algieba","algenib","laomedeia","pulcherrima","rasalgethi","sadachbia","sadaltager","schedar","sulafat","vindemiatrix","zubenelgenubi","achird","alnilam"}
DEFAULT_STYLE = "اقرأ بصوت حكواتي صعيدي دافئ وبطيء، بنبرة رجولية عميقة، مع وقفات طبيعية وتنفس إنساني: "

@app.get("/")
def root():
    return {"ok": True}

@app.post("/tts")
async def tts(req: Request):
    if not TOKEN or req.headers.get("authorization") != "Bearer " + TOKEN:
        return Response("unauthorized", status_code=401)
    body = await req.json()
    text = (body.get("text") or "").strip()[:900]
    voice = (body.get("voice") or "algenib").lower()
    if voice not in VOICES:
        voice = "charon"
    style = body.get("style") or DEFAULT_STYLE
    if not text:
        return Response("empty", status_code=400)
    payload = {
        "contents": [{"parts": [{"text": style + text}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice.capitalize()}}},
        },
    }
    r = requests.post(
        "https://generativelanguage.googleapis.com/v1beta/models/%s:generateContent" % MODEL,
        headers={"x-goog-api-key": KEY, "Content-Type": "application/json"},
        json=payload, timeout=90)
    if r.status_code != 200:
        return Response("gemini %d" % r.status_code, status_code=502)
    try:
        pcm = base64.b64decode(r.json()["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
    except Exception:
        return Response("no audio", status_code=502)
    p = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "pipe:0",
         "-c:a", "libopus", "-b:a", "32k", "-application", "voip", "-f", "ogg", "pipe:1"],
        input=pcm, capture_output=True, timeout=60)
    if p.returncode != 0 or not p.stdout:
        return Response("encode failed", status_code=500)
    return Response(p.stdout, media_type="audio/ogg")
