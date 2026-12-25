// A small TF-IDF search over the resume. It only returns text that is in data.js.
import { projects, roles, skills, education } from './data.js';

const STOP = new Set(
  'a an and any are as at be been by can could did do does for from had has have he his how i in is it its karthik know me much my of on or that the their them there these they this to use used uses using was were what when where which who why will with work worked working would you your about tell experience ever show skill skills'.split(' '),
);

const SAME = {
  permission: ['access', 'role-based'], permissions: ['access', 'role-based'], authorization: ['access'],
  cloud: ['azure', 'ibm cloud'], retrieval: ['rag'], college: ['master', 'bachelor'], degree: ['master', 'bachelor'],
  education: ['master', 'bachelor'], study: ['master', 'bachelor'], studied: ['master', 'bachelor'],
  database: ['postgresql', 'redis', 'db2'], databases: ['postgresql', 'redis', 'db2'], vector: ['milvus', 'qdrant'],
  hallucination: ['grounded', 'source', 'audit'], hallucinations: ['grounded', 'source', 'audit'], hallucinate: ['grounded', 'source', 'audit'], making: ['grounded', 'source', 'audit'], invent: ['grounded', 'source', 'audit'], testing: ['evaluation', 'pytest'],
  deploy: ['docker', 'kubernetes'], deployment: ['docker', 'kubernetes'], evals: ['evaluation'], k8s: ['kubernetes'],
  frontend: ['react'], memory: ['state'], crash: ['restart'], crashes: ['restart'], fail: ['failure', 'restart'], fails: ['failure', 'restart'],
};

const stem = (w) => (w.length > 4 ? w.replace(/(ies|ing|ed|es|s)$/, '') : w.replace(/s$/, ''));
const words = (s) => s.toLowerCase().match(/[a-z0-9+#/]+(?:-[a-z0-9]+)*/g) || [];
const terms = (s) => words(s).flatMap((w) => (w.includes('-') ? [w, ...w.split('-')] : [w])).map(stem);

export const passages = [
  ...projects.flatMap((p) => [
    { text: p.summary, from: p.title, href: `#${p.id}` },
    ...p.points.map((text) => ({ text, from: p.title, href: `#${p.id}` })),
    { text: `${p.flow.join('. ')}.`, from: p.title, href: `#${p.id}` },
  ]),
  ...roles.flatMap((r) => r.points.map((text) => ({ text, from: `${r.title}, IBM`, href: `#${r.id}` }))),
  ...skills.map((s) => ({ text: `${s.items.join(', ')}.`, from: `${s.title} skills`, href: '#skills' })),
  ...education.map((e) => ({ text: `${e.title}, ${e.org}. ${e.note}.`, from: 'Education', href: '#education' })),
].map((p) => ({ ...p, bag: terms(`${p.text} ${p.from}`) }));

const idf = (t) => {
  const n = passages.filter((p) => p.bag.includes(t)).length;
  return n ? Math.log(1 + passages.length / n) : 0;
};

export function search(question, limit = 3) {
  const query = new Map();
  for (const w of words(question)) {
    if (STOP.has(w)) continue;
    for (const t of terms(w)) query.set(t, 1);
    for (const alt of SAME[w] || []) for (const t of terms(alt)) if (!query.has(t)) query.set(t, 0.7);
  }
  const hits = passages
    .map((p) => {
      const matched = [...query.keys()].filter((t) => p.bag.includes(t));
      const score = matched.reduce((sum, t) => sum + query.get(t) * idf(t), 0) / (1 + Math.log(1 + p.bag.length / 25));
      return { text: p.text, from: p.from, href: p.href, matched, score };
    })
    .filter((p) => p.score > 0)
    .sort((a, b) => b.score - a.score);
  return hits.filter((h) => h.score >= hits[0].score * 0.45).slice(0, limit);
}

// Split text into pieces so matching words can be marked.
export function pieces(text, matched) {
  const set = new Set(matched);
  return text.split(/([^A-Za-z0-9+#/-]+)/).map((part) => ({ part, hit: Boolean(part) && terms(part).some((t) => set.has(t)) }));
}
