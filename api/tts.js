const { spawn } = require("child_process");
const ffmpegPath = require("ffmpeg-static");

const STYLE = "انطق الكلام بالتشكيل المكتوب بالظبط، واقرأ بصوت حكواتي دافي ومشوّق، بإيقاع هادئ ونبرة صعيدية أصيلة، ووقفات حلوة بين الجمل: ";


const TASH_P = "شكّل النص العربي التالي بالتشكيل الكامل (كل الحروف بحركاتها وتشديدها وسكونها) بنطق اللهجة المصرية العامية كما تُنطق فعلاً، والأسماء بتشكيلها الصحيح (مثل: حسان = حَسَّان، إحسان = إِحْسَان)، ونهايات الكلمات بنطق الوقف المعتاد في العامية، دون تغيير الكلمات أو إضافة أو حذف، واترك الكلمات والحروف الإنجليزية كما هي. أرجع النص المشكّل فقط بلا شرح:\n";
async function tashkeel(text) {
  if (!/[\u0621-\u064a]/.test(text)) return text;
  if ((text.match(/[\u064b-\u0652]/g) || []).length > text.length / 4) return text;
  for (const m of ["gemini-3.1-flash-lite", "gemini-flash-lite-latest"]) {
    try {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + m + ":generateContent", { method: "POST", headers: { "x-goog-api-key": process.env.GEMINI_KEY, "Content-Type": "application/json" }, body: JSON.stringify({ contents: [{ parts: [{ text: TASH_P + text }] }] }) });
      if (!r.ok) continue;
      const j = await r.json();
      const t = j && j.candidates && j.candidates[0] && j.candidates[0].content.parts[0].text;
      const strip = x => x.replace(/[\u064b-\u0652\u0640]/g, "").replace(/[^\u0621-\u064aA-Za-z0-9]/g, "");
      if (t && strip(t).length > strip(text).length * 0.8 && strip(t).length < strip(text).length * 1.2) return t.trim();
    } catch (e) {}
  }
  return text;
}

function toOgg(pcm) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, ["-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "pipe:0",
      "-c:a", "libopus", "-b:a", "32k", "-ar", "48000", "-ac", "1", "-f", "ogg", "pipe:1"]);
    const out = []; const err = [];
    p.stdout.on("data", d => out.push(d));
    p.stderr.on("data", d => err.push(d));
    p.on("error", reject);
    p.on("close", code => code === 0 ? resolve(Buffer.concat(out)) : reject(new Error("ffmpeg " + code + " " + Buffer.concat(err).toString().slice(0, 200))));
    p.stdin.on("error", () => {});
    p.stdin.end(pcm);
  });
}

module.exports = async (req, res) => {
  if (req.method !== "POST") { res.status(405).send("method not allowed"); return; }
  const auth = req.headers["authorization"] || "";
  const okTokens = (process.env.SVC_TOKEN || "").split(",").filter(Boolean).map(t => "Bearer " + t);
  if (!okTokens.includes(auth)) { res.status(401).send("unauthorized"); return; }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const text = String(body.text || "").slice(0, 1500).trim();
  const voice = String(body.voice || "Algenib").replace(/[^A-Za-z]/g, "") || "Algenib";
  const style = body.style === false ? "" : STYLE;
  if (!text) { res.status(400).send("no text"); return; }
  try {
    const payload = JSON.stringify({
      contents: [{ parts: [{ text: style + (await tashkeel(text)) }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
    });
    let r = null, lastStatus = 0;
    for (const model of ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"]) {
      const ctl = new AbortController(); const tm = setTimeout(() => ctl.abort(), model.startsWith("gemini-3") ? 25000 : 20000);
      try {
        const rr = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent", { method: "POST", headers: { "x-goog-api-key": process.env.GEMINI_KEY, "Content-Type": "application/json" }, body: payload, signal: ctl.signal });
        clearTimeout(tm); lastStatus = rr.status;
        if (rr.ok) { r = rr; break; }
      } catch (e) { clearTimeout(tm); lastStatus = -1; }
    }
    if (!r) { res.status(502).send("gemini " + lastStatus); return; }
    const j = await r.json();
    const part = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0];
    if (!part || !part.inlineData) { res.status(502).send("no audio"); return; }
    const ogg = await toOgg(Buffer.from(part.inlineData.data, "base64"));
    res.setHeader("Content-Type", "audio/ogg");
    res.status(200).send(ogg);
  } catch (e) {
    res.status(500).send("err " + String(e).slice(0, 200));
  }
};
