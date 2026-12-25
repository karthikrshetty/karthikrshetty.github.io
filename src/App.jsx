import { useEffect, useState } from 'react';
import { profile, projects, skills, roles, education } from './data.js';
import { search, pieces, passages } from './search.js';

const QUESTIONS = [
  'How do your agents avoid making things up?',
  'What happens when a long agent run fails?',
  'Have you handled access control?',
  'Which vector databases do you know?',
];
const NAV = [['Work', '#work'], ['Skills', '#skills'], ['Experience', '#experience'], ['Resume', '#resume']];
const STARS = Array.from({ length: 46 }, (_, i) => [(i * 397) % 1440, (i * 211) % 430, 0.8 + ((i * 7) % 5) * 0.28]);
const RIDGES = [
  ['far', 'M0 640 C120 600 210 560 330 590 S520 500 640 520 S820 610 930 570 S1160 480 1270 540 S1400 600 1440 580'],
  ['mid', 'M0 730 C140 700 230 640 380 680 S600 740 730 690 S960 620 1080 670 S1310 740 1440 690'],
  ['near', 'M0 820 C180 770 320 800 470 815 S760 770 900 800 S1220 850 1440 790'],
];

function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'day');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content = theme === 'night' ? '#04070a' : '#eff3f5';
  }, [theme]);
  const toggle = () => {
    const next = theme === 'night' ? 'day' : 'night';
    try { localStorage.setItem('theme', next); } catch { /* storage can be blocked */ }
    setTheme(next);
  };
  return [theme, toggle];
}

function Sky({ theme }) {
  return (
    <div aria-hidden="true">
      <div className="sky" />
      <div className="orbs">
        <svg className="orb sun" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" /></svg>
        <svg className="orb moon" viewBox="0 0 100 100"><path d="M58 11 A40 40 0 1 0 89 60 A33 33 0 0 1 58 11Z" /></svg>
      </div>
      {/* The key redraws the neon lines each time the theme changes. */}
      <svg key={theme} className="hills" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice">
        <g className="stars">{STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
        {RIDGES.map(([name, d]) => (
          <g className={name} key={name}>
            <path className="land" d={`${d} V900 H0Z`} />
            {[52, 32, 15].map((y, i) => <path className="line" key={y} d={d} transform={`translate(0 ${y})`} opacity={0.12 + i * 0.1} />)}
            <path className="line halo" d={d} pathLength="1" />
            <path className="line crest" d={d} pathLength="1" />
          </g>
        ))}
      </svg>
    </div>
  );
}

function Ask() {
  const [draft, setDraft] = useState('');
  const [question, setQuestion] = useState(QUESTIONS[0]);
  const results = search(question);
  const ask = (q) => { setQuestion(q); setDraft(''); };
  return (
    <section className="glass ask" aria-labelledby="ask-title">
      <h2 id="ask-title">Ask my resume</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (draft.trim()) ask(draft.trim()); }}>
        <label className="sr" htmlFor="q">Your question</label>
        <input id="q" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Try “RAG” or “Kubernetes”" maxLength="120" autoComplete="off" enterKeyHint="search" />
        <button type="submit">Ask</button>
      </form>
      <div className="chips">
        {QUESTIONS.map((q) => <button type="button" key={q} aria-pressed={q === question} onClick={() => ask(q)}>{q}</button>)}
      </div>
      <div className="answer" aria-live="polite">
        <p className="asked">{question}</p>
        {results.length === 0 && <p>Nothing in my resume matches that. Try a tool, a cloud or a type of system.</p>}
        {results.map((r) => (
          <blockquote key={r.text}>
            <p>{pieces(r.text, r.matched).map((x, i) => (x.hit ? <mark key={i}>{x.part}</mark> : x.part))}</p>
            <footer>From <a href={r.href}>{r.from}</a></footer>
          </blockquote>
        ))}
      </div>
      <p className="note">A keyword search over {passages.length} passages, running in your browser. No model writes these answers.</p>
    </section>
  );
}

function Contact() {
  const { email, linkedin, github } = profile.contact;
  return (
    <>
      {email && <a className="button quiet" href={`mailto:${email}`}>Email me</a>}
      {linkedin && <a className="button quiet" href={linkedin}>LinkedIn</a>}
      {github && <a className="button quiet" href={github}>GitHub</a>}
    </>
  );
}

const Resume = () => <a className="button" href={`${import.meta.env.BASE_URL}Karthik_R_Shetty_Resume.pdf`} download>Download resume (PDF)</a>;

export default function App() {
  const [theme, toggle] = useTheme();
  return (
    <>
      <Sky theme={theme} />
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <a className="home glass" href="#main">Karthik</a>
        <nav className="glass" aria-label="Sections">{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
        <button type="button" className="switch" role="switch" aria-checked={theme === 'night'} aria-label="Night theme" onClick={toggle}>
          <span className="knob" />
        </button>
      </header>

      <main id="main" tabIndex="-1">
        <div className="hero">
          <div className="intro">
            <h1>{profile.name}</h1>
            <p className="line">{profile.line}</p>
            <p>{profile.summary}</p>
            <div className="actions"><Resume /><a className="button quiet" href="#work">See my work</a></div>
          </div>
          <Ask />
        </div>

        <section id="work" aria-labelledby="work-title">
          <h2 id="work-title">Work</h2>
          <p className="lead">Four LLM systems I built at IBM, and how each one runs.</p>
          {projects.map((p) => (
            <article className="glass project" id={p.id} key={p.id}>
              <div>
                <h3>{p.title}</h3>
                <p className="summary">{p.summary}</p>
                {p.points.map((x) => <p key={x}>{x}</p>)}
              </div>
              <ol className="flow">{p.flow.map((x) => <li key={x}>{x}</li>)}</ol>
            </article>
          ))}
        </section>

        <section id="skills" aria-labelledby="skills-title">
          <h2 id="skills-title">Skills</h2>
          <div className="glass rows">
            {skills.map((s) => (
              <div className="row" key={s.title}>
                <h3>{s.title}</h3>
                <ul className="tags">{s.items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section id="experience" aria-labelledby="exp-title">
          <h2 id="exp-title">Experience</h2>
          <div className="glass rows">
            {roles.map((r) => (
              <article className="row" id={r.id} key={r.id}>
                <div><h3>{r.title}</h3><p>{r.org}</p><p>{r.dates}</p></div>
                <ul className="points">{r.points.map((x) => <li key={x}>{x}</li>)}</ul>
              </article>
            ))}
            <div className="row" id="education">
              <h3>Education</h3>
              <ul className="points plain">
                {education.map((e) => <li key={e.title}><strong>{e.title}</strong><br />{e.org}, {e.dates}. {e.note}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section id="resume" className="glass end" aria-labelledby="resume-title">
          <h2 id="resume-title">Want it on one page?</h2>
          <p>The PDF has the same roles, projects and skills in a format you can forward.</p>
          <div className="actions"><Resume /><Contact /></div>
        </section>
      </main>
      <footer className="foot">{profile.name}, {profile.place}</footer>
    </>
  );
}
