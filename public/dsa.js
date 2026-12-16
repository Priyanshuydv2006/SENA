// DSA practice: stacks, queues and trees. Most questions are generated fresh.
import { int, pick, shuffle, choice, fromRow } from "./bank.js";

const distinct = (n) => shuffle(Array.from({ length: 89 }, (_, i) => i + 10)).slice(0, n);
const numbersAround = (right, pool) => {
  const set = new Set(shuffle(pool.filter((v) => v !== right)).slice(0, 3));
  for (let n = 1; set.size < 3; n++) set.add(right + n);
  return [...set].map(String);
};

// ---------- Stack and queue operations ----------
function run(kind, level) {
  const add = kind === "stack" ? "push" : "enqueue", remove = kind === "stack" ? "pop" : "dequeue";
  const values = distinct(3 + level), ops = [], items = [], seen = [...values];
  values.forEach((v, i) => {
    ops.push(`${add}(${v})`); items.push(v);
    if (i > 0 && items.length > 1 && (Math.random() < 0.2 + level * 0.12 || i === 2)) {
      ops.push(`${remove}()`); kind === "stack" ? items.pop() : items.shift();
    }
  });
  const askRear = kind === "queue" && level > 1 && Math.random() < 0.5;
  const right = kind === "stack" || askRear ? items.at(-1) : items[0];
  const what = kind === "stack" ? "on top of the stack" : askRear ? "at the rear of the queue" : "at the front of the queue";
  return choice({ text: `Start empty: ${ops.join(", ")}. What is ${what}?`,
    hint: kind === "stack" ? "Last in, first out." : "First in, first out.",
    why: `The ${kind} holds ${items.join(", ")} (${kind === "stack" ? "bottom to top" : "front to rear"}).` },
    String(right), numbersAround(right, seen));
}

function postfix(level) {
  const a = int(2, 9), b = int(2, 9), c = int(2, 6);
  const [expr, value] = level === 3 ? pick([[`${a} ${b} + ${c} *`, (a + b) * c], [`${a} ${b} ${c} * +`, a + b * c], [`${a} ${b} * ${c} -`, a * b - c]])
    : [`${a} ${b} + ${c} -`, a + b - c];
  return choice({ text: `Evaluate this postfix expression with a stack: ${expr}`, hint: "Push numbers. An operator pops two and pushes the result.",
    why: `The result is ${value}.` }, String(value), numbersAround(value, [a + b + c, a * b * c, value + c, value - 2, a * c + b]));
}

function circular() {
  const size = int(5, 8), rear = int(size - 2, size - 1), adds = int(1, 3), right = (rear + adds) % size;
  return choice({ text: `A circular queue has ${size} slots (0 to ${size - 1}) and rear is at index ${rear}. After ${adds} enqueue(s) with space free, where is rear?`,
    hint: "rear = (rear + 1) % size.", why: `(${rear} + ${adds}) % ${size} = ${right}.` },
    String(right), numbersAround(right, [rear + adds, size - 1, rear, 0, adds, size]));
}

// ---------- Binary search trees ----------
function bst(values) {
  let root = null;
  for (const v of values) {
    const node = { v, l: null, r: null };
    if (!root) { root = node; continue; }
    let at = root;
    for (;;) { const side = v < at.v ? "l" : "r"; if (!at[side]) { at[side] = node; break; } at = at[side]; }
  }
  return root;
}
const walk = {
  inorder: (n) => n ? [...walk.inorder(n.l), n.v, ...walk.inorder(n.r)] : [],
  preorder: (n) => n ? [n.v, ...walk.preorder(n.l), ...walk.preorder(n.r)] : [],
  postorder: (n) => n ? [...walk.postorder(n.l), ...walk.postorder(n.r), n.v] : [],
  "level order": (root) => { const q = root ? [root] : [], out = []; while (q.length) { const n = q.shift(); out.push(n.v); if (n.l) q.push(n.l); if (n.r) q.push(n.r); } return out; },
};
const height = (n) => n ? 1 + Math.max(height(n.l), height(n.r)) : -1;
const leaves = (n) => !n ? 0 : !n.l && !n.r ? 1 : leaves(n.l) + leaves(n.r);

function treeQuestion(level) {
  // Retry until the tree is shallow enough to draw.
  let values, root;
  do { values = distinct(level === 1 ? 5 : 6); root = bst(values); } while (height(root) > 3);
  const q = { tree: values };
  if (level === 1) {
    if (Math.random() < 0.5) return choice({ ...q, text: "How many leaf nodes does this tree have?", hint: "A leaf has no children.",
      why: `It has ${leaves(root)} leaf node(s).` }, String(leaves(root)), numbersAround(leaves(root), [1, 2, 3, 4, 5]));
    return choice({ ...q, text: "What is the height of this tree, counted in edges?", hint: "Count the links on the longest path from the root down.",
      why: `The longest path has ${height(root)} edges.` }, String(height(root)), numbersAround(height(root), [1, 2, 3, 4, 5]));
  }
  const kind = level === 2 ? pick(["inorder", "preorder"]) : pick(["postorder", "level order", "preorder"]);
  const right = walk[kind](root).join(", ");
  const others = [...new Set([...Object.values(walk).map((f) => f(root).join(", ")), values.join(", "), [...walk[kind](root)].reverse().join(", ")])].filter((o) => o !== right);
  const hints = { inorder: "Left, node, right. In a search tree this comes out sorted.", preorder: "Node, left, right.", postorder: "Left, right, node.", "level order": "Top to bottom, left to right." };
  return choice({ ...q, text: `What is the ${kind} traversal of this tree?`, hint: hints[kind], why: `${kind[0].toUpperCase() + kind.slice(1)}: ${right}.` },
    right, shuffle(others).slice(0, 3));
}

// ---------- Ideas ----------
const ideas = {
  Stack: [
    ["Which order does a stack follow?", "Last in, first out", "First in, first out", "Smallest out first", "Random order", "The newest item leaves first."],
    ["Which of these normally uses a stack?", "Undo in an editor", "A printer's job line", "Round robin scheduling", "Breadth first search", "Undo reverses the latest action first."],
    ["Popping an empty stack is called:", "Underflow", "Overflow", "Collision", "Recursion", "There is nothing to remove."],
    ["Time to push onto a stack:", "O(1)", "O(n)", "O(log n)", "O(n log n)", "Only the top changes."],
    ["What keeps track of function calls in a program?", "A stack", "A queue", "A binary search tree", "A heap sort", "The call stack returns to the latest caller first."],
  ],
  Queue: [
    ["Which order does a queue follow?", "First in, first out", "Last in, first out", "Largest out first", "Random order", "The oldest item leaves first."],
    ["Which traversal uses a queue?", "Breadth first search", "Inorder", "Depth first search", "Postorder", "BFS visits nodes in the order they were found."],
    ["Why use a circular queue?", "To reuse freed slots", "To sort items", "To search faster", "To allow only one item", "The rear wraps round to the start."],
    ["A deque lets you add and remove:", "at both ends", "only at the front", "only in the middle", "only at the rear", "Deque means double-ended queue."],
    ["Time to dequeue with a linked list and a head pointer:", "O(1)", "O(n)", "O(log n)", "O(n²)", "Just move the head."],
  ],
  Tree: [
    ["How many edges does a tree with n nodes have?", "n - 1", "n", "n + 1", "2n", "Every node except the root has one parent edge."],
    ["The most children a binary tree node can have:", "2", "1", "3", "Any number", "Binary means two."],
    ["Which traversal of a binary search tree gives sorted order?", "Inorder", "Preorder", "Postorder", "Level order", "Left, node, right."],
    ["Search time in a balanced binary search tree:", "O(log n)", "O(1)", "O(n)", "O(n²)", "Each step discards half."],
    ["The most nodes in a binary tree of height 3 (in edges):", "15", "7", "8", "16", "2^(3+1) - 1 = 15."],
  ],
};
const idea = (name) => fromRow(pick(ideas[name]), "Picture the structure and follow one item through it.");

const Stack = (level) => Math.random() < 0.25 ? idea("Stack") : level > 1 && Math.random() < 0.45 ? postfix(level) : run("stack", level);
const Queue = (level) => Math.random() < 0.3 ? idea("Queue") : level === 3 && Math.random() < 0.5 ? circular() : run("queue", level);
const Tree = (level) => Math.random() < 0.25 ? idea("Tree") : treeQuestion(level);

export const DSA = { Mixed: (level) => pick([Stack, Queue, Tree])(level), Stack, Queue, Tree };
