// Shared helpers for the written question banks.
export const int = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = (list) => list[int(0, list.length - 1)];
export const shuffle = (list) => { for (let i = list.length - 1; i > 0; i--) { const j = int(0, i); [list[i], list[j]] = [list[j], list[i]]; } return list; };

// q: { text, hint, why, ...visual }, right: string, wrong: three strings
export function choice(q, right, wrong) {
  const options = shuffle([right, ...wrong]);
  return { ...q, options, answer: options.indexOf(right) };
}
// rows: [text, right, wrong, wrong, wrong, explanation]
export function fromRow([text, right, a, b, c, why], hint) {
  return choice({ text, hint, why }, right, [a, b, c]);
}
