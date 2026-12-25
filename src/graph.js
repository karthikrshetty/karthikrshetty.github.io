// The resume as a graph: every skill and every line of text is a node, and links are real mentions.
import { skills } from './data.js';
import { passages } from './search.js';

const ALIAS = { 'Model Context Protocol (MCP)': 'MCP', 'Chunking and indexing': 'Chunk', Embeddings: 'Embed' };
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const mentions = (text, skill) => new RegExp(`(^|[^A-Za-z])${escape(ALIAS[skill] || skill)}([^A-Za-z]|$)`, 'i').test(text);

const lines = passages.map((p) => ({ kind: 'line', text: p.text, label: p.from }));
const items = skills.flatMap((s) => s.items.map((label) => ({ kind: 'skill', label })));
export const nodes = [...lines, ...items];

export const links = [];
lines.forEach((line, a) => {
  items.forEach((item, i) => { if (mentions(line.text, item.label) || line.text.includes(item.label)) links.push([a, lines.length + i]); });
  const first = lines.findIndex((l) => l.label === line.label);
  if (first < a) links.push([first, a]);
});

// A small force layout, then skills go on an outer shell and lines of text on an inner one.
const at = nodes.map((_, i) => {
  const y = 1 - (2 * (i + 0.5)) / nodes.length;
  const turn = i * 2.39996;
  return [Math.cos(turn) * Math.sqrt(1 - y * y), y, Math.sin(turn) * Math.sqrt(1 - y * y)];
});
for (let step = 0; step < 160; step += 1) {
  const move = at.map(() => [0, 0, 0]);
  const pull = (a, b, force) => {
    const d = [0, 1, 2].map((k) => at[b][k] - at[a][k]);
    const f = force(Math.hypot(...d) + 0.01);
    d.forEach((v, k) => { move[a][k] += v * f; move[b][k] -= v * f; });
  };
  for (let a = 0; a < at.length; a += 1) for (let b = a + 1; b < at.length; b += 1) pull(a, b, (r) => -0.02 / (r * r + 0.05));
  links.forEach(([a, b]) => pull(a, b, () => 0.022));
  at.forEach((p, i) => p.forEach((v, k) => { p[k] = v * 0.97 + Math.max(-0.08, Math.min(0.08, move[i][k])); }));
}
export const points = at.map((p, i) => {
  const r = (nodes[i].kind === 'skill' ? 1 : 0.6) / (Math.hypot(...p) || 1);
  return p.map((v) => v * r);
});
