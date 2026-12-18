'use client';

import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';

type Proj = { title: string; domains: string[]; overview?: string; live?: string; repo?: string };

/* ---------- Top 10: ranked poster row with a billboard that follows your pick ---------- */

const AREA: Record<string, string> = {
  'AI Security': '#a78bfa',
  'Cloud Security': '#38bdf8',
  'Offensive Security': '#fb7185',
  AppSec: '#fbbf24',
  DevSecOps: '#34d399',
};

const PICKS: { title: string; shot?: string; metric: [string, string]; hook: string }[] = [
  { title: 'AgentTrust-Gateway', shot: 'agenttrust-gateway', metric: ['34/34', 'hijacked agent calls blocked'], hook: 'A poisoned document tells your AI agent to leak data. This gateway stops the call before it runs.' },
  { title: 'PromptDefense-Gateway', shot: 'promptdefense-gateway', metric: ['0', 'false positives on normal prompts'], hook: 'Prompt injection is the SQL injection of AI apps. One line of config puts a firewall in front of the model.' },
  { title: 'Adversarial Nexus', shot: 'adversarial-nexus', metric: ['94.7%', 'F1, vs 42.9% for static rules'], hook: 'If this attack hit your logs today, would a rule fire, and for the right reason?' },
  { title: 'CloudAttack-Chain', shot: 'cloudattack-chain', metric: ['5', 'steps from a prompt to a cloud breach'], hook: 'One hidden line in a help doc. Five steps later, a cloud data breach. Then every step detected and fixed.' },
  { title: 'SupplyChain-Sentinel', shot: 'supplychain-sentinel', metric: ['9', 'gates from commit to cluster'], hook: 'One road to production, with a gate at every step. Only signed, scanned images get in.' },
  { title: 'AWS Cloud Security & Infrastructure', shot: 'aws-detection-pipeline', metric: ['5', 'AWS services in the detection pipeline'], hook: 'Logs land in S3. Threats come out as findings. Nothing is lost or counted twice.' },
  { title: 'KubeShield Enterprise', metric: ['5', 'security scanners in one dashboard'], hook: 'A hardened Kubernetes workload that scans its own infrastructure and code, and tells you what to fix first.' },
  { title: 'RedForge X', shot: 'redforge-x', metric: ['1,029 → 110', 'scanner findings to a fix list'], hook: 'Thousands of scanner findings in. A short "fix these first" list out, verified by a rescan.' },
  { title: 'Cyber Incident Classification', shot: 'cyber-incident-classification', metric: ['0.671', 'macro-F1 vs 0.219 baseline'], hook: 'Real attack, expected activity, or noise? Trained on 404K real Defender XDR incidents.' },
  { title: 'ZeroTrust-AuthGuard', shot: 'authguard-zerotrust', metric: ['7/7', 'live authentication checks'], hook: 'Never trust a sign-in. Verify the person, the token and the risk, every time.' },
];

const shortTitle = (t: string) => t.replace(' & Infrastructure', '').replace(' Classification', '');
const breakable = (t: string) => t.replace(/-/g, '-\u200b');

export function TopPicks({ projects, onOpen }: { projects: Proj[]; onOpen: (i: number) => void }) {
  const list = PICKS.map(p => ({ ...p, i: projects.findIndex(x => x.title === p.title) })).filter(p => p.i >= 0);
  const [sel, setSel] = useState(0);
  const [touched, setTouched] = useState(false);
  const row = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);

  // Gentle auto-advance while the billboard is on screen and nobody has picked yet.
  useEffect(() => {
    if (touched || typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let vis = false;
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }, { threshold: 0.4 });
    if (root.current) io.observe(root.current);
    const t = window.setInterval(() => { if (vis) setSel(s => (s + 1) % list.length); }, 6500);
    return () => { io.disconnect(); window.clearInterval(t); };
  }, [touched, list.length]);

  const pick = (k: number) => { setTouched(true); setSel(k); };
  const nudge = (d: number) => row.current?.scrollBy({ left: d * row.current.clientWidth * 0.8, behavior: 'smooth' });

  const cur = list[sel];
  const p = projects[cur.i];
  const color = AREA[p.domains[0]] || '#9abfff';

  return (
    <div className="tp" ref={root}>
      <div className="tp-bill" style={{ '--c': color } as CSSProperties}>
        {list.map((x, k) => (
          <div key={x.title} className={'tp-bg' + (k === sel ? ' on' : '')} aria-hidden>
            <div className="tp-screen">
              <div className="tp-bar"><em /><em /><em /><span>{projects[x.i].live?.replace('https://', '') || 'local lab'}</span></div>
              {x.shot ? <img src={`/images/shots/${x.shot}.webp`} alt="" loading={k === 0 ? 'eager' : 'lazy'} /> : <div className="tp-noshot"><b>{x.metric[0]}</b><span>{x.metric[1]}</span></div>}
            </div>
          </div>
        ))}
        <div className="tp-shade" aria-hidden />
        <div className="tp-copy" key={cur.title}>
          <div className="tp-rank"><b>#{sel + 1}</b>{p.domains.slice(0, 2).join(' · ')}</div>
          <h3>{breakable(shortTitle(p.title))}</h3>
          <p className="tp-hook">{cur.hook}</p>
          <div className="tp-metric"><b>{cur.metric[0]}</b><span>{cur.metric[1]}</span></div>
          <div className="tp-cta">
            <button className="tp-play" onClick={() => onOpen(cur.i)}>Read case study<ArrowRight size={16} /></button>
            {p.live && <a className="tp-ghost" href={p.live} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
            {p.repo && <a className="tp-ghost" href={p.repo} target="_blank" rel="noopener noreferrer">Code ↗</a>}
          </div>
        </div>
        <div className="tp-prog" aria-hidden>{list.map((x, k) => <span key={x.title} className={k === sel ? 'tp-on' : k < sel ? 'tp-past' : ''} />)}</div>
      </div>

      <div className="tp-rowhead">
        <h4>Top 10 builds</h4>
        <div className="tp-arrows">
          <button aria-label="Scroll left" onClick={() => nudge(-1)}><ChevronLeft size={18} /></button>
          <button aria-label="Scroll right" onClick={() => nudge(1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <div className="tp-row" ref={row} role="listbox" aria-label="Top 10 projects">
        {list.map((x, k) => {
          const pp = projects[x.i];
          const c = AREA[pp.domains[0]] || '#9abfff';
          return (
            <button
              key={x.title}
              role="option"
              aria-selected={k === sel}
              className={'tp-card' + (k === sel ? ' on' : '')}
              style={{ '--c': c } as CSSProperties}
              onMouseEnter={() => { if (window.matchMedia('(hover:hover)').matches) pick(k); }}
              onFocus={() => pick(k)}
              onClick={() => (k === sel && touched ? onOpen(x.i) : pick(k))}
            >
              <span className="tp-num" aria-hidden>{k + 1}</span>
              <span className="tp-poster">
                <span className="tp-art" style={{ '--x': `${[78, 30, 64, 20, 84, 42, 70, 26, 58, 36][k]}%`, '--y': `${[24, 34, 18, 40, 30, 22, 38, 26, 20, 34][k]}%` } as CSSProperties} />
                <span className="tp-ptag">{pp.domains[0]}</span>
                <span className="tp-pt">{breakable(shortTitle(pp.title))}</span>
                <span className="tp-pm"><b>{x.metric[0]}</b>{x.metric[1]}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ---------- Editorial statement: big serif line, one accent word ---------- */

export function Statement({ children, kicker }: { children: ReactNode; kicker?: string }) {
  return (
    <div className="stmt reveal">
      {kicker && <span className="stmt-k">{kicker}</span>}
      <p>{children}</p>
    </div>
  );
}

/* ---------- 3D cartoon me: a still brought to life with light, screen and parallax ---------- */

export function CartoonMe() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !window.matchMedia('(hover:hover)').matches) return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { el.style.setProperty('--rx', `${(-y * 5).toFixed(2)}deg`); el.style.setProperty('--ry', `${(x * 7).toFixed(2)}deg`); });
    };
    const leave = () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); };
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', leave);
    return () => { el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); cancelAnimationFrame(raf); };
  }, []);
  return (
    <div className="cme" ref={ref}>
      <div className="cme-in">
        <div className="cme-glow" aria-hidden />
        <img className="cme-img" src="/images/avatar-3d.webp" alt="3D cartoon version of Siddharth leaning on a desk next to a security dashboard" width={912} height={941} />
        <div className="cme-screen" aria-hidden><i className="cme-scan" /><i className="cme-ring" /><i className="cme-ring b" /></div>
        <i className="cme-glint" aria-hidden />
        <i className="cme-rim" aria-hidden />
        <div className="cme-dust" aria-hidden>{Array.from({ length: 14 }, (_, k) => <i key={k} style={{ '--k': k } as CSSProperties} />)}</div>
        <div className="cme-tag"><span className="cme-dot" />Open to work<b>Dec 2026</b></div>
      </div>
    </div>
  );
}

/* ---------- Hero turntable: four real views (front, right, back, left) blended by angle ---------- */

const VIEWS = ['front', 'right', 'back', 'left'] as const;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => x * x * (3 - 2 * x);

export function Turntable({ register }: { register: (fn: (deg: number) => void) => void }) {
  const imgs = useRef<(HTMLImageElement | null)[]>([]);
  useEffect(() => {
    let lastA = -1, lastB = -1;
    register((deg: number) => {
      const d = ((deg % 360) + 360) % 360;
      const s = Math.floor(d / 90) % 4;
      const t = (d - s * 90) / 90;
      const a = s, b = (s + 1) % 4;
      const e = smooth(clamp01((t - 0.36) / 0.28)); // hold each view, then a quick whip through the middle of the quarter-turn
      const sw = smooth(clamp01(1 - Math.abs(t - 0.5) / 0.3)); // 0 while holding, 1 mid-whip
      imgs.current.forEach((el, i) => {
        if (!el) return;
        if (i !== a && i !== b) { if (i === lastA || i === lastB || el.style.opacity !== '0') el.style.opacity = '0'; return; }
        const out = i === a;
        const o = out ? 1 - e : e;
        const shift = (out ? -t : 1 - t) * 10 * sw; // the body drifts the way it is turning
        el.style.opacity = o.toFixed(3);
        el.style.transform = `translateX(${(out ? shift : -shift).toFixed(2)}%) scaleX(${(1 - 0.12 * sw).toFixed(4)})`;
        el.style.filter = `blur(${(sw * 7).toFixed(2)}px)`;
      });
      lastA = a; lastB = b;
    });
  }, [register]);
  return (
    <div className="tt" aria-hidden="true">
      <span className="tt-ring back" />
      {VIEWS.map((v, i) => (
        <img key={v} ref={el => { imgs.current[i] = el; }} src={`/images/turn/${v}.webp`} alt="" draggable={false} style={{ opacity: i === 0 ? 1 : 0 }} />
      ))}
      <span className="tt-ring front" />
    </div>
  );
}
