// Random practice questions. Levels 1 (easy) to 3 (hard).
const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = (list) => list[int(0, list.length - 1)];
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (a, b) => { const g = gcd(a, b); return b === g ? `${a / g}` : `${a / g}/${b / g}`; };
const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = int(0, i); [list[i], list[j]] = [list[j], list[i]]; } return list; };

// Four different options: the right one plus likely mistakes, topped up with near misses.
function build(q, right, wrong, near) {
  const set = new Set([right]);
  for (const w of shuffle(wrong)) if (set.size < 4) set.add(w);
  for (let n = 1; set.size < 4; n++) set.add(near(n));
  const options = shuffle([...set]);
  return { ...q, options, answer: options.indexOf(right) };
}
const numbers = (q, value, mistakes, unit = "") =>
  build(q, `${value}${unit}`, mistakes.filter((v) => v > 0).map((v) => `${v}${unit}`), (n) => `${value + n}${unit}`);

function fractions(level) {
  if (level === 1) {
    let a, b; do { b = int(2, 6); a = int(1, b - 1); } while (gcd(a, b) !== 1);
    const k = int(2, 4), [top, bottom] = [a * k, b * k], right = `${a}/${b}`;
    return build({ text: `Simplify ${top}/${bottom} to lowest terms.`, hint: `Find the biggest number that divides both ${top} and ${bottom}.`,
      why: `Divide top and bottom by ${k} to get ${right}.`, pie: [top, bottom] },
      right, [`${b - a}/${b}`, `${a}/${b + 1}`, `${a + 1}/${b + 1}`], (n) => `${a}/${b + n + 1}`);
  }
  const b = level === 2 ? pick([4, 5, 6, 8]) : pick([3, 4, 5]);
  const d = level === 2 ? b : pick([6, 7, 8].filter((x) => x !== b));
  const a = int(1, b - 1), c = int(1, d - 1), top = a * d + c * b, bottom = b * d;
  return build({ text: `What is ${a}/${b} + ${c}/${d}?`, hint: b === d ? "The bottoms match, so add the tops." : `Write both over ${bottom / gcd(b, d)} first.`,
    why: `${a}/${b} + ${c}/${d} = ${frac(top, bottom)}.` },
    frac(top, bottom), [frac(a + c, b + d), frac(top + 1, bottom), frac(a * c, bottom), frac(Math.abs(top - bottom) || 1, bottom)], (n) => frac(top + n + 1, bottom));
}

function circuits(level) {
  if (level === 1) {
    const i = int(2, 6), r = int(2, 12), v = i * r;
    return numbers({ text: `A ${r} Ω resistor has ${v} V across it. What current flows?`, hint: "Ohm's law: I = V / R.",
      why: `I = ${v} / ${r} = ${i} A.`, circuit: { type: "single", labels: [`${r} Ω`], source: `${v} V` } }, i, [r, v - r, i + 2, i * 2], " A");
  }
  if (level === 2) {
    const a = int(2, 20), b = int(2, 20), c = int(2, 20), total = a + b + c;
    return numbers({ text: "What is the total resistance of these resistors in series?", hint: "In series, resistances add.",
      why: `${a} + ${b} + ${c} = ${total} Ω.`, circuit: { type: "series", labels: [`${a} Ω`, `${b} Ω`, `${c} Ω`] } }, total, [total - a, total + 5, Math.max(a, b, c)], " Ω");
  }
  const [a, b, r] = pick([[6, 3, 2], [12, 4, 3], [20, 30, 12], [10, 10, 5], [12, 6, 4], [15, 10, 6], [30, 6, 5], [24, 8, 6]]);
  return numbers({ text: "What is the total resistance of these resistors in parallel?", hint: "For two in parallel: product divided by sum.",
    why: `(${a} × ${b}) / (${a} + ${b}) = ${r} Ω.`, circuit: { type: "parallel", labels: [`${a} Ω`, `${b} Ω`] } }, r, [a + b, Math.abs(a - b), (a + b) / 2], " Ω");
}

function percent(level) {
  if (level === 1) {
    const p = pick([10, 20, 25, 50]), n = int(2, 20) * 20, v = (p * n) / 100;
    return numbers({ text: `What is ${p}% of ${n}?`, hint: "10% is one tenth. 25% is one quarter.", why: `${p}/100 × ${n} = ${v}.` }, v, [v * 2, v + 10, n - v, v / 2]);
  }
  const p = pick(level === 2 ? [10, 20, 30, 40] : [15, 35, 45, 60]), price = int(3, 30) * 100;
  const off = (price * p) / 100, pay = price - off;
  if (level === 2) return numbers({ text: `A ₹${price} item is ${p}% off. What do you pay?`, hint: "Find the discount, then subtract it.",
    why: `Discount is ₹${off}, so you pay ₹${pay}.` }, pay, [off, price - p, price + off]);
  return numbers({ text: `After ${p}% off, you pay ₹${pay}. What was the price?`, hint: `₹${pay} is ${100 - p}% of the price.`,
    why: `${pay} / ${(100 - p) / 100} = ₹${price}.` }, price, [pay + off / 2, pay + (pay * p) / 100, pay + p].map(Math.round));
}

function binary(level) {
  const n = level === 1 ? int(3, 15) : level === 2 ? int(16, 63) : int(64, 255), b = n.toString(2);
  if (Math.random() < 0.5) return numbers({ text: `What is binary ${b} in decimal?`, hint: "Place values from the right are 1, 2, 4, 8, 16 and so on.",
    why: `Adding the place values with a 1 gives ${n}.` }, n, [n + 2, n - 1, n * 2, n + 8]);
  return build({ text: `What is ${n} in binary?`, hint: "Take away the largest power of two that fits, then repeat.", why: `${n} is ${b} in binary.` },
    b, [(n + 1).toString(2), (n - 1).toString(2), (n ^ 4).toString(2), (n + 8).toString(2)], (k) => (n + k + 1).toString(2));
}

export const TOPICS = { Fractions: fractions, Circuits: circuits, Percentages: percent, Binary: binary };
