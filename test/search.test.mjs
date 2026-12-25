import test from 'node:test';
import assert from 'node:assert/strict';
import { search, pieces, passages } from '../src/search.js';

const sources = (q) => search(q).map((r) => r.from).join(' / ');

test('each suggested question finds the right source', () => {
  assert.match(sources('How do your agents avoid making things up?'), /Ad compliance copilot/);
  assert.match(sources('What happens when a long agent run fails?'), /^Marketing research agent/);
  assert.match(sources('Have you handled access control?'), /^(Data Engineer|Evaluation and safety)/);
  assert.match(sources('Which vector databases do you know?'), /Production and data/);
});

test('single keywords work in any case', () => {
  for (const q of ['RAG', 'kubernetes', 'LangGraph', 'azure', 'pyspark', 'MCP', 'React', 'education']) {
    assert.ok(search(q).length > 0, q);
  }
});

test('skills that are not on the resume return nothing', () => {
  for (const q of ['Rust', 'Terraform', 'AWS', 'zzzz', '', '???', 'what do you do']) assert.deepEqual(search(q), [], q);
});

test('answers are always exact resume passages', () => {
  const known = new Set(passages.map((p) => p.text));
  for (const r of search('agent retrieval python docker')) assert.ok(known.has(r.text));
});

test('marking matches never changes the text', () => {
  for (const p of passages) assert.equal(pieces(p.text, ['rag', 'agent']).map((x) => x.part).join(''), p.text);
});
