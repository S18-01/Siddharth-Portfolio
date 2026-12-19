'use client';
import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import type { LucideIcon } from 'lucide-react';

type Area = { icon: LucideIcon; title: string; description: string; tags: string[] };

const FLOW: Record<string, string[]> = {
  'Penetration Testing': ['Recon', 'Exploit', 'Prove (PoC)', 'Report'],
  'Vulnerability Management': ['Scan', 'Prioritize (CVSS)', 'Fix', 'Re-scan'],
  'Security Operations (SOC)': ['Collect logs', 'Triage', 'Correlate', 'Escalate'],
  'Cloud Security': ['Review IAM', 'Harden', 'Isolate', 'Monitor'],
  'DevSecOps & Automation': ['Commit', 'Scan', 'Policy gate', 'Deploy'],
  'Security Automation': ['Script', 'Run', 'Analyze', 'Report'],
};

export const G: Record<string, string> = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
  bug: 'M8 9h8v6a4 4 0 0 1-8 0V9zM9 6l1.5 3M15 6l-1.5 3M4 12h4M16 12h4M5 18l3-2M19 18l-3-2',
  shield: 'M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM8.5 12l2.5 2.5 4.5-5',
  doc: 'M7 3h7l4 4v14H7V3zM14 3v4h4M10 12h5M10 16h5',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M7 12h10',
  list: 'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5z',
  db: 'M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2zM10 21h4',
  link: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1',
  up: 'M12 19V5M6 11l6-6 6 6',
  key: 'M8 15a4 4 0 1 1 0-8 4 4 0 0 1 0 8zM11 11h10M18 11v3M15 11v2',
  lock: 'M6 11h12v10H6V11zM8 11V8a4 4 0 0 1 8 0v3',
  wall: 'M3 6h18v12H3V6zM3 12h18M9 6v6M15 12v6',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  ban: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM5.6 5.6l12.8 12.8',
  rocket: 'M5 15c-1.5 1.3-2 5-2 5s3.7-.5 5-2M12 15l-3-3c1-4 4-8 11-9-1 7-5 10-8 12zM9 12H5l2-4h4M12 15v4l4-2v-4',
  code: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  spark: 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
};

const SCENE: Record<string, { g: string[]; r: string[]; bad: number }> = {
  'Penetration Testing': { g: ['search', 'bug', 'shield', 'doc'], r: ['open ports mapped', 'injection found', 'PoC verified', 'CVSS-rated report'], bad: 1 },
  'Vulnerability Management': { g: ['scan', 'list', 'wrench', 'scan'], r: ['hosts scanned', 'criticals first', 'patch applied', 're-scan clean'], bad: 1 },
  'Security Operations (SOC)': { g: ['db', 'bell', 'link', 'up'], r: ['logs ingested', 'alert raised', 'mapped to ATT&CK', 'incident escalated'], bad: 1 },
  'Cloud Security': { g: ['key', 'lock', 'wall', 'eye'], r: ['risky IAM found', 'least privilege set', 'traffic isolated', 'alerts on'], bad: 0 },
  'DevSecOps & Automation': { g: ['up', 'scan', 'ban', 'rocket'], r: ['code pushed', 'scanners run', 'unsafe build blocked', 'safe build shipped'], bad: 2 },
  'Security Automation': { g: ['code', 'clock', 'spark', 'send'], r: ['script written', 'jobs scheduled', 'anomalies flagged', 'report delivered'], bad: 2 },
};

const STEP_MS = 1500;

function Scene({ title, steps }: { title: string; steps: string[] }) {
  const sc = SCENE[title] || { g: ['search', 'wrench', 'shield', 'doc'], r: steps, bad: -1 };
  const [s, setS] = useState(0);
  useEffect(() => {
    setS(0);
    const t = setInterval(() => setS(x => (x + 1) % (steps.length + 2)), STEP_MS);
    return () => clearInterval(t);
  }, [title, steps.length]);
  const n = steps.length;
  const at = Math.min(s, n - 1);
  return (
    <div className={'fs fs-' + (SCENE[title] ? Object.keys(SCENE).indexOf(title) : 0)} aria-hidden="true">
      <div className="fs-bg" />
      <div className="fs-track">
        <span className="fs-line"><i style={{ width: `${(at / (n - 1)) * 100}%` }} /></span>
        <span className="fs-pkt" style={{ left: `${(at / (n - 1)) * 100}%` }} />
      </div>
      <div className="fs-steps" style={{ '--n': n } as CSSProperties}>
        {steps.map((st, k) => {
          const state = k < s ? (k === sc.bad ? 'fs-bad' : 'fs-done') : k === s ? 'fs-on' : '';
          return (
            <div key={st} className={'fs-st ' + state}>
              <span className="fs-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={G[sc.g[k]] || G.spark} /></svg></span>
              <b>{st}</b>
              <em>{k <= s ? sc.r[k] : '\u00a0'}</em>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const CYCLE = 9000;

const COL = ['#fb7185', '#fbbf24', '#2dd4bf', '#60a5fa', '#4ade80', '#a78bfa'];
const SHORT: Record<string, string> = { 'Penetration Testing': 'Pentest', 'Vulnerability Management': 'Vuln Mgmt', 'Security Operations (SOC)': 'SOC', 'Cloud Security': 'Cloud', 'DevSecOps & Automation': 'DevSecOps', 'Security Automation': 'Automation' };

export function FocusDeck({ items }: { items: Area[] }) {
  const [a, setA] = useState(0);
  const [hold, setHold] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setHold(!e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (hold) return;
    const t = setTimeout(() => setA(x => (x + 1) % items.length), CYCLE);
    return () => clearTimeout(t);
  }, [a, hold, items.length]);
  const f = items[a];
  const Icon = f.icon;
  const steps = FLOW[f.title] || ['Plan', 'Build', 'Test', 'Ship'];
  const n = items.length;
  const pos = (i: number) => { const ang = (-90 + (360 / n) * i) * Math.PI / 180; return { x: 50 + 40 * Math.cos(ang), y: 50 + 40 * Math.sin(ang) }; };
  return (
    <div className="fh reveal" ref={box} style={{ '--fc': COL[a % COL.length] } as CSSProperties}>
      <div className="fh-hub" role="tablist" aria-label="Areas of focus">
        <svg className="fh-lines" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="40" className="fh-orbit" />
          <circle cx="50" cy="50" r="27" className="fh-orbit in" />
          {items.map((_, i) => { const p = pos(i); return <line key={i} x1="50" y1="50" x2={p.x} y2={p.y} className={'fh-spoke' + (i === a ? ' on' : '')} />; })}
        </svg>
        <div className="fh-sweep" aria-hidden="true" />
        <div className="fh-core" key={a}>
          <span className="fh-pulse" /><span className="fh-pulse d2" />
          <Icon strokeWidth={1.6} />
          <b>{String(a + 1).padStart(2, '0')}</b>
        </div>
        {items.map((it, i) => { const I = it.icon; const p = pos(i); return (
          <button key={it.title} role="tab" aria-selected={i === a} aria-label={it.title} className={'fh-node' + (i === a ? ' on' : '')} style={{ left: `${p.x}%`, top: `${p.y}%`, '--nc': COL[i % COL.length] } as CSSProperties} onClick={() => setA(i)}>
            <span className="fh-dot"><I strokeWidth={1.8} />{i === a && <svg className="fh-ring" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" className={hold ? 'paused' : ''} style={{ '--cy': `${CYCLE}ms` } as CSSProperties} /></svg>}</span>
            <span className="fh-lb">{SHORT[it.title] || it.title}</span>
          </button>
        ); })}
      </div>
      <div className="fh-right" key={a}>
        <div className="fh-head">
          <span className="fh-k">Focus {String(a + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
          <h3>{f.title}</h3>
          <p>{f.description}</p>
        </div>
        <Scene key={hold ? 'h' : 'v'} title={f.title} steps={steps} />
        <div className="fh-tags">{f.tags.map((x, k) => <span key={x} style={{ '--k': k } as CSSProperties}>{x}</span>)}</div>
      </div>
    </div>
  );
}
