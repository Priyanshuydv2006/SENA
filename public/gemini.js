// One live voice call with Gemini: microphone in, speech and transcripts out.
import { GoogleGenAI } from "./sdk.js";

const toBase64 = (bytes) => { let s = ""; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return btoa(s); };
const loudness = (samples, scale) => { let sum = 0; for (const v of samples) sum += (v / scale) ** 2; return Math.sqrt(sum / (samples.length || 1)); };

export async function startGemini({ token, model, apiVersion, stream, onModeChange, onTranscript, onDisconnect }) {
  const input = new AudioContext(), output = new AudioContext();
  const meter = output.createAnalyser(), wave = new Float32Array(1024);
  meter.fftSize = 1024;
  meter.connect(output.destination);

  let live, muted = false, closed = false, ready = false, inputLevel = 0, playAt = 0, turn = 0;
  const playing = new Set(), text = { you: "", sena: "" };

  function close() {
    if (closed) return;
    closed = true;
    stream.getTracks().forEach((track) => track.stop());
    input.close().catch(() => {});
    output.close().catch(() => {});
    try { live?.close(); } catch {}
  }
  const silence = () => { for (const source of playing) { source.onended = null; source.stop(); } playing.clear(); playAt = 0; };

  function play(base64) {
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    const pcm = new Int16Array(bytes.buffer, 0, bytes.length >> 1);
    const buffer = output.createBuffer(1, pcm.length, 24000);
    buffer.getChannelData(0).set(Float32Array.from(pcm, (v) => v / 0x8000));
    const source = output.createBufferSource();
    source.buffer = buffer;
    source.connect(meter);
    playAt = Math.max(playAt, output.currentTime + 0.05);
    source.start(playAt);
    playAt += buffer.duration;
    if (!playing.size) onModeChange("speaking");
    playing.add(source);
    source.onended = () => { playing.delete(source); if (!playing.size && !closed) onModeChange("listening"); };
  }

  function transcript(who, chunk) {
    if (!text[who]) turn++;
    text[who] += chunk;
    onTranscript(who, text[who], (text[who + "Id"] ||= turn));
  }
  const endTurn = (who) => { text[who] = ""; delete text[who + "Id"]; };

  function handle(content) {
    if (content.interrupted) { silence(); endTurn("sena"); onModeChange("listening"); }
    if (content.inputTranscription?.text) transcript("you", content.inputTranscription.text);
    if (content.outputTranscription?.text) transcript("sena", content.outputTranscription.text);
    for (const part of content.modelTurn?.parts || []) if (part.inlineData?.data) play(part.inlineData.data);
    if (content.turnComplete) { endTurn("you"); endTurn("sena"); }
  }

  try {
    await input.audioWorklet.addModule("mic.js");
    await Promise.all([input.resume(), output.resume()]);
    const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion } });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("Gemini did not answer. Try again.")), 12000);
      const failed = (event) => {
        clearTimeout(timer);
        if (!ready) return reject(new Error(event?.reason || "Gemini closed the connection."));
        if (closed) return;
        close();
        onDisconnect({ reason: event?.code === 1000 ? "agent" : "error" });
      };
      ai.live.connect({
        model,
        config: { responseModalities: ["AUDIO"] },
        callbacks: {
          onmessage: (message) => {
            if (closed) return;
            if (message.setupComplete) { ready = true; clearTimeout(timer); resolve(); }
            if (message.serverContent) handle(message.serverContent);
          },
          onerror: (event) => console.error("SENA:", event?.message || event),
          onclose: failed,
        },
      }).then((session) => { live = session; if (closed) session.close(); }, (error) => { clearTimeout(timer); reject(error); });
    });
    // setupComplete can arrive just before connect() hands back the session.
    for (let n = 0; !live && n < 100; n++) await new Promise((done) => setTimeout(done, 20));
    if (!live) throw new Error("Gemini did not answer. Try again.");

    const mic = new AudioWorkletNode(input, "sena-mic");
    mic.port.onmessage = ({ data }) => {
      inputLevel = muted ? 0 : loudness(data, 0x8000);
      if (!muted && !closed) live.sendRealtimeInput({ audio: { data: toBase64(new Uint8Array(data.buffer)), mimeType: "audio/pcm;rate=16000" } });
    };
    input.createMediaStreamSource(stream).connect(mic);
    mic.connect(input.destination); // keeps the worklet running; it outputs silence
    live.sendRealtimeInput({ text: "Greet me briefly and ask what I want to learn." });
  } catch (error) {
    close();
    throw error;
  }

  return {
    getInputVolume: () => inputLevel,
    getOutputVolume: () => { if (closed) return 0; meter.getFloatTimeDomainData(wave); return loudness(wave, 1); },
    setMicMuted: (value) => { muted = value; if (value && !closed) live.sendRealtimeInput({ audioStreamEnd: true }); },
    sendUserMessage: (message) => { if (!closed) live.sendRealtimeInput({ text: message }); },
    endSession: async () => close(),
  };
}
