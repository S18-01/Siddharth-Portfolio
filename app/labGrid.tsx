'use client';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { G } from './focusDeck';

type Demo = { t: string; d: string[]; c?: boolean };

const AREA_COL: Record<string, string> = {
  'AI Security': '#a78bfa', AppSec: '#60a5fa', 'Cloud Security': '#38bdf8',
  'Offensive Security': '#fb7185', DevSecOps: '#4ade80', 'Defense & SOC': '#2dd4bf',
};
const ICON = ['scan', 'bell', 'lock', 'bug', 'shield', 'key', 'eye', 'code', 'send', 'list', 'link', 'spark', 'up', 'ban', 'rocket'];
const MODE = ['Real scan', 'Challenge', 'Toggle controls', 'Walkthrough', 'Replay', 'Live tool', 'Live tool', 'Sandbox', 'Live tool', 'Run rules', 'Simulation', 'Live engine', 'Simulation', 'Simulation', 'Simulation'];

const colOf = (d: Demo, k: number) => AREA_COL[k === 0 ? 'AppSec' : d.d[0]] || '#60a5fa';

function Ico({ k }: { k: number }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={G[ICON[k]] || G.spark} /></svg>;
}

export function LabGrid({ demos, hints, visible, onOpen }: { demos: Demo[]; hints: string[]; visible: number[]; onOpen: (k: number) => void }) {
  return (
    <div className="lg">
      {visible.map((k, i) => {
        const x = demos[k];
        return (
          <button key={x.t} className={'lg-card' + (i === 0 ? ' feat' : '')} style={{ '--lc': colOf(x, k), '--i': i } as CSSProperties} onClick={() => onOpen(k)}>
            <span className="lg-glow" aria-hidden="true" />
            <span className="lg-wm" aria-hidden="true"><Ico k={k} /></span>
            <span className="lg-top">
              <span className="lg-ic"><Ico k={k} /></span>
              <span className="lg-num">{String(k + 1).padStart(2, '0')}</span>
            </span>
            <span className="lg-mode">{MODE[k]}</span>
            <b className="lg-t">{x.t}</b>
            <span className="lg-h">{hints[k]}</span>
            {i === 0 && k === 0 && <span className="lg-prev" aria-hidden="true">{['HTTPS', 'CSP', 'HSTS', 'Anti-framing', 'No-sniff', 'Referrer', 'Permissions', 'Isolation'].map((h, j) => <i key={h} style={{ '--j': j } as CSSProperties}>{h}</i>)}</span>}
            <span className="lg-foot">
              <span className="lg-doms">{x.d.slice(0, 2).map(d => <i key={d} style={{ '--dc': AREA_COL[d] || '#60a5fa' } as CSSProperties}>{d}</i>)}{x.d.length > 2 && <i>+{x.d.length - 2}</i>}</span>
              <span className="lg-play">Play <span aria-hidden="true">&#9654;</span></span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function LabModal({ open, k, demos, hints, onClose, onPrev, onNext, children }: { open: boolean; k: number; demos: Demo[]; hints: string[]; onClose: () => void; onPrev: () => void; onNext: () => void; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', key);
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  const x = demos[k];
  return (
    <div className="lm" role="dialog" aria-modal="true" aria-label={x.t} onClick={e => { if (e.target === e.currentTarget) onClose(); }} style={{ '--lc': colOf(x, k) } as CSSProperties}>
      <div className="lm-win">
        <div className="lm-bar">
          <span className="lm-dots"><i /><i /><i /></span>
          <span className="lm-path">lab://{x.t.toLowerCase().replace(/[^a-z0-9]+/g, '-')}</span>
          <span className="lm-live"><i />Live in your browser</span>
          <button className="lm-x" onClick={onClose} aria-label="Close demo">&times;</button>
        </div>
        <div className="lm-body">
          <div className="lm-head" key={k}>
            <span className="lm-ic"><Ico k={k} /></span>
            <div className="lm-ht"><span className="lm-k">Demo {String(k + 1).padStart(2, '0')} · {MODE[k]}</span><h3>{x.t}</h3><p>{hints[k]}</p></div>
          </div>
          {children}
        </div>
        <div className="lm-foot">
          <button onClick={onPrev}>&larr; Previous</button>
          <span>Esc to close · nothing leaves your device</span>
          <button onClick={onNext}>Next demo &rarr;</button>
        </div>
      </div>
    </div>
  );
}

export function LabHive({ demos, hints, visible, onOpen }: { demos: Demo[]; hints: string[]; visible: number[]; onOpen: (k: number) => void }) {
  const [hov, setHov] = useState(visible[0] ?? 0);
  const [user, setUser] = useState(false);
  const cur = visible.includes(hov) ? hov : visible[0] ?? 0;
  useEffect(() => {
    if (user || visible.length < 2) return;
    const t = setTimeout(() => setHov(visible[(visible.indexOf(cur) + 1) % visible.length]), 2800);
    return () => clearTimeout(t);
  }, [cur, user, visible.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  const [cols, setCols] = useState(5);
  useEffect(() => {
    const f = () => setCols(window.innerWidth < 560 ? 3 : 4);
    f(); window.addEventListener('resize', f); return () => window.removeEventListener('resize', f);
  }, []);
  const rows: number[][] = [];
  for (let i = 0; i < visible.length; i += cols) rows.push(visible.slice(i, i + cols));
  const x = demos[cur];
  return (
    <div className="hv">
      <div className="hv-comb" onMouseLeave={() => setUser(false)}>
        {rows.map((r, ri) => (
          <div key={ri} className={'hv-row' + (ri % 2 ? ' off' : '')}>
            {r.map((k, ci) => (
              <button key={demos[k].t} className={'hv-hex' + (k === cur ? ' on' : '')} style={{ '--lc': colOf(demos[k], k), '--d': `${(ri * cols + ci) * 40}ms`, '--w': `${(ri + ci * 0.6) * 140}ms` } as CSSProperties}
                onMouseEnter={() => { setUser(true); setHov(k); }} onFocus={() => { setUser(true); setHov(k); }} onClick={() => onOpen(k)} aria-label={`Open demo: ${demos[k].t}`}>
                <span className="hv-in">
                  <span className="hv-ic"><Ico k={k} /></span>
                  <b>{demos[k].t}</b>
                  <em>{String(k + 1).padStart(2, '0')}</em>
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
      <aside className="hv-info" style={{ '--lc': colOf(x, cur) } as CSSProperties}>
        <div className="hv-card" key={cur}>
          <span className="hv-mode">Demo {String(cur + 1).padStart(2, '0')} · {MODE[cur]}</span>
          <span className="hv-big"><Ico k={cur} /></span>
          <h3>{x.t}</h3>
          <p>{hints[cur]}</p>
          <div className="hv-doms">{x.d.map(d => <i key={d} style={{ '--dc': AREA_COL[d] || '#60a5fa' } as CSSProperties}>{d}</i>)}</div>
          <ul className="hv-facts"><li>Runs 100% in your browser</li><li>No sign-up, nothing stored</li><li>Built from my real projects</li></ul>
          <button className="hv-play" onClick={() => onOpen(cur)}>Launch demo <span aria-hidden="true">&#9654;</span></button>
          {!user && <span className="hv-auto" key={'a' + cur}><i /></span>}
          <span className="hv-tip">{user ? 'Click any cell to launch it' : 'Auto-preview · hover a cell to choose'}</span>
        </div>
      </aside>
    </div>
  );
}

export function LabRack({ demos, hints, visible, onOpen }: { demos: Demo[]; hints: string[]; visible: number[]; onOpen: (k: number) => void }) {
  const [hov, setHov] = useState(visible[0] ?? 0);
  const [user, setUser] = useState(false);
  const cur = visible.includes(hov) ? hov : visible[0] ?? 0;
  useEffect(() => {
    if (user || visible.length < 2) return;
    const t = setTimeout(() => setHov(visible[(visible.indexOf(cur) + 1) % visible.length]), 2800);
    return () => clearTimeout(t);
  }, [cur, user, visible.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
  
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = wrap.current; if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, cur2 = 0, vel = 0, lastY = window.scrollY;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      const target = (window.innerHeight - r.top) / (window.innerHeight + r.height);
      cur2 += (target - cur2) * 0.08;
      const y = window.scrollY; vel += ((y - lastY) - vel) * 0.15; lastY = y;
      const units = el.querySelectorAll<HTMLElement>('.rk-u');
      units.forEach((u, i) => {
        const wave = (Math.sin(cur2 * Math.PI * 4 - i * 0.55) + 1) / 2;
        u.style.setProperty('--sx', `${(wave * 16).toFixed(2)}px`);
      });
      const racks = el.querySelectorAll<HTMLElement>('.rk');
      racks.forEach((k, i) => {
        const py = (cur2 - 0.5) * (i % 2 ? -40 : 40);
        const tilt = Math.max(-3, Math.min(3, vel * 0.08)) * (i % 2 ? -1 : 1);
        k.style.transform = `translate3d(0, ${py.toFixed(2)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
      });
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, []);
  const x = demos[cur];
  return (
    <div className="hv rkw">
      <div className="rk-racks" ref={wrap} onMouseLeave={() => setUser(false)}>
        {[visible.slice(0, Math.ceil(visible.length / 2)), visible.slice(Math.ceil(visible.length / 2))].filter(c => c.length).map((col, ci) => (
          <div key={ci} className="rk">
            <div className="rk-cap"><span>RACK {String.fromCharCode(65 + ci)}</span><i /><i /></div>
            {col.map((k, j) => (
              <button key={demos[k].t} className={'rk-u' + (k === cur ? ' on' : '')} style={{ '--lc': colOf(demos[k], k), '--d': `${(ci * 8 + j) * 45}ms`, '--b': `${(j % 5) * 0.37}s` } as CSSProperties}
                onMouseEnter={() => { setUser(true); setHov(k); }} onFocus={() => { setUser(true); setHov(k); }} onClick={() => onOpen(k)} aria-label={`Open demo: ${demos[k].t}`}>
                <span className="rk-screw" aria-hidden="true" />
                <span className="rk-n">{String(k + 1).padStart(2, '0')}</span>
                <span className="rk-led" aria-hidden="true" />
                <span className="rk-ic"><Ico k={k} /></span>
                <b>{demos[k].t}</b>
                <span className="rk-vent" aria-hidden="true" />
                <span className="rk-go" aria-hidden="true">&#9654;</span>
                <span className="rk-screw" aria-hidden="true" />
              </button>
            ))}
          </div>
        ))}
      </div>
      <aside className="hv-info" style={{ '--lc': colOf(x, cur) } as CSSProperties}>
        <div className="hv-card" key={cur}>
          <span className="hv-mode">Demo {String(cur + 1).padStart(2, '0')} · {MODE[cur]}</span>
          <span className="hv-big"><Ico k={cur} /></span>
          <h3>{x.t}</h3>
          <p>{hints[cur]}</p>
          <div className="hv-doms">{x.d.map(d => <i key={d} style={{ '--dc': AREA_COL[d] || '#60a5fa' } as CSSProperties}>{d}</i>)}</div>
          <ul className="hv-facts"><li>Runs 100% in your browser</li><li>No sign-up, nothing stored</li><li>Built from my real projects</li></ul>
          <button className="hv-play" onClick={() => onOpen(cur)}>Launch demo <span aria-hidden="true">&#9654;</span></button>
          {!user && <span className="hv-auto" key={'a' + cur}><i /></span>}
          <span className="hv-tip">{user ? 'Click any unit to launch it' : 'Auto-preview · hover a unit to choose'}</span>
        </div>
      </aside>
    </div>
  );
}


export function LabConsole({ count }: { count: number }) {
  const [t, setT] = useState('');
  useEffect(() => {
    const f = () => setT(new Date().toISOString().slice(11, 19) + ' UTC');
    f(); const id = setInterval(f, 1000); return () => clearInterval(id);
  }, []);
  return (
    <div className="le-con" aria-label="Lab status">
      <span className="le-led"><i />Lab online</span>
      <span className="le-st"><b>{count}</b> experiments</span>
      <span className="le-st"><b>6</b> domains</span>
      <span className="le-st"><b>0</b> bytes stored</span>
      <span className="le-st"><b>100%</b> client-side</span>
      <span className="le-clock">{t}</span>
    </div>
  );
}

export function LabFlow({ demos, hints, visible, onOpen }: { demos: Demo[]; hints: string[]; visible: number[]; onOpen: (k: number) => void }) {
  const [hov, setHov] = useState(visible[0] ?? 0);
  const cur = visible.includes(hov) ? hov : visible[0] ?? 0;
  const box = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<(HTMLDivElement | null)[]>([]);
  const nRows = visible.length > 9 ? 3 : visible.length > 4 ? 2 : 1;
  const per = Math.ceil(visible.length / nRows);
  const rows = Array.from({ length: nRows }, (_, i) => visible.slice(i * per, i * per + per)).filter(r => r.length);
  const key = visible.join(',');
  useEffect(() => {
    const el = box.current; if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const xs = rows.map(() => 0);
    const paused = rows.map(() => false);
    let boost = 0, lastY = window.scrollY, inView = false, raf = 0;
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; }, { threshold: 0 });
    io.observe(el);
    const onScroll = () => { const y = window.scrollY; boost += (y - lastY) * 0.35; boost = Math.max(-40, Math.min(40, boost)); lastY = y; };
    window.addEventListener('scroll', onScroll, { passive: true });
    const enter = rowsRef.current.map((r, i) => { const on = () => { paused[i] = true; }; const off = () => { paused[i] = false; }; r?.addEventListener('pointerenter', on); r?.addEventListener('pointerleave', off); return [on, off] as const; });
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!inView || reduce) return;
      boost *= 0.92;
      rowsRef.current.forEach((r, i) => {
        if (!r) return;
        const dir = i % 2 ? 1 : -1;
        const v = paused[i] ? boost * 0.15 : 0.45 + boost;
        xs[i] += v * dir;
        const seg = r.scrollWidth / 3;
        if (seg > 0) { while (xs[i] <= -seg) xs[i] += seg; while (xs[i] > 0) xs[i] -= seg; }
        r.style.transform = `translate3d(${xs[i].toFixed(2)}px,0,0)`;
      });
    };
    rowsRef.current.forEach((r, i) => { if (r) { xs[i] = i % 2 ? -r.scrollWidth / 3 : 0; r.style.transform = `translate3d(${xs[i]}px,0,0)`; } });
    tick();
    return () => {
      cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('scroll', onScroll);
      rowsRef.current.forEach((r, i) => { r?.removeEventListener('pointerenter', enter[i][0]); r?.removeEventListener('pointerleave', enter[i][1]); });
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const x = demos[cur];
  return (
    <div className="fl">
      <div className="fl-rows" ref={box}>
        {rows.map((r, ri) => (
          <div key={ri + key} className="fl-row" ref={el => { rowsRef.current[ri] = el; }}>
            {[0, 1, 2].flatMap(rep => r.map(k => (
              <button key={rep + '-' + k} className={'fl-t' + (k === cur ? ' on' : '')} style={{ '--lc': colOf(demos[k], k) } as CSSProperties} tabIndex={rep ? -1 : 0} aria-hidden={rep ? true : undefined}
                onMouseEnter={() => setHov(k)} onFocus={() => setHov(k)} onClick={() => onOpen(k)}>
                <span className="fl-ic"><Ico k={k} /></span>
                <span className="fl-tx"><em>{String(k + 1).padStart(2, '0')} · {MODE[k]}</em><b>{demos[k].t}</b></span>
                <span className="fl-go" aria-hidden="true">&#9654;</span>
              </button>
            )))}
          </div>
        ))}
      </div>
      <div className="fl-info" style={{ '--lc': colOf(x, cur) } as CSSProperties}>
        <span className="fl-big"><Ico k={cur} /></span>
        <div className="fl-main" key={cur}>
          <span className="hv-mode">Demo {String(cur + 1).padStart(2, '0')} · {MODE[cur]}</span>
          <h3>{x.t}</h3>
          <p>{hints[cur]}</p>
        </div>
        <ul className="hv-facts"><li>Runs 100% in your browser</li><li>No sign-up, nothing stored</li><li>Built from my real projects</li></ul>
        <button className="hv-play" onClick={() => onOpen(cur)}>Launch demo <span aria-hidden="true">&#9654;</span></button>
      </div>
    </div>
  );
}
