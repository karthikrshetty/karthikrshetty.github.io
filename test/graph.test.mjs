import test from 'node:test';
import assert from 'node:assert/strict';
import { nodes, links, points } from '../src/graph.js';
import { skills } from '../src/data.js';
import { passages } from '../src/search.js';

test('every skill and every passage is a node, and every node is linked', () => {
  assert.equal(nodes.length, passages.length + skills.flatMap((s) => s.items).length);
  const linked = new Set(links.flat());
  nodes.forEach((n, i) => { if (n.label !== 'Education') assert.ok(linked.has(i), n.label); });
});

test('skills are linked to the work that mentions them', () => {
  const has = (from, skill) => links.some(([a, b]) => nodes[a].label === from && nodes[b].label === skill);
  assert.ok(has('Marketing research agent', 'LangGraph'));
  assert.ok(has('Ad compliance copilot', 'CrewAI'));
  assert.ok(has('Data Engineer, Azure Platform, IBM', 'PySpark'));
  assert.ok(!has('Ad compliance copilot', 'PySpark'));
});

test('the layout has real positions', () => points.flat().forEach((n) => assert.ok(Number.isFinite(n) && Math.abs(n) <= 1.001)));
