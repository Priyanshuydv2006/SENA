// Runs on Vercel. The API key stays in Vercel's environment variables.
const crypto = require("node:crypto");
const DEFAULT_AGENT = "agent_8301m9zb0xz3fnqbkamnqy3t0h67";

const hash = (text) => crypto.createHash("sha256").update(String(text)).digest();

module.exports = async (req, res) => {
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
  };
  if (req.method !== "POST" || req.headers["x-sena"] !== "1") return send(405, { error: "Not allowed" });

  const key = (process.env.ELEVENLABS_API_KEY || "").trim();
  const passcode = (process.env.SENA_PASSCODE || "").trim();
  if (!key || !passcode) return send(400, { error: "Live calls are not set up. Add ELEVENLABS_API_KEY and SENA_PASSCODE in Vercel, then redeploy." });
  if (!crypto.timingSafeEqual(hash(req.headers["x-passcode"] || ""), hash(encodeURIComponent(passcode)))) {
    await new Promise((done) => setTimeout(done, 1500)); // slows down guessing
    return send(401, { error: "Wrong passcode." });
  }

  const agent = process.env.SENA_AGENT_ID || DEFAULT_AGENT;
  try {
    const reply = await fetch(`https://api.elevenlabs.io/v1/convai/conversation/token?agent_id=${encodeURIComponent(agent)}`, {
      headers: { "xi-api-key": key }, signal: AbortSignal.timeout(8000),
    });
    const text = await reply.text();
    if (reply.ok) return send(200, { token: JSON.parse(text).token });
    if (/quota|credit/i.test(text)) return send(429, { error: "ElevenLabs credits are used up. Use Demo or Practice until they reset." });
    if (reply.status === 401 || reply.status === 403) return send(502, { error: "ElevenLabs rejected the key. It needs ElevenAgents Write access." });
    if (reply.status === 404) return send(502, { error: "Agent not found. Use a key from the account that owns it." });
    return send(502, { error: "ElevenLabs could not start a session. Try again shortly." });
  } catch {
    return send(502, { error: "Could not reach ElevenLabs. Try again." });
  }
};
