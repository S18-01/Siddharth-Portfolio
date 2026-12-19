'use client';
import { useEffect, useRef, useState } from 'react';
import type React from 'react';
import { createPortal } from 'react-dom';

// laptop screen in the video frame (fractions of width / height)
const SCR = { x0: 0.4286, x1: 0.5396, y0: 0.4333, y1: 0.5472 };
const VW = 16, VH = 9;
// zoom into the laptop as he says "let's explore my portfolio"
const ZOOM_AT = 29.0;

export function IntroVideo({ start, onDone, replay = false }: { start: boolean; onDone: () => void; replay?: boolean }) {
  const [show, setShow] = useState(false);
  const [muted, setMuted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [rate, setRate] = useState(1);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(30);
  const [phase, setPhase] = useState<'play' | 'zoom' | 'gone'>('play');
  const vid = useRef<HTMLVideoElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const gone = useRef(false);

  useEffect(() => {
    if (replay || document.documentElement.dataset.intro) setShow(true); else onDone();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!show || !start) return;
    window.scrollTo(0, 0);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const v = vid.current;
    if (v) {
      v.src = window.innerWidth >= 900 && window.innerHeight >= 600 ? '/intro/intro.mp4' : '/intro/intro-720.mp4';
      v.muted = false;
      v.play().catch(() => { v.muted = true; setMuted(true); v.play().catch(() => finish(true)); });
    }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') finish(true); };
    window.addEventListener('keydown', key);
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', key); };
  }, [show, start]); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = (quick = false) => {
    if (done.current) return;
    done.current = true;
    const f = frame.current, root = wrap.current, main = document.querySelector('main');
    if (!f || !root) { close(); return; }
    // The live site opens *inside* the laptop screen and grows with the zoom: one opening, no picture, no double.
    const vw = window.innerWidth, vh = window.innerHeight;
    const r = f.getBoundingClientRect();
    const sx0 = r.width * SCR.x0, sy0 = r.height * SCR.y0, sw = r.width * (SCR.x1 - SCR.x0), sh = r.height * (SCR.y1 - SCR.y0);
    const S = Math.max(vw / sw, vh / sh) * 1.04;
    const ox = sx0 + sw / 2, oy = sy0 + sh / 2;              // zoom origin: laptop screen centre (frame coords)
    const dx = vw / 2 - (r.left + ox), dy = vh / 2 - (r.top + oy);
    const D = quick ? 900 : 1600;
    const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    f.style.transition = 'none';
    f.style.transformOrigin = `${ox}px ${oy}px`;
    delete document.documentElement.dataset.intro;            // site is drawn underneath now
    if (main) { main.style.height = '100vh'; main.style.overflow = 'hidden'; main.style.transformOrigin = '0 0'; main.style.willChange = 'transform'; }
    setPhase('zoom');
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / D), e = ease(p), k = 1 + (S - 1) * e;
      f.style.transform = `translate(${dx * e}px, ${dy * e}px) scale(${k})`;
      // where the laptop screen is on the viewport right now
      const cx = r.left + ox + dx * e, cy = r.top + oy + dy * e, hw = sw * k, hh = sh * k;
      const x0 = cx - hw / 2, y0 = cy - hh / 2, x1 = cx + hw / 2, y1 = cy + hh / 2;
      root.style.clipPath = `polygon(evenodd, 0 0, ${vw}px 0, ${vw}px ${vh}px, 0 ${vh}px, 0 0, ${x0}px ${y0}px, ${x0}px ${y1}px, ${x1}px ${y1}px, ${x1}px ${y0}px, ${x0}px ${y0}px)`;
      if (main) { const c = Math.min(1, Math.max(hw / vw, hh / vh)); main.style.transform = `translate(${cx - (vw / 2) * c}px, ${cy - (vh / 2) * c}px) scale(${c})`; }
      if (p < 1) { requestAnimationFrame(step); return; }
      if (main) { main.style.transform = ''; main.style.height = ''; main.style.overflow = ''; main.style.transformOrigin = ''; main.style.willChange = ''; }
      try { sessionStorage.setItem('sm-intro', '1'); } catch { /* storage unavailable */ }
      document.body.style.overflow = '';
      const v = vid.current;
      // let the last words finish playing while the site is already showing
      if (!quick && v && !v.ended && !v.paused) { gone.current = true; setPhase('gone'); setTimeout(close, 4000); }
      else close();
    };
    requestAnimationFrame(step);
  };
  const closed = useRef(false);
  const close = () => { if (closed.current) return; closed.current = true; const v = vid.current; if (v) v.pause(); setShow(false); onDone(); };
  const onTime = () => { const v = vid.current; if (!v) return; setCur(v.currentTime); if (v.currentTime >= ZOOM_AT) finish(false); };
  const toggle = () => { const v = vid.current; if (!v || done.current) return; if (v.paused) { v.play(); setPaused(false); } else { v.pause(); setPaused(true); } };
  const fmt = (t: number) => { const s = Math.max(0, Math.floor(t)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const seek = (e: React.PointerEvent<HTMLDivElement>) => { const v = vid.current; if (!v || done.current) return; const r = e.currentTarget.getBoundingClientRect(); const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)); v.currentTime = Math.min(x * dur, ZOOM_AT - 0.3); setCur(v.currentTime); };

  if (!show) return null;
  return createPortal(
    <div ref={wrap} className={'intro intro-' + phase} role="dialog" aria-label="Video introduction from Siddharth">
      <div className="intro-bg" aria-hidden="true" />
      <div className="intro-frame" ref={frame} style={{ aspectRatio: `${VW} / ${VH}` }}>
        <video ref={vid} onClick={toggle} poster="/intro/poster.jpg" playsInline preload="auto" onTimeUpdate={onTime} onLoadedMetadata={e => { const d = e.currentTarget.duration; if (isFinite(d) && d > 0) setDur(d); }} onEnded={() => { if (!done.current) finish(false); else if (gone.current) close(); }} />
      </div>
      {paused && phase === 'play' && <button className="intro-big" onClick={toggle} aria-label="Play intro"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg></button>}
      <div className="intro-ui" hidden={!start}>
        <div className="intro-time">
          <span className="it-t">{fmt(cur)}</span>
          <div className="it-bar" role="slider" aria-label="Intro video position" aria-valuemin={0} aria-valuemax={Math.round(dur)} aria-valuenow={Math.round(cur)} aria-valuetext={`${fmt(cur)} of ${fmt(dur)}`} tabIndex={0}
            onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); seek(e); }} onPointerMove={e => { if (e.buttons) seek(e); }}
            onKeyDown={e => { const v = vid.current; if (!v || done.current) return; if (e.key === 'ArrowRight') v.currentTime = Math.min(v.currentTime + 5, ZOOM_AT - 0.3); if (e.key === 'ArrowLeft') v.currentTime = Math.max(v.currentTime - 5, 0); }}>
            <i style={{ width: `${Math.min(100, (cur / dur) * 100)}%` }} />
          </div>
          <span className="it-t it-d">{fmt(dur)}</span>
        </div>
        {muted && <button className="intro-sound" onClick={() => { const v = vid.current; if (v) { v.muted = false; v.currentTime = 0; v.play(); } setMuted(false); }}><span aria-hidden="true">🔊</span> Tap for sound</button>}
        <button className="intro-ctl" aria-label={paused ? 'Play intro' : 'Pause intro'} onClick={toggle}>
          {paused ? <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5v14l12-7z" /></svg> : <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>}
          {paused ? 'Play' : 'Pause'}
        </button>
        <button className="intro-ctl" aria-label={`Playback speed ${rate}x, tap to change`} onClick={() => { const v = vid.current; const next = rate === 1 ? 1.5 : rate === 1.5 ? 2 : 1; if (v) v.playbackRate = next; setRate(next); }}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 19l9-7-9-7v14zM2 19l9-7-9-7v14z" /></svg>
          {rate}x
        </button>
        <button className="intro-skip" onClick={() => finish(true)}>Skip intro <span aria-hidden="true">→</span></button>
      </div>
    </div>,
    document.body,
  );
}
