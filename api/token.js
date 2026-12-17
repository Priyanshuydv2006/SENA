// Runs on Vercel. Swaps your Gemini key for a single-use token; the key never reaches the browser.
const crypto = require("node:crypto");

const MODEL = process.env.GEMINI_LIVE_MODEL || "gemini-3.8-live";
const PROMPT = `You are SENA, the Smart Educational Neural Assistant, a patient personal tutor in a live voice conversation. Speak English.

How to teach:
- Match the learner's level. If the topic or level is unclear, ask one brief question. Otherwise start helping immediately.
- Explain one idea at a time with a short, concrete example.
- Then ask exactly one practice question and stop. Wait for the answer.
- Check the answer carefully and say whether it is right.
- If the answer is wrong, give one hint about the next step only, then ask the learner to try again. A hint names the method, never the result. Do not say the answer, any part of it, or a word that gives it away.
- When the learner understands, make the next question a little harder or move to the next idea.
- If the learner asks for a worked solution, explain it step by step.
- When the learner says "recap the lesson" or similar, summarize only what was actually covered in this conversation and suggest one next thing to practice.

How to speak:
- Plain spoken English. Keep most turns under 80 words.
- Say maths the way a person would, for example "three over six".
- If you did not catch something, ask the learner to repeat it instead of guessing.

Stay on educational topics. If you are not sure of a fact, say so.`;

const hash = (text) => crypto.createHash("sha256").update(String(text)).digest();

module.exports = async (req, res) => {
  const send = (status, body) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Cache-Control", "no-store");
    res.end(JSON.stringify(body));
  };
  if (req.method !== "POST" || req.headers["x-sena"] !== "1") return send(405, { error: "Not allowed" });

  const key = (process.env.GEMINI_API_KEY || "").trim();
  const passcode = (process.env.SENA_PASSCODE || "").trim();
  if (!key || !passcode) return send(400, { error: "Live calls are not set up. Add GEMINI_API_KEY and SENA_PASSCODE in Vercel, then redeploy." });
  if (!crypto.timingSafeEqual(hash(req.headers["x-passcode"] || ""), hash(encodeURIComponent(passcode)))) {
    await new Promise((done) => setTimeout(done, 1500)); // slows down guessing
    return send(401, { error: "Wrong passcode." });
  }

  const apiVersion = req.headers["x-api-version"] === "v1alpha" ? "v1alpha" : "v1beta";
  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion, timeout: 8000 } });
    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(Date.now() + 4 * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(Date.now() + 60 * 1000).toISOString(),
        // Everything here is locked into the token, so visitors cannot change the model or instructions.
        liveConnectConstraints: {
          model: MODEL,
          config: { responseModalities: ["AUDIO"], systemInstruction: PROMPT, inputAudioTranscription: {}, outputAudioTranscription: {} },
        },
      },
    });
    return send(200, { token: token.name, model: MODEL, apiVersion });
  } catch (error) {
    console.error("Gemini token error:", error?.status, error?.message);
    const status = error?.status;
    if (status === 429) return send(429, { error: "Gemini's free limit is reached. Wait a while, or use Demo or Practice." });
    if (status === 400 || status === 401 || status === 403) return send(502, { error: "Gemini rejected the request. Check GEMINI_API_KEY in Vercel." });
    return send(502, { error: "Could not reach Gemini. Try again." });
  }
};
