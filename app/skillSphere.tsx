'use client';
import { useEffect, useRef } from 'react';
import type { CSSProperties } from 'react';

type Group = { name: string; dom: string; items: string[] };

const DOM_COL: Record<string, string> = {
  'AI Security': '#a78bfa',
  Defense: '#2dd4bf',
  Offense: '#fb7185',
  'Cloud & DevSecOps': '#60a5fa',
  'Data & Code': '#fbbf24',
  Tools: '#38bdf8',
};

export function SkillSphere({ groups, active }: { groups: Group[]; active: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const tags = useRef<(HTMLSpanElement | null)[]>([]);
  const items = groups.flatMap(g => g.items.map(name => ({ name, dom: g.dom })));
  const st = useRef({ ax: -0.25, ay: 0, vx: 0, vy: 0.0035, drag: false, lx: 0, ly: 0, run: true, boost: 0 });

  const cur = useRef<number[][]>([]);
  const tgt = useRef<number[][]>([]);
  const dense = useRef(true);
  useEffect(() => {
    st.current.boost = 0.05;
    const vis = items.map((t, i) => (active === 'All' || t.dom === active ? i : -1)).filter(i => i >= 0);
    const m = vis.length;
    const next = items.map(() => [0, 0, 0]);
    vis.forEach((idx, j) => {
      const y = m === 1 ? 0 : 1 - (j / (m - 1)) * 2, r = Math.sqrt(Math.max(0, 1 - y * y)), th = j * Math.PI * (3 - Math.sqrt(5));
      next[idx] = [Math.cos(th) * r, y, Math.sin(th) * r];
    });
    if (!cur.current.length) cur.current = next.map(p => [...p]);
    tgt.current = next;
    dense.current = m > 40;
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const n = items.length;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const io = new IntersectionObserver(([e]) => { st.current.run = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(el);
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const s = st.current;
      if (!s.run) return;
      if (!s.drag) {
        s.ay += reduce ? 0 : s.vy + s.boost; s.ax += s.vx;
        s.vx *= 0.94; s.boost *= 0.95;
        if (Math.abs(s.vy) > 0.0035) s.vy *= 0.96; else s.vy = 0.0035;
        s.ax += (-0.25 - s.ax) * 0.01;
      }
      const w = el.clientWidth, h = el.clientHeight;
      const narrow = w < 600;
      const R = Math.min(w * (narrow ? 0.33 : 0.3), h * 0.42);
      const sxF = narrow ? 1 : 1.35;
      const Ry = narrow ? h * 0.44 : R;
      const big = dense.current ? 0 : 0.25;
      const cy = Math.cos(s.ay), sy = Math.sin(s.ay), cx = Math.cos(s.ax), sx = Math.sin(s.ax);
      for (let i = 0; i < n; i++) {
        const t = tags.current[i]; if (!t) continue;
        const c = cur.current[i], g = tgt.current[i]; if (!c || !g) continue;
        c[0] += (g[0] - c[0]) * 0.08; c[1] += (g[1] - c[1]) * 0.08; c[2] += (g[2] - c[2]) * 0.08;
        const [x0, y0, z0] = c;
        const x1 = x0 * cy + z0 * sy, z1 = -x0 * sy + z0 * cy;
        const y2 = y0 * cx - z1 * sx, z2 = y0 * sx + z1 * cx;
        const k = (z2 + 1.6) / 2.6;
        const scale = (dense.current ? 0.55 : 0.7) + k * (dense.current ? 0.45 : 0.4);
        t.style.transform = `translate(-50%,-50%) translate(${(x1 * R * sxF).toFixed(1)}px,${(y2 * Ry).toFixed(1)}px) scale(${scale.toFixed(3)})`;
        t.style.zIndex = String(Math.round(k * 100));
        t.style.setProperty('--z', k.toFixed(3));
      }
    };
    frame();
    const down = (e: PointerEvent) => { const s = st.current; s.drag = true; s.lx = e.clientX; s.ly = e.clientY; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      const s = st.current; if (!s.drag) return;
      const dx = e.clientX - s.lx, dy = e.clientY - s.ly; s.lx = e.clientX; s.ly = e.clientY;
      s.ay += dx * 0.006; s.ax = Math.max(-1.2, Math.min(1.2, s.ax - dy * 0.006)); s.vy = dx * 0.002; s.vx = -dy * 0.0015;
    };
    const up = () => { st.current.drag = false; };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const ac = active === 'All' ? '#7cb6ff' : DOM_COL[active] || '#7cb6ff';
  return (
    <div className={'ss' + (active === 'All' ? '' : ' filt')} style={{ '--ac': ac } as CSSProperties}>
      <div className="ss-stage" ref={wrap}>
        <div className="ss-rings" aria-hidden="true"><i /><i /><i /></div>
        <div className="ss-core" aria-hidden="true">
          <span className="ss-pulse" /><span className="ss-pulse d2" />
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></svg>
          <em key={active}>{active === 'All' ? 'Security stack' : active}</em>
        </div>
        {items.map((t, i) => (
          <span key={t.name} ref={r => { tags.current[i] = r; }} className={'ss-tag' + (active === 'All' || t.dom === active ? ' hit' : '')} style={{ '--c': DOM_COL[t.dom] || '#7cb6ff' } as CSSProperties}>{t.name}</span>
        ))}
      </div>
      <div className="ss-legend">
        {Object.entries(DOM_COL).map(([d, c]) => <span key={d} className={active === d ? 'on' : ''} style={{ '--c': c } as CSSProperties}><i />{d}</span>)}
      </div>
    </div>
  );
}
