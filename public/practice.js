// Offline fractions lesson (no key, no credits).
const QUESTIONS = [[3, 6, 3], [6, 9, 3], [12, 20, 4]]; // top, bottom, shared divisor
const $ = (id) => document.getElementById(id);
let index = 0, solved = false;

function pie(svg, top, bottom) {
  svg.replaceChildren();
  for (let i = 0; i < bottom; i++) {
    const a = (i / bottom) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / bottom) * 2 * Math.PI - Math.PI / 2;
    const slice = document.createElementNS("http://www.w3.org/2000/svg", "path");
    slice.setAttribute("d", bottom === 1 ? "M0-46A46 46 0 1 1-.1-46Z"
      : `M0 0L${46 * Math.cos(a)} ${46 * Math.sin(a)}A46 46 0 0 1 ${46 * Math.cos(b)} ${46 * Math.sin(b)}Z`);
    slice.style.fill = i < top ? "var(--mint)" : "#ffffff1f";
    svg.append(slice);
  }
}

export function startPractice(cheer) {
  function show() {
    const [top, bottom] = QUESTIONS[index];
    solved = false;
    pie($("pieA"), top, bottom); pie($("pieB"), 0, 1);
    $("capA").textContent = `${top}/${bottom}`; $("capB").textContent = "?";
    $("feedback").textContent = `Question ${index + 1} of 3. Write ${top}/${bottom} in its lowest terms.`;
    $("guess").value = "";
  }
  $("help").onclick = () => {
    const [top, bottom, by] = QUESTIONS[index];
    $("feedback").textContent = `Divide both the top and bottom of ${top}/${bottom} by ${by}.`;
  };
  $("answer").onsubmit = (event) => {
    event.preventDefault();
    if (solved) return;
    const [top, bottom, by] = QUESTIONS[index];
    const match = $("guess").value.trim().match(/^(\d+)\s*\/\s*(\d+)$/);
    if (!match || match[2] === "0") return void ($("feedback").textContent = "Write a fraction like 2/3.");
    const [a, b] = [Number(match[1]), Number(match[2])];
    if (a * bottom !== b * top) return void ($("feedback").textContent = `Not yet. What do you get when you divide both parts by ${by}?`);
    if (a !== top / by) return void ($("feedback").textContent = `Same value. Now make it as small as possible by using ${by}.`);
    solved = true;
    pie($("pieB"), a, b); $("capB").textContent = `${a}/${b}`;
    cheer();
    const last = index === QUESTIONS.length - 1;
    $("feedback").textContent = last ? "Correct. You finished all three. Next, try comparing fractions." : "Correct. Both circles have the same amount shaded.";
    setTimeout(() => { index = last ? 0 : index + 1; show(); }, last ? 4500 : 2200);
  };
  show();
}
