// Offline practice: no key or credits.
import { TOPICS } from "./questions.js";
import { ENGLISH } from "./english.js";
import { DSA } from "./dsa.js";

// Subjects with a second row of choices.
const PARTS = { English: ENGLISH, DSA };
const SUBJECTS = [...Object.keys(PARTS), ...Object.keys(TOPICS)];
let part = "Mixed", seen = new Set();

const $ = (id) => document.getElementById(id);
const ROUND = 8;
let topic = "English", level = 1, count = 0, score = 0, streak = 0, tries = 0, question, pending;

const svg = (name, attrs, text) => {
  const el = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  if (text) el.textContent = text;
  return el;
};

function drawPie(top, bottom) {
  const root = svg("svg", { viewBox: "-50 -50 100 100", class: "pie" });
  for (let i = 0; i < bottom; i++) {
    const a = (i / bottom) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / bottom) * 2 * Math.PI - Math.PI / 2;
    const slice = svg("path", { d: `M0 0L${46 * Math.cos(a)} ${46 * Math.sin(a)}A46 46 0 0 1 ${46 * Math.cos(b)} ${46 * Math.sin(b)}Z` });
    slice.style.fill = i < top ? "var(--mint)" : "#ffffff1f";
    root.append(slice);
  }
  return root;
}

function drawCircuit({ type, labels, source }) {
  const root = svg("svg", { viewBox: "0 0 300 130", class: "circuit" });
  const wire = (d) => root.append(svg("path", { d, class: "wire" }));
  const resistor = (x, y, label) => {
    root.append(svg("rect", { x, y: y - 11, width: 54, height: 22, rx: 4, class: "part" }));
    root.append(svg("text", { x: x + 27, y: y - 18 }, label));
  };
  if (type === "parallel") {
    wire("M20 65H70M230 65H280M70 35V95M230 35V95M70 35H230M70 95H230");
    resistor(123, 35, labels[0]); resistor(123, 95, labels[1]);
  } else {
    const xs = type === "series" ? [30, 123, 216] : [123];
    wire("M10 40H290V100H10Z");
    xs.forEach((x, i) => resistor(x, 40, labels[i]));
    if (source) { root.append(svg("circle", { cx: 150, cy: 100, r: 14, class: "part" })); root.append(svg("text", { x: 150, y: 128 }, source)); }
  }
  return root;
}

function drawTree(values) {
  const root = svg("svg", { viewBox: "0 0 300 170", class: "circuit" });
  const lines = svg("g", {}), nodes = svg("g", {}), placed = [];
  root.append(lines, nodes);
  for (const v of values) {
    let x = 150, y = 18, gap = 74, at = placed[0];
    while (at) {
      const left = v < at.v, next = left ? at.l : at.r;
      x = at.x + (left ? -gap : gap); y = at.y + 44; gap /= 2;
      if (!next) { const node = { v, x, y }; at[left ? "l" : "r"] = node; lines.append(svg("path", { d: `M${at.x} ${at.y}L${x} ${y}`, class: "wire" })); placed.push(node); break; }
      at = next;
    }
    if (!placed.length) placed.push({ v, x, y });
    nodes.append(svg("circle", { cx: x, cy: y, r: 13, class: "part" }), svg("text", { x, y: y + 4.5 }, v));
  }
  return root;
}

function status() {
  $("score").textContent = `Score ${score}`;
  $("streak").textContent = streak > 1 ? `${streak} in a row` : `Level ${level}`;
  $("bar").style.width = `${(count / ROUND) * 100}%`;
}

function show() {
  clearTimeout(pending);
  if (count === ROUND) return finish();
  const make = PARTS[topic]?.[part] || TOPICS[topic];
  // Avoid repeating a question within the round.
  let key;
  for (let n = 0; n < 40; n++) {
    question = make(level);
    key = question.text + (question.tree || "");
    if (!seen.has(key)) break;
  }
  seen.add(key);
  tries = 0;
  $("question").textContent = question.text;
  $("figure").replaceChildren(...(question.pie ? [drawPie(...question.pie)] : question.circuit ? [drawCircuit(question.circuit)] : question.tree ? [drawTree(question.tree)] : []));
  $("options").replaceChildren(...question.options.map((label, i) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = () => choose(i, b);
    return b;
  }));
  $("feedback").textContent = `Question ${count + 1} of ${ROUND}`;
  $("next").hidden = true;
  $("help").hidden = false;
  status();
}

let cheer = () => {};
function choose(i, button) {
  const right = i === question.answer;
  tries++;
  button.classList.add(right ? "right" : "wrong");
  button.disabled = true;
  if (!right && tries === 1) return void ($("feedback").textContent = `Not yet. ${question.hint}`);

  [...$("options").children].forEach((b, n) => { b.disabled = true; if (n === question.answer) b.classList.add("right"); });
  count++;
  if (right && tries === 1) { score++; streak++; if (streak % 2 === 0) level = Math.min(3, level + 1); }
  else { streak = 0; if (!right) level = Math.max(1, level - 1); }
  if (right) cheer();
  $("feedback").textContent = `${right ? "Correct." : "Here's how."} ${question.why}`;
  $("help").hidden = true;
  $("next").hidden = false;
  $("next").textContent = count === ROUND ? "See result" : "Next question";
  status();
}

function finish() {
  $("question").textContent = `You got ${score} of ${ROUND} on the first try`;
  $("figure").replaceChildren();
  $("options").replaceChildren();
  $("feedback").textContent = score >= 6 ? "Strong round. Try another topic." : "Play another round. The hints show the method.";
  $("help").hidden = true;
  $("next").hidden = false;
  $("next").textContent = "Play again";
  status();
}

function restart() { seen = new Set(); level = 1; count = score = streak = 0; show(); }

export function startPractice(onCorrect) {
  cheer = onCorrect;
  const row = (id, names, current, choose) => $(id).replaceChildren(...names.map((name) => {
    const b = document.createElement("button");
    b.textContent = name;
    b.setAttribute("aria-pressed", name === current);
    b.onclick = () => choose(name);
    return b;
  }));
  const menus = () => {
    row("topics", SUBJECTS, topic, (name) => { topic = name; part = "Mixed"; menus(); restart(); });
    $("parts").hidden = !PARTS[topic];
    row("parts", Object.keys(PARTS[topic] || {}), part, (name) => { part = name; menus(); restart(); });
  };
  menus();
  $("help").onclick = () => ($("feedback").textContent = question.hint);
  $("next").onclick = () => (count === ROUND && $("next").textContent === "Play again" ? restart() : show());
  restart();
}
