import { useEffect, useRef } from 'react';
import { nodes, links, points } from './graph.js';

const TAU = Math.PI * 2;
const near = (from, to) => from + ((((to - from) % TAU) + TAU * 1.5) % TAU) - Math.PI;

// Draws the resume graph on a canvas. Lines of text in `lit` glow, and the graph turns to face them.
export default function Graph({ lit, theme }) {
  const ref = useRef(null);
  const view = useRef({ yaw: 0.4, pitch: -0.2, toYaw: 0.4, toPitch: -0.2, glow: nodes.map(() => 0), lit: new Set() });

  useEffect(() => {
    const v = view.current;
    v.lit = new Set(nodes.flatMap((n, i) => (n.kind === 'line' && lit.includes(n.text) ? [i] : [])));
    if (!v.lit.size) return;
    const [x, y, z] = [...v.lit].reduce((sum, i) => sum.map((s, k) => s + points[i][k]), [0, 0, 0]);
    v.toYaw = near(v.yaw, Math.atan2(-x, z));
    v.toPitch = Math.max(-0.6, Math.min(0.6, Math.atan2(y, Math.hypot(x, z))));
  }, [lit]);

  useEffect(() => {
    const canvas = ref.current;
    const v = view.current;
    const ctx = canvas.getContext('2d');
    const css = getComputedStyle(document.documentElement);
    const [tube, core, signal, ink, page] = ['--tube', '--core', '--signal', '--ink', '--page'].map((n) => css.getPropertyValue(n).trim());
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let size = 0;
    let frame = 0;
    let visible = true;
    let grab = null;

    const draw = (time) => {
      const ease = still ? 1 : 0.06;
      if (!grab) {
        v.yaw += (v.toYaw + (still ? 0 : Math.sin(time / 4200) * 0.22) - v.yaw) * ease;
        v.pitch += (v.toPitch + (still ? 0 : Math.sin(time / 5600) * 0.08) - v.pitch) * ease;
      }
      nodes.forEach((_, i) => { v.glow[i] += ((v.lit.has(i) ? 1 : 0) - v.glow[i]) * (still ? 1 : 0.09); });
      const [cy, sy, cx, sx] = [Math.cos(v.yaw), Math.sin(v.yaw), Math.cos(v.pitch), Math.sin(v.pitch)];
      const half = size / 2;
      const spots = points.map(([x, y, z]) => {
        const x1 = x * cy + z * sy;
        const z1 = z * cy - x * sy;
        const y2 = y * cx - z1 * sx;
        const z2 = y * sx + z1 * cx;
        const scale = 2.9 / (3.7 - z2);
        return { x: half + x1 * half * 1.14 * scale, y: half + y2 * half * 1.14 * scale, z: z2, depth: 0.28 + 0.72 * ((z2 + 1) / 2), scale };
      });
      ctx.clearRect(0, 0, size, size);
      links.forEach(([a, b]) => {
        const heat = Math.max(v.glow[a], v.glow[b]);
        const [p, q] = [spots[a], spots[b]];
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = heat > 0.4 ? signal : tube;
        ctx.globalAlpha = ((p.depth + q.depth) / 2) * (0.42 + heat * 0.5);
        ctx.lineWidth = 1 + heat * 0.8;
        ctx.stroke();
      });
      spots.map((p, i) => [p, i]).sort((a, b) => a[0].z - b[0].z).forEach(([p, i]) => {
        const heat = v.glow[i];
        const r = (nodes[i].kind === 'line' ? 5 : 3.1) * p.scale * (size / 440) ** 0.5 * (1 + heat * 0.7);
        ctx.globalAlpha = p.depth * 0.13 + heat * 0.14;
        ctx.fillStyle = heat > 0.4 ? signal : tube;
        ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.6, 0, TAU); ctx.fill();
        ctx.globalAlpha = Math.max(p.depth, heat);
        ctx.fillStyle = heat > 0.4 ? signal : nodes[i].kind === 'line' ? core : tube;
        ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      });
      const placed = new Map();
      ctx.font = "600 14px 'Anek Latin Variable', sans-serif";
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      [...v.lit].forEach((i) => {
        if (placed.has(nodes[i].label)) return;
        const wide = ctx.measureText(nodes[i].label).width;
        const x = Math.max(6, Math.min(size - wide - 6, spots[i].x + 14));
        let y = spots[i].y - 16;
        placed.forEach((p) => { if (x < p.x + p.wide + 8 && p.x < x + wide + 8 && Math.abs(y - p.y) < 20) y = p.y + (y < p.y ? -20 : 20); });
        placed.set(nodes[i].label, { x, y, wide });
        ctx.globalAlpha = v.glow[i];
        ctx.lineWidth = 5; ctx.strokeStyle = page; ctx.strokeText(nodes[i].label, x, y);
        ctx.fillStyle = ink; ctx.fillText(nodes[i].label, x, y);
      });
      ctx.globalAlpha = 1;
    };

    const loop = (time) => { draw(time); frame = visible && !still ? requestAnimationFrame(loop) : 0; };
    const wake = () => { if (!frame) frame = requestAnimationFrame(loop); };
    const fit = () => {
      const ratio = Math.min(2, devicePixelRatio || 1);
      size = canvas.clientWidth;
      canvas.width = canvas.height = Math.round(size * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    };
    const down = (e) => { grab = [e.clientX, e.clientY]; canvas.setPointerCapture(e.pointerId); };
    const drag = (e) => {
      if (!grab) return;
      v.yaw += (e.clientX - grab[0]) / 160;
      v.pitch = Math.max(-1, Math.min(1, v.pitch - (e.clientY - grab[1]) / 220));
      [v.toYaw, v.toPitch, grab] = [v.yaw, v.pitch, [e.clientX, e.clientY]];
      wake();
    };
    const drop = () => { grab = null; };

    const sizes = new ResizeObserver(fit);
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; document.documentElement.toggleAttribute('data-map', visible); if (visible) wake(); });
    sizes.observe(canvas);
    seen.observe(canvas);
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', drag);
    canvas.addEventListener('pointerup', drop);
    canvas.addEventListener('pointercancel', drop);
    v.wake = wake;
    document.fonts?.ready.then(wake);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', drag);
      canvas.removeEventListener('pointerup', drop);
      canvas.removeEventListener('pointercancel', drop);
    };
  }, [theme]);

  useEffect(() => { view.current.wake?.(); }, [lit]);

  return (
    <figure className="graph">
      <canvas ref={ref} role="img" aria-label="A 3D map of my resume. Skills and lines of text are dots, joined where one mentions the other." />
      <figcaption>Every dot is a skill or a line from my resume. Amber ones answer the question below.</figcaption>
    </figure>
  );
}
