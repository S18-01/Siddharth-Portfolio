'use client';
import type { CSSProperties, PointerEvent as ReactPointerEvent, ReactElement } from 'react';

type Group = { name: string; dom: string; items: string[] };

const META: Record<string, { c: string; c2: string; s: string; v: string }> = {
  'AI & Agentic Security': { c: '#a78bfa', c2: '#f0abfc', s: 'Red-teaming and securing LLMs and multi-agent systems', v: 'neural' },
  'Security Operations': { c: '#2dd4bf', c2: '#5eead4', s: 'Detect, triage and respond across SIEM and SOC workflows', v: 'radar' },
  'Security Testing': { c: '#fb7185', c2: '#fda4af', s: 'Find weaknesses in apps and networks, then verify the fix', v: 'target' },
  'Cloud & Infrastructure': { c: '#60a5fa', c2: '#93c5fd', s: 'Build and harden AWS, Kubernetes and network foundations', v: 'cloud' },
  'DevSecOps & Automation': { c: '#4ade80', c2: '#bef264', s: 'Security built into CI/CD pipelines and infrastructure code', v: 'loop' },
  'Programming & Scripting': { c: '#fbbf24', c2: '#fde68a', s: 'Automation, tooling and ML-based detection in code', v: 'code' },
  'Platforms & Tools': { c: '#38bdf8', c2: '#a5f3fc', s: 'Monitoring, dashboards and the apps I ship', v: 'gauge' },
};

function Vis({ v }: { v: string }) {
  if (v === 'neural') {
    const L = [[20, [30, 60, 90]], [70, [20, 47, 73, 100]], [120, [35, 60, 85]], [165, [60]]] as [number, number[]][];
    const lines: ReactElement[] = [];
    L.slice(0, -1).forEach(([x, ys], li) => ys.forEach(y => L[li + 1][1].forEach((y2, k) => lines.push(<line key={`${x}-${y}-${k}`} x1={x} y1={y} x2={L[li + 1][0]} y2={y2} className="sv-ln" style={{ animationDelay: `${((x + y + y2) % 9) * 0.25}s` } as CSSProperties} />))));
    return <svg viewBox="0 0 185 120">{lines}{L.map(([x, ys]) => ys.map(y => <circle key={`n${x}${y}`} cx={x} cy={y} r="4.2" className="sv-node" style={{ animationDelay: `${((x * 3 + y) % 7) * 0.3}s` } as CSSProperties} />))}</svg>;
  }
  if (v === 'radar') return (
    <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" className="sv-ring" /><circle cx="60" cy="60" r="35" className="sv-ring" /><circle cx="60" cy="60" r="18" className="sv-ring" /><line x1="8" y1="60" x2="112" y2="60" className="sv-ring" /><line x1="60" y1="8" x2="60" y2="112" className="sv-ring" />
      <g className="sv-sweep"><path d="M60 60 L60 8 A52 52 0 0 1 105 34 Z" className="sv-cone" /><line x1="60" y1="60" x2="60" y2="8" className="sv-beam" /></g>
      <circle cx="84" cy="38" r="3.5" className="sv-blip" /><circle cx="36" cy="78" r="3" className="sv-blip" style={{ animationDelay: '1.3s' }} /><circle cx="78" cy="88" r="3.5" className="sv-blip hot" style={{ animationDelay: '2.4s' }} /></svg>);
  if (v === 'target') return (
    <svg viewBox="0 0 160 120"><rect x="10" y="14" width="140" height="92" rx="8" className="sv-ring" />{[30, 46, 62, 78, 94].map((y, k) => <rect key={y} x="22" y={y - 4} width={[70, 96, 52, 84, 60][k]} height="6" rx="3" className="sv-bar" />)}
      <g className="sv-scope"><circle cx="0" cy="0" r="17" className="sv-beam" /><line x1="-25" y1="0" x2="-9" y2="0" className="sv-beam" /><line x1="9" y1="0" x2="25" y2="0" className="sv-beam" /><line x1="0" y1="-25" x2="0" y2="-9" className="sv-beam" /><line x1="0" y1="9" x2="0" y2="25" className="sv-beam" /><circle r="2.5" className="sv-blip hot" /></g>
      <rect x="10" y="14" width="140" height="2" className="sv-scan" /></svg>);
  if (v === 'cloud') return (
    <svg viewBox="0 0 200 120"><path d="M58 92a22 22 0 0 1-3-44 32 32 0 0 1 61-8 24 24 0 0 1 40 18 18 18 0 0 1-4 34z" className="sv-cloud" />
      {[[70, 70], [96, 62], [122, 72], [146, 66]].map(([x, y], k) => <g key={k} className="sv-pod" style={{ animationDelay: `${k * 0.5}s` } as CSSProperties}><path d={`M${x} ${y - 9}l8 4.5v9l-8 4.5-8-4.5v-9z`} /></g>)}
      {[0, 1, 2, 3, 4, 5].map(k => <circle key={k} cx={30 + k * 28} cy="110" r="2" className="sv-up" style={{ animationDelay: `${k * 0.45}s` } as CSSProperties} />)}</svg>);
  if (v === 'loop') return (
    <svg viewBox="0 0 200 110"><path id="sk-inf" d="M100 55 C75 15 25 15 25 55 C25 95 75 95 100 55 C125 15 175 15 175 55 C175 95 125 95 100 55 Z" className="sv-loop" />
      {['plan', 'code', 'build', 'test', 'release', 'deploy', 'operate', 'monitor'].map((t, k) => { const a = [[48, 16], [20, 55], [48, 96], [92, 74], [150, 16], [180, 55], [150, 96], [108, 36]][k]; return <text key={t} x={a[0]} y={a[1]} className="sv-tx">{t}</text>; })}
      {[0, 1.5, 3].map(d => <circle key={d} r="4" className="sv-dot"><animateMotion dur="4.5s" begin={`${d}s`} repeatCount="indefinite" rotate="auto"><mpath href="#sk-inf" /></animateMotion></circle>)}</svg>);
  if (v === 'code') return (
    <svg viewBox="0 0 180 120"><rect x="6" y="8" width="168" height="104" rx="9" className="sv-ring" /><circle cx="18" cy="19" r="3" fill="#ff5f57" /><circle cx="28" cy="19" r="3" fill="#febc2e" /><circle cx="38" cy="19" r="3" fill="#28c840" />
      <defs><clipPath id="sk-clip"><rect x="7" y="29" width="166" height="82" rx="8" /></clipPath></defs><g clipPath="url(#sk-clip)"><g className="sv-codeg">{[[16, 40, 'kw'], [28, 30, ''], [28, 58, 'st'], [40, 46, ''], [28, 36, 'kw'], [16, 22, ''], [16, 52, 'st'], [28, 40, ''], [28, 28, 'kw'], [16, 44, ''], [16, 40, 'kw'], [28, 30, ''], [28, 58, 'st'], [40, 46, ''], [28, 36, 'kw'], [16, 22, '']].map(([x, w, c], k) => <rect key={k} x={x as number} y={34 + k * 11} width={w as number} height="5" rx="2.5" className={'sv-cl ' + c} />)}</g></g><line x1="6" y1="29" x2="174" y2="29" className="sv-ring" /></svg>);
  return (
    <svg viewBox="0 0 200 110"><path d="M30 95 A70 70 0 0 1 170 95" className="sv-ring" /><path d="M30 95 A70 70 0 0 1 170 95" className="sv-arc" /><g className="sv-needle"><line x1="100" y1="95" x2="100" y2="40" className="sv-beam" /></g><circle cx="100" cy="95" r="5" className="sv-blip" />
      {[0, 1, 2, 3, 4, 5, 6].map(k => <rect key={k} x={8 + k * 4} y="0" width="2.5" height="1" className="sv-eq" style={{ animationDelay: `${k * 0.18}s` } as CSSProperties} />)}</svg>);
}

export function SkillCard({ g, i }: { g: Group; i: number }) {
  const m = META[g.name] || META['Platforms & Tools'];
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget, r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${x * 100}%`); el.style.setProperty('--my', `${y * 100}%`);
    el.style.setProperty('--rx', `${(0.5 - y) * 7}deg`); el.style.setProperty('--ry', `${(x - 0.5) * 9}deg`);
  };
  const leave = (e: ReactPointerEvent<HTMLDivElement>) => { const s = e.currentTarget.style; s.setProperty('--rx', '0deg'); s.setProperty('--ry', '0deg'); };
  return (
    <div className={'skx skx-' + m.v} style={{ '--ad': `${i * 70}ms`, '--sc': m.c, '--sc2': m.c2 } as CSSProperties} onPointerMove={move} onPointerLeave={leave}>
      <div className="skx-in">
        <div className="skx-vis" aria-hidden="true"><Vis v={m.v} /></div>
        <div className="skx-head">
          <span className="skx-idx">{String(i + 1).padStart(2, '0')} / {g.dom}</span>
          <h3>{g.name}</h3>
          <p>{m.s}</p>
        </div>
        <div className="skx-meter"><b>{g.items.length}</b><span>skills</span><i style={{ '--w': `${Math.min(100, g.items.length * 4)}%` } as CSSProperties} /></div>
        <div className="skx-list">{g.items.map((s, k) => <span key={s} style={{ '--d': `${k * 35}ms` } as CSSProperties}>{s}</span>)}</div>
      </div>
    </div>
  );
}
