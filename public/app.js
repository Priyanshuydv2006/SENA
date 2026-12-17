import { createOrb } from "./orb.js";
import { startPractice } from "./practice.js";

const $ = (id) => document.getElementById(id);
const LIMIT = 180;
let mode = "demo", state = "idle", session = null, run = 0, ticker = null, timers = [], cheerUntil = 0, ready = false;

const COPY = {
  idle: ["Ask me anything you're learning", ""],
  connecting: ["Waking SENA up", "Allow the microphone if your browser asks."],
  listening: ["I'm listening", "Speak normally. Headphones help."],
  speaking: ["SENA is speaking", "You can interrupt at any time."],
};
function setState(next, headline, hint) {
  state = next;
  document.body.dataset.state = next;
  const [h, p] = COPY[next] || ["", ""];
  $("headline").textContent = headline || h;
  $("hint").textContent = hint ?? (next === "idle" ? idleHint() : p);
}
const idleHint = () => mode === "demo" ? "Demo plays a sample lesson. It uses no microphone and no credits."
  : mode === "practice" ? "Practice works without a key or credits."
  : ready ? "Live calls last up to 3 minutes and use your Gemini quota."
  : "Live calls need a key and passcode added in Vercel.";

function bubble(who, text) {
  const item = document.createElement("li");
  item.className = who;
  item.textContent = text;
  $("log").append(item);
  $("log").scrollTop = $("log").scrollHeight;
  return item;
}

function level() {
  if (performance.now() < cheerUntil) return 0.8;
  if (mode === "live" && session) return 3 * (state === "speaking" ? session.getOutputVolume() : session.getInputVolume());
  if (mode === "demo" && (state === "speaking" || state === "listening")) {
    const t = performance.now() / 1000;
    return Math.max(0, 0.42 + 0.3 * Math.sin(t * 9) * Math.sin(t * 2.3) + 0.15 * Math.sin(t * 17));
  }
  return 0;
}

function controls(active) {
  $("start").textContent = active ? "End" : mode === "demo" ? "Play demo" : "Start talking";
  $("pass").hidden = active || mode !== "live";
  $("mute").hidden = $("recap").hidden = $("typed").hidden = !(active && mode === "live" && session);
}

function clock() {
  const began = Date.now();
  const draw = () => {
    const left = Math.max(0, LIMIT - Math.floor((Date.now() - began) / 1000));
    $("clock").textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} left`;
    $("arc").style.strokeDashoffset = (left / LIMIT) * 100;
  };
  clearInterval(ticker); draw(); ticker = setInterval(draw, 500);
}

function stop(headline, hint, failed = false) {
  run++;
  const old = session; session = null;
  old?.endSession().catch(() => {});
  timers.forEach(clearTimeout); timers = [];
  clearInterval(ticker);
  $("clock").textContent = ""; $("arc").style.strokeDashoffset = 100;
  $("mute").setAttribute("aria-pressed", "false"); $("mute").textContent = "Mute";
  setState(failed ? "error" : "idle", headline, hint);
  controls(false);
}

const DEMO = [
  ["sena", "Hi, I'm SENA, your personal tutor. What would you like to learn today?", 3200],
  ["you", "Explain equivalent fractions and ask me one question.", 2800],
  ["sena", "Equivalent fractions name the same amount. Two quarters of a pizza is the same as one half. What does three over six simplify to?", 5200],
  ["you", "Is it two over three?", 2000],
  ["sena", "Not quite. Here's a hint: what number divides both three and six? Try again.", 4200],
  ["you", "Oh, one half!", 1800],
  ["sena", "Yes, that's right. Want a harder one?", 2600],
];
function startDemo() {
  $("log").replaceChildren();
  controls(true); clock();
  let at = 0;
  for (const [who, text, ms] of DEMO) {
    timers.push(setTimeout(() => {
      setState(who === "sena" ? "speaking" : "listening", undefined, "This is a sample lesson.");
      bubble(who, text);
    }, at));
    at += ms;
  }
  timers.push(setTimeout(() => stop("That was the demo", "Choose Live call to talk to SENA yourself."), at));
}

// Gets a fresh single-use token and connects. Tries Google's other API version if the first fails.
async function connect(passcode, mine, stream) {
  let failure;
  for (const version of ["v1beta", "v1alpha"]) {
    const reply = await fetch("/api/token", { method: "POST", headers: { "x-sena": "1", "x-passcode": encodeURIComponent(passcode), "x-api-version": version } });
    const data = await reply.json();
    if (!reply.ok) { failure = new Error(data.error); if (reply.status !== 502) break; continue; }
    if (mine !== run) return null;
    const { startGemini } = await import("./gemini.js");
    const turns = new Map();
    try {
      return await startGemini({
        ...data,
        stream: stream.clone(),
        onModeChange: (m) => { if (mine === run) setState(m); },
        onTranscript: (who, text, id) => {
          if (mine !== run) return;
          if (!turns.has(id)) turns.set(id, bubble(who, text));
          else { turns.get(id).textContent = text; $("log").scrollTop = $("log").scrollHeight; }
        },
        onDisconnect: ({ reason }) => {
          if (mine !== run) return;
          session = null;
          if (reason === "error") stop("The call dropped", "Check your internet connection and Gemini limits.", true);
          else stop("Lesson finished", "Start again whenever you like.");
        },
      });
    } catch (error) { failure = error; }
  }
  throw failure;
}

async function startLive() {
  const passcode = $("pass").value.trim();
  if (!passcode) { setState("idle", "Enter your passcode", "It is the SENA_PASSCODE you set in Vercel."); return void $("pass").focus(); }
  const mine = ++run;
  $("log").replaceChildren();
  setState("connecting"); controls(true);
  let stream;
  try {
    if (!navigator.mediaDevices) throw new Error("Open the site over https so the browser can use your microphone.");
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).catch(() => {
      throw new Error("Microphone blocked or missing. Allow it in your browser settings.");
    });
    if (mine !== run) return;
    const next = await connect(passcode, mine, stream);
    if (!next) return;
    if (mine !== run) return void next.endSession();
    session = next;
    if (state === "connecting") setState("listening");
    controls(true); clock();
    timers.push(setTimeout(() => stop("Lesson finished", "Calls last 3 minutes. Start again whenever you like."), LIMIT * 1000));
  } catch (error) {
    if (mine !== run) return;
    stop("Couldn't start the call", error?.message || "Check your key and connection.", true);
  } finally {
    stream?.getTracks().forEach((track) => track.stop()); // the call uses its own copy
  }
}

function chooseMode(next) {
  stop();
  mode = next;
  document.querySelectorAll("[data-mode]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.mode === next));
  $("practice").hidden = next !== "practice";
  $("talk").hidden = next === "practice";
  $("start").hidden = next === "practice";
  $("log").replaceChildren();
  setState("idle", next === "practice" ? "Practise at your own pace" : undefined);
  controls(false);
}

document.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => chooseMode(b.dataset.mode)));
$("start").onclick = () => {
  if ($("start").textContent === "End") stop("Lesson ended", "Start again whenever you like.");
  else mode === "demo" ? startDemo() : startLive();
};
$("mute").onclick = () => {
  const muted = $("mute").getAttribute("aria-pressed") !== "true";
  session?.setMicMuted(muted);
  $("mute").setAttribute("aria-pressed", muted);
  $("mute").textContent = muted ? "Unmute" : "Mute";
};
const say = (text) => { if (session) { session.sendUserMessage(text); bubble("you", text); } };
$("recap").onclick = () => say("Recap the lesson.");
$("typed").onsubmit = (event) => {
  event.preventDefault();
  const text = $("text").value.trim();
  if (text) say(text);
  $("text").value = "";
};

createOrb($("orb"), () => state, level);
startPractice(() => (cheerUntil = performance.now() + 900));
ready = await fetch("/api/health").then((r) => r.json()).then((d) => d.ready).catch(() => false);
chooseMode(ready ? "live" : "demo");
