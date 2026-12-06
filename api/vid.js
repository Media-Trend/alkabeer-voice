const { spawn } = require("child_process");
const fs = require("fs");
const ffmpegPath = require("ffmpeg-static");

const MAX_BYTES = 20 * 1024 * 1024, MAX_SEC = 180;

function run(args, wantOut) {
  return new Promise((resolve, reject) => {
    const p = spawn(ffmpegPath, args);
    const out = [], err = [];
    p.stdout.on("data", d => out.push(d));
    p.stderr.on("data", d => err.push(d));
    p.on("error", reject);
    p.on("close", code => resolve({ code, out: Buffer.concat(out), err: Buffer.concat(err).toString() }));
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
  const f = "/tmp/in-" + Date.now() + ".bin";
  try {
    let buf;
    if (body.b64) buf = Buffer.from(body.b64, "base64");
    else {
      const u = new URL(String(body.url || ""));
      if (u.protocol !== "https:" || !/(\.|^)(fbsbx\.com|fbcdn\.net|facebook\.com)$/.test(u.hostname)) { res.status(400).send("bad host"); return; }
      const r = await fetch(u.href, { headers: { Authorization: "Bearer " + String(body.wa || "") } });
      if (!r.ok) { res.status(502).send("fetch " + r.status); return; }
      const ab = await r.arrayBuffer();
      if (ab.byteLength > MAX_BYTES) { res.status(413).send("too-big"); return; }
      buf = Buffer.from(ab);
    }
    if (buf.length > MAX_BYTES) { res.status(413).send("too-big"); return; }
    fs.writeFileSync(f, buf);
    const info = await run(["-hide_banner", "-i", f]);
    const dm = /Duration: (\d+):(\d+):(\d+\.?\d*)/.exec(info.err);
    const dur = dm ? (+dm[1]) * 3600 + (+dm[2]) * 60 + parseFloat(dm[3]) : 0;
    if (!dur) { res.status(422).send("no-duration"); return; }
    if (dur > MAX_SEC) { res.status(413).send("too-long " + Math.round(dur)); return; }
    const hasAudio = /Stream #.*Audio/.test(info.err);
    const n = Math.max(6, Math.min(10, Math.ceil(dur / 3.5)));
    const frames = [];
    for (let k = 0; k < n; k++) {
      const t = (dur * (k + 0.5) / n).toFixed(2);
      const r = await run(["-loglevel", "error", "-ss", t, "-i", f, "-frames:v", "1", "-vf", "scale='min(720,iw)':-2", "-q:v", "4", "-f", "image2pipe", "-vcodec", "mjpeg", "pipe:1"]);
      if (r.code === 0 && r.out.length > 500) frames.push({ t: +t, b64: r.out.toString("base64") });
    }
    let audio = null;
    if (hasAudio) {
      const r = await run(["-loglevel", "error", "-i", f, "-vn", "-t", "120", "-ac", "1", "-ar", "16000", "-c:a", "libopus", "-b:a", "24k", "-f", "ogg", "pipe:1"]);
      if (r.code === 0 && r.out.length > 1000) audio = r.out.toString("base64");
    }
    res.setHeader("Content-Type", "application/json");
    res.status(200).send(JSON.stringify({ duration: dur, hasAudio, frames, audio }));
  } catch (e) {
    res.status(500).send("err " + String(e).slice(0, 200));
  } finally { try { fs.unlinkSync(f); } catch (e) {} }
};

