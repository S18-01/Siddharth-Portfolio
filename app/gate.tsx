'use client';

/* Opening sequence: the portrait arrives as an AES-ECB encrypted file (the outline leaks through the
   noise, the classic ECB flaw), decrypts top to bottom until only the person is left on stage, while the
   name decrypts out of hex. Then the visitor picks a clearance and the site opens where they want to start.
   Hovering the portrait re-encrypts the blocks under the cursor. Once per session; Skip / Esc always work. */

import { useEffect, useRef, useState } from 'react';
import type { ReactElement } from 'react';

export type Clearance = 'recruiter' | 'manager' | 'engineer';
export const clearanceLabel: Record<Clearance, string> = { recruiter: 'Recruiter', manager: 'Hiring manager', engineer: 'Engineer' };

const choices: { id: Clearance; title: string; sub: string; icon: ReactElement }[] = [
  { id: 'recruiter', title: 'Recruiter', sub: '30-second brief, resume, availability', icon: <svg viewBox="0 0 24 24"><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M3 13h18" /></svg> },
  { id: 'manager', title: 'Hiring manager', sub: 'How my experience fits your role', icon: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.2" /></svg> },
  { id: 'engineer', title: 'Engineer', sub: 'Live labs, architecture and code', icon: <svg viewBox="0 0 24 24"><path d="m8 8-4 4 4 4" /><path d="m16 8 4 4-4 4" /><path d="m13.5 5-3 14" /></svg> },
];

const FIRST = 'SIDDHARTH', LAST = 'MURAGUNDLA';
const hex = (i: number) => ((i * 73 + 41) % 256).toString(16).padStart(2, '0').toUpperCase();
type Phase = 'enc' | 'dec' | 'pick' | 'granted' | 'out';

export function AccessGate({ mask, startAtPick = false, onDone }: { portrait?: string; mask: string; startAtPick?: boolean; onDone: (c: Clearance | null) => void }) {
  const [phase, setPhase] = useState<Phase>(startAtPick ? 'pick' : 'enc');
  const [k, setK] = useState(startAtPick ? 1 : 0); // decryption progress 0..1
  const [picked, setPicked] = useState<Clearance | null>(null);
  const cv = useRef<HTMLCanvasElement>(null);
  const st = useRef({ p: startAtPick ? 1 : 0, out: 0, born: 0 });
  const mouse = useRef({ x: -1e4, y: -1e4 });
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const firstBtn = useRef<HTMLButtonElement>(null);
  const done = useRef(false);
  const later = (ms: number, f: () => void) => { timers.current.push(setTimeout(f, ms)); };

  const toPick = () => { timers.current.forEach(clearTimeout); timers.current = []; st.current.p = 1; setK(1); setPhase('pick'); };
  const finish = (c: Clearance | null) => {
    if (done.current) return; done.current = true;
    timers.current.forEach(clearTimeout); timers.current = [];
    if (c) {
      const role: Clearance = c;
      setPicked(role); setPhase('granted');
      later(950, () => { st.current.out = performance.now(); setPhase('out'); });
      later(1650, () => onDone(role));
    } else { st.current.out = performance.now(); setPhase('out'); later(650, () => onDone(null)); }
  };

  // lock page scroll while the gate is up; returning visitors this session skip it
  useEffect(() => {
    const d = document.documentElement;
    if (d.dataset.seen && !startAtPick) { done.current = true; onDone(null); return; }
    const prev = d.style.overflow; d.style.overflow = 'hidden';
    return () => { d.style.overflow = prev; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // timeline: encrypted file (pattern leaks) -> decrypt sweep -> choose clearance
  useEffect(() => {
    if (startAtPick || done.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { toPick(); return; }
    later(1500, () => setPhase('dec'));
    const t0 = performance.now() + 1500, D = 2300;
    const iv = setInterval(() => {
      const x = Math.min(1, Math.max(0, (performance.now() - t0) / D));
      st.current.p = x; setK(x);
      if (x >= 1) clearInterval(iv);
    }, 40);
    later(1500 + D + 350, () => setPhase(p => (p === 'dec' ? 'pick' : p)));
    return () => { clearInterval(iv); timers.current.forEach(clearTimeout); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { if (phase === 'pick') firstBtn.current?.focus({ preventScroll: true }); }, [phase]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (phase === 'pick') finish(null); else if (phase === 'enc' || phase === 'dec') toPick(); }
      if (phase === 'pick' && ['1', '2', '3'].includes(e.key)) finish(choices[Number(e.key) - 1].id);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  // the portrait: ECB cipher blocks -> decrypted person
  useEffect(() => {
    const el = cv.current; if (!el) return;
    const ctx = el.getContext('2d'); if (!ctx) return;
    const G = 46;
    let raf = 0, lv: number[] = [], alpha: number[] = [];
    const img = new Image();
    // ECB: equal plaintext blocks encrypt to equal ciphertext, so each brightness level gets one fixed noise tile
    let seed = 11;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const pal = [[10, 18, 38], [26, 46, 92], [60, 104, 190], [110, 170, 255], [190, 226, 255], [240, 248, 255]];
    const tiles: HTMLCanvasElement[] = [];
    for (let L = 0; L < 6; L++) {
      const t = document.createElement('canvas'); t.width = 4; t.height = 4;
      const x = t.getContext('2d'); if (!x) continue;
      for (let i = 0; i < 16; i++) {
        const b = L === 0 ? pal[rnd() < 0.6 ? 0 : 1] : pal[Math.max(1, Math.min(5, L - 1 + Math.floor(rnd() * 2.2)))];
        const j = (rnd() - 0.5) * 36;
        x.fillStyle = `rgb(${b[0] + j | 0},${b[1] + j | 0},${b[2] + j | 0})`; x.fillRect(i % 4, i >> 2, 1, 1);
      }
      tiles.push(t);
    }
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = G; c.height = G;
      const x = c.getContext('2d', { willReadFrequently: true }); if (!x) return;
      x.drawImage(img, 0, 0, G, G); const a = x.getImageData(0, 0, G, G).data;
      lv = []; alpha = [];
      for (let i = 0; i < G * G; i++) {
        const al = a[i * 4 + 3] / 255, l = (a[i * 4] * 0.3 + a[i * 4 + 1] * 0.55 + a[i * 4 + 2] * 0.15) / 255;
        alpha.push(al);
        lv.push(al < 0.45 ? 0 : 1 + Math.min(4, Math.floor(Math.pow(l, 0.75) * 4.8)));
      }
      st.current.born = performance.now();
    };
    img.src = mask;
    let w = 0, h = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, window.devicePixelRatio || 1); w = el.clientWidth; h = el.clientHeight; el.width = Math.round(w * dpr); el.height = Math.round(h * dpr); };
    size(); window.addEventListener('resize', size);
    const draw = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      if (lv.length) {
        const small = w < 700;
        const S = Math.min(w * (small ? 1.02 : 0.6), h * (small ? 0.6 : 0.84));
        const ox = (w - S) / 2, oy = small ? h * 0.07 : (h - S) / 2 - h * 0.05, b = S / G;
        const p = st.current.p, out = st.current.out ? Math.min(1, (now - st.current.out) / 650) : 0;
        const appear = Math.min(1, (now - st.current.born) / 500);
        const m = mouse.current, rr = S * 0.09;
        for (let r = 0; r < G; r++) for (let q = 0; q < G; q++) {
          const i = r * G + q, x0 = ox + q * b, y0 = oy + r * b;
          const order = (r + q * 0.25) / (G * 1.25);
          let plain = order < p;
          // hover re-encrypts the blocks under the cursor (a little life once it is decrypted)
          if (plain && p >= 1 && !out) { const dx = x0 + b / 2 - m.x, dy = y0 + b / 2 - m.y; if (dx * dx + dy * dy < rr * rr && ((i * 7 + Math.floor(now / 90)) % 3) !== 0) plain = false; }
          if (plain) {
            if (alpha[i] < 0.03) continue; // background is gone once decrypted
            const fade = r / G > 0.68 ? Math.max(0.06, 1 - (r / G - 0.68) / 0.3) : 1; // lower body fades so the name sits on calm ground
            ctx.globalAlpha = (1 - out) * Math.min(1, alpha[i] * 1.4) * fade;
            ctx.drawImage(img, (q / G) * img.width, (r / G) * img.height, img.width / G, img.height / G, x0 - (out ? (q - G / 2) * b * out * 0.6 : 0), y0 - (out ? (r - G / 2) * b * out * 0.6 : 0), b + 0.5, b + 0.5);
            if (p < 1 && p - order < 0.035) { ctx.globalAlpha = 0.6; ctx.fillStyle = '#9fe3ff'; ctx.fillRect(x0, y0, b, b); }
          } else {
            const t = tiles[lv[i]]; if (!t) continue;
            ctx.globalAlpha = appear * (1 - out) * (lv[i] === 0 ? 0.85 : 1);
            ctx.imageSmoothingEnabled = false; ctx.drawImage(t, x0, y0, b + 0.5, b + 0.5); ctx.imageSmoothingEnabled = true;
          }
        }
        // the sweep line while decrypting
        if (p > 0 && p < 1) {
          const y = oy + p * S * 1.05;
          const g = ctx.createLinearGradient(0, y - 60, 0, y);
          g.addColorStop(0, 'rgba(95,208,255,0)'); g.addColorStop(1, 'rgba(95,208,255,.28)');
          ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(ox - 10, y - 60, S + 20, 60);
          ctx.fillStyle = 'rgba(200,240,255,.95)'; ctx.fillRect(ox - 10, y, S + 20, 1.5);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, [mask]);

  // name: hex ciphertext that turns into letters as the sweep passes
  const nameAt = (word: string, offset: number) => word.split('').map((ch, i) => {
    const on = k >= 0.25 + ((offset + i) / (FIRST.length + LAST.length)) * 0.7;
    return <span key={i} className={on ? 'gx-ok' : 'gx-cy'}>{on ? ch : hex(offset + i)}</span>;
  });
  const status = phase === 'enc' ? 'portrait.enc · AES-256-ECB · pattern leak detected' : phase === 'dec' ? `re-keyed AES-256-GCM · decrypting ${Math.round(k * 100)}%` : phase === 'pick' ? 'identity verified · choose your clearance' : 'access granted';
  return (
    <div className={'gate g-' + phase + (startAtPick ? ' g-re' : '')} role="dialog" aria-modal="true" aria-label="Welcome to Siddharth Muragundla's portfolio"
      onPointerMove={e => { mouse.current = { x: e.clientX, y: e.clientY }; }} onPointerLeave={() => { mouse.current = { x: -1e4, y: -1e4 }; }}>
      <div className="gate-grid" aria-hidden="true" />
      <canvas ref={cv} className="gate-cv" aria-hidden="true" />
      <div className="gate-top">
        <span className="gate-id"><i />SECURE SESSION</span>
        <span className={'gate-st' + (phase === 'enc' ? ' warn' : phase === 'dec' ? '' : ' ok')} aria-live="polite">{status}</span>
        {phase !== 'granted' && phase !== 'out' && (
          <button className="gate-skip" onClick={() => (phase === 'pick' ? finish(null) : toPick())}>{phase === 'pick' ? 'Just browsing →' : 'Skip intro'}</button>
        )}
      </div>

      <div className="gate-name">
        <span className="sr">Siddharth Muragundla</span>
        <div className="gn-first" aria-hidden="true">{nameAt(FIRST, 0)}</div>
        <div className="gn-last" aria-hidden="true">{nameAt(LAST, FIRST.length)}</div>
        <div className="gn-role">Security Engineer · Pentest · SOC · Cloud</div>
      </div>

      {(phase === 'pick' || phase === 'granted' || phase === 'out') && (
        <div className="gate-pick">
          {phase === 'pick' ? (
            <>
              <h2>Choose your clearance</h2>
              <p>The site opens where you&apos;ll want to start.</p>
              <div className="gp-cards">
                {choices.map((c, i) => (
                  <button key={c.id} ref={i === 0 ? firstBtn : undefined} className="gp-card" onClick={() => finish(c.id)}>
                    <span className="gp-ic" aria-hidden="true">{c.icon}</span>
                    <span className="gp-t"><b>{c.title}</b><small>{c.sub}</small></span>
                    <kbd aria-hidden="true">{i + 1}</kbd>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="gp-ok" role="status">
              <span className="gp-badge"><svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg></span>
              <b>ACCESS GRANTED</b>
              {picked && <small>Clearance · {clearanceLabel[picked]}</small>}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
