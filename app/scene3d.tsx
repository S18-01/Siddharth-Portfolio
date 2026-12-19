'use client';

import { useEffect, useRef } from 'react';

// A tiny 3D engine on canvas 2D: perspective projection, depth sorting, glow,
// pointer parallax. No WebGL or libraries needed, so it runs under a strict CSP.
export type V3 = [number, number, number];
export type Node3 = { p: V3; r: number; c: string; label?: string; kind?: 'sphere' | 'box' | 'ring' | 'cyl' | 'hex' | 'pyr' | 'panel'; axis?: 'x' | 'y' | 'z' };
export type Flow = { path: number[]; color: string; speed: number; blockAt?: number; blockColor?: string; every: number; offset?: number };
export type SceneDef = { nodes: Node3[]; edges: [number, number][]; flows: Flow[]; spin: number; tilt: number; zoom: number; stars: number; sway?: number };

type Proj = { x: number; y: number; s: number; z: number };

function rot([x, y, z]: V3, ay: number, ax: number): V3 {
  const cy = Math.cos(ay), sy = Math.sin(ay);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
  const cx = Math.cos(ax), sx = Math.sin(ax);
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
}

export function Scene3D({ def, accent }: { def: SceneDef; accent: string }) {
  const cv = useRef<HTMLCanvasElement>(null);
  // user camera: drag to rotate, pinch or scroll to zoom (shared with the on-screen buttons)
  const cam = useRef({ yaw: 0, pitch: 0, zoom: 1 });
  useEffect(() => {
    const c = cv.current!;
    const x = c.getContext('2d')!;
    const cs = getComputedStyle(c), tok = (k: string, d: string) => cs.getPropertyValue(k).trim() || d;
    const STAR = tok('--s3-star', '#c9d6ee'), LABEL = tok('--s3-label', '#dbe6f7'), CORE = tok('--s3-core', 'rgba(6,10,20,.9)'), PKT = tok('--s3-pkt', '#fff'), GRID = +tok('--s3-grid', '0.16');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, t0 = performance.now();
    let px = 0, py = 0, tx = 0, ty = 0;
    const stars: V3[] = Array.from({ length: def.stars }, (_, i) => {
      const a = i * 2.399963, r = 260 + ((i * 97) % 300), yy = ((i * 53) % 400) - 200;
      return [Math.cos(a) * r, yy, Math.sin(a) * r];
    });
    // fit the scene's full rotation inside the frame, whatever its size
    const maxR = Math.max(...def.nodes.map(n => Math.max(Math.hypot(n.p[0], n.p[2]) + (n.kind === 'ring' ? n.r * 0.6 : n.r), Math.abs(n.p[1]) * 1.45 + n.r)), 120);
    let fit = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      const b = c.getBoundingClientRect();
      w = b.width; h = b.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      fit = Math.min(w * 0.5, h * 0.62) * 1.36 / maxR; // 1.36 offsets the 0.67 perspective factor at the centre
    };
    const onMove = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      tx = ((e.clientX - b.left) / b.width - 0.5) * 2;
      ty = ((e.clientY - b.top) / b.height - 0.5) * 2;
    };
    const project = (p: V3, ay: number, ax: number): Proj => {
      const [X, Y, Z] = rot(p, ay, ax);
      const f = 520 / (520 + Z + 260);
      const s = f * def.zoom * fit * cam.current.zoom;
      return { x: w / 2 + X * s, y: h / 2 + Y * s, s, z: Z };
    };
    const glow = (X: number, Y: number, r: number, col: string, a: number) => {
      const g = x.createRadialGradient(X, Y, 0, X, Y, r);
      g.addColorStop(0, col); g.addColorStop(1, 'transparent');
      x.globalAlpha = a; x.fillStyle = g; x.beginPath(); x.arc(X, Y, r, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
    };

    const frame = (now: number) => {
      const t = reduce ? 4 : (now - t0) / 1000;
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      const ay = (def.sway ? Math.sin(t * 0.35) * def.sway : t * def.spin) + px * 0.25 + cam.current.yaw, ax = def.tilt + py * 0.12 + cam.current.pitch;
      x.clearRect(0, 0, w, h);

      for (const s of stars) {
        const q = project(s, ay * 0.4, ax);
        x.globalAlpha = Math.max(0.05, Math.min(0.5, 0.5 - q.z / 900));
        x.fillStyle = STAR; x.fillRect(q.x, q.y, 1.2, 1.2);
      }
      x.globalAlpha = 1;

      // perspective floor grid: gives the scene depth
      x.lineWidth = 1;
      for (let k = -5; k <= 5; k++) {
        for (const [A, B] of [[[k * 64, 190, -320], [k * 64, 190, 320]], [[-320, 190, k * 64], [320, 190, k * 64]]] as [V3, V3][]) {
          const a1 = project(A, ay, ax), b1 = project(B, ay, ax);
          const gr = x.createLinearGradient(a1.x, a1.y, b1.x, b1.y);
          gr.addColorStop(0, 'transparent'); gr.addColorStop(0.5, accent); gr.addColorStop(1, 'transparent');
          x.strokeStyle = gr; x.globalAlpha = GRID; x.beginPath(); x.moveTo(a1.x, a1.y); x.lineTo(b1.x, b1.y); x.stroke();
        }
      }
      x.globalAlpha = 1;
      const P = def.nodes.map(n => project(n.p, ay, ax));
      // edges, back to front
      const es = def.edges.map(([a, b]) => ({ a, b, z: (P[a].z + P[b].z) / 2 })).sort((m, n) => n.z - m.z);
      for (const e of es) {
        const A = P[e.a], B = P[e.b];
        const gr = x.createLinearGradient(A.x, A.y, B.x, B.y);
        gr.addColorStop(0, def.nodes[e.a].c); gr.addColorStop(1, def.nodes[e.b].c);
        x.strokeStyle = gr; x.globalAlpha = Math.max(0.12, 0.45 - e.z / 900); x.lineWidth = 1.2;
        x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.stroke();
      }
      x.globalAlpha = 1;

      // nodes
      const order = P.map((q, i) => ({ q, i })).sort((m, n) => n.q.z - m.q.z);
      const labels: { t: string; x: number; y: number; a: number; z: number }[] = [];
      for (const { q, i } of order) {
        const n = def.nodes[i];
        const R = n.r * q.s;
        const depthA = Math.max(0.35, Math.min(1, 0.9 - q.z / 700));
        if (n.kind === 'ring') {
          const seg = 64;
          x.lineWidth = 2; x.strokeStyle = n.c; x.globalAlpha = depthA;
          x.beginPath();
          for (let k = 0; k <= seg; k++) {
            const a = (k / seg) * Math.PI * 2;
            const off: V3 = n.axis === 'z' ? [Math.cos(a) * n.r, Math.sin(a) * n.r, 0] : n.axis === 'x' ? [0, Math.cos(a) * n.r, Math.sin(a) * n.r] : [Math.cos(a) * n.r, 0, Math.sin(a) * n.r];
            const pp = project([n.p[0] + off[0], n.p[1] + off[1], n.p[2] + off[2]], ay, ax);
            if (k) x.lineTo(pp.x, pp.y); else x.moveTo(pp.x, pp.y);
          }
          x.stroke(); x.globalAlpha = 1;
          glow(q.x, q.y, R * 1.3, n.c, 0.12 * depthA);
        } else if (n.kind === 'cyl' || n.kind === 'hex' || n.kind === 'pyr' || n.kind === 'panel') {
          // wireframe solids: database cylinder, hexagon shield, attacker pyramid, flat screen panel
          const s = n.r, c = n.p, V: V3[] = [], E: [number, number][] = [];
          if (n.kind === 'cyl' || n.kind === 'hex') {
            const seg = n.kind === 'cyl' ? 20 : 6, hh = n.kind === 'cyl' ? s * 0.9 : s * 0.42, rr = n.kind === 'cyl' ? s * 0.8 : s;
            for (const yy of [-hh, hh]) for (let k = 0; k < seg; k++) { const a = (k / seg) * Math.PI * 2 + (n.kind === 'hex' ? Math.PI / 6 : 0); V.push([c[0] + Math.cos(a) * rr, c[1] + yy, c[2] + Math.sin(a) * rr]); }
            for (let k = 0; k < seg; k++) { E.push([k, (k + 1) % seg]); E.push([seg + k, seg + (k + 1) % seg]); if (n.kind === 'hex' || k % 5 === 0) E.push([k, seg + k]); }
            if (n.kind === 'cyl') { const yy = 0; for (let k = 0; k < seg; k++) { const a = (k / seg) * Math.PI * 2; V.push([c[0] + Math.cos(a) * rr, c[1] + yy, c[2] + Math.sin(a) * rr]); } for (let k = 0; k < seg; k++) E.push([2 * seg + k, 2 * seg + (k + 1) % seg]); }
          } else if (n.kind === 'pyr') {
            V.push([c[0], c[1] - s * 1.2, c[2]]);
            for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push([c[0] + a * s, c[1] + s * 0.7, c[2] + d * s]);
            E.push([0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]);
          } else {
            const wdt = s * 1.6, hgt = s;
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) V.push([c[0] + a * wdt, c[1] + b * hgt, c[2]]);
            E.push([0, 1], [1, 2], [2, 3], [3, 0]);
            for (let k = 1; k < 4; k++) { const yy = -hgt + (2 * hgt * k) / 4; V.push([c[0] - wdt * 0.8, c[1] + yy, c[2]], [c[0] + wdt * (k === 2 ? 0.2 : 0.6), c[1] + yy, c[2]]); E.push([V.length - 2, V.length - 1]); }
          }
          const vp = V.map(p => project(p, ay, ax));
          glow(q.x, q.y, R * 2.2, n.c, 0.22 * depthA);
          x.strokeStyle = n.c; x.lineWidth = 1.6; x.globalAlpha = depthA;
          x.beginPath(); for (const [a, b] of E) { x.moveTo(vp[a].x, vp[a].y); x.lineTo(vp[b].x, vp[b].y); } x.stroke();
          if (n.kind === 'panel' || n.kind === 'pyr') { x.globalAlpha = 0.13 * depthA; x.fillStyle = n.c; x.beginPath(); const f = n.kind === 'panel' ? [0, 1, 2, 3] : [1, 2, 3, 4]; f.forEach((k, i) => i ? x.lineTo(vp[k].x, vp[k].y) : x.moveTo(vp[k].x, vp[k].y)); x.closePath(); x.fill(); }
          x.globalAlpha = 1;
        } else if (n.kind === 'box') {
          const s = n.r;
          const v: V3[] = [];
          for (const a of [-1, 1]) for (const b of [-1, 1]) for (const d of [-1, 1]) v.push([n.p[0] + a * s, n.p[1] + b * s, n.p[2] + d * s]);
          const vp = v.map(p => project(p, ay, ax));
          const E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
          glow(q.x, q.y, R * 2.2, n.c, 0.22 * depthA);
          x.strokeStyle = n.c; x.lineWidth = 1.6; x.globalAlpha = depthA;
          x.beginPath(); for (const [a, b] of E) { x.moveTo(vp[a].x, vp[a].y); x.lineTo(vp[b].x, vp[b].y); } x.stroke();
          x.globalAlpha = 0.12 * depthA; x.fillStyle = n.c;
          x.beginPath(); x.moveTo(vp[1].x, vp[1].y); x.lineTo(vp[3].x, vp[3].y); x.lineTo(vp[7].x, vp[7].y); x.lineTo(vp[5].x, vp[5].y); x.closePath(); x.fill();
          x.globalAlpha = 1;
        } else {
          glow(q.x, q.y, R * 2.6, n.c, 0.35 * depthA);
          const g = x.createRadialGradient(q.x - R * 0.35, q.y - R * 0.35, R * 0.1, q.x, q.y, R);
          g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, n.c); g.addColorStop(1, CORE);
          x.globalAlpha = depthA; x.fillStyle = g; x.beginPath(); x.arc(q.x, q.y, R, 0, Math.PI * 2); x.fill(); x.globalAlpha = 1;
        }
        if (n.label && w > 220) labels.push({ t: n.label, x: q.x, y: q.y + R + (w > 420 ? 16 : 13), a: Math.min(1, depthA + 0.25), z: q.z });
      }
      // labels last, nearest first, skipping any that would overlap one already placed
      x.font = tok('--s3-font', '600 11px ui-monospace, SFMono-Regular, Menlo, monospace'); x.textAlign = 'center';
      const placed: [number, number, number, number][] = [];
      for (const L of labels.sort((m, n) => m.z - n.z)) {
        const tw = x.measureText(L.t).width, bx = [L.x - tw / 2 - 3, L.y - 10, L.x + tw / 2 + 3, L.y + 3] as [number, number, number, number];
        if (placed.some(p => bx[0] < p[2] && bx[2] > p[0] && bx[1] < p[3] && bx[3] > p[1])) continue;
        placed.push(bx);
        x.globalAlpha = L.a; x.lineWidth = 3; x.strokeStyle = 'rgba(4,8,16,.85)'; x.lineJoin = 'round'; x.strokeText(L.t, L.x, L.y);
        x.fillStyle = LABEL; x.fillText(L.t, L.x, L.y); x.globalAlpha = 1;
      }

      // flows: packets moving along paths, some stopped at a blocking node
      for (const f of def.flows) {
        for (let k = 0; k < 3; k++) {
          const ph = ((t * f.speed + (f.offset ?? 0) + k / 3) % 1 + 1) % 1;
          const segs = f.path.length - 1;
          const pos = ph * segs;
          const si = Math.floor(pos), fr = pos - si;
          const blocked = f.blockAt !== undefined && si >= f.blockAt;
          const sIdx = blocked ? f.blockAt! - 1 : si;
          const frac = blocked ? 1 : fr;
          const A = def.nodes[f.path[sIdx]].p, B = def.nodes[f.path[Math.min(sIdx + 1, segs)]].p;
          const p: V3 = [A[0] + (B[0] - A[0]) * frac, A[1] + (B[1] - A[1]) * frac, A[2] + (B[2] - A[2]) * frac];
          const q = project(p, ay, ax);
          if (blocked) {
            const burst = (pos - f.blockAt!) / (segs - f.blockAt! + 1e-6);
            if (burst < 0.5) glow(q.x, q.y, (6 + burst * 50) * q.s, f.blockColor ?? '#ff5d5d', 0.9 - burst * 1.6);
            continue;
          }
          glow(q.x, q.y, 14 * q.s, f.color, 0.9);
          x.fillStyle = PKT; x.beginPath(); x.arc(q.x, q.y, 2.2 * q.s, 0, Math.PI * 2); x.fill();
        }
      }
      if (!reduce && visible) raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(resize); ro.observe(c);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) raf = requestAnimationFrame(frame);
    });
    io.observe(c);
    window.addEventListener('pointermove', onMove, { passive: true });
    // drag to rotate (mouse, trackpad click-drag, one finger); pinch or scroll to zoom
    const pts = new Map<number, { x: number; y: number }>();
    let pinch = 0, active = false;
    const clampZ = (z: number) => Math.max(0.45, Math.min(2.8, z));
    const down = (e: PointerEvent) => { active = true; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); c.setPointerCapture(e.pointerId); c.classList.add('drag'); };
    const move = (e: PointerEvent) => {
      const p0 = pts.get(e.pointerId); if (!p0) return;
      if (pts.size === 1) { cam.current.yaw += (e.clientX - p0.x) * 0.009; cam.current.pitch = Math.max(-1.1, Math.min(1.1, cam.current.pitch + (e.clientY - p0.y) * 0.006)); }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) cam.current.zoom = clampZ(cam.current.zoom * d / pinch); pinch = d; }
    };
    const up = (e: PointerEvent) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) c.classList.remove('drag'); };
    const wheel = (e: WheelEvent) => {
      // a trackpad pinch arrives as ctrl + wheel; plain scrolling zooms once the scene has been clicked
      if (!e.ctrlKey && !active) return;
      e.preventDefault();
      cam.current.zoom = clampZ(cam.current.zoom * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)));
    };
    const leave = () => { active = false; };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
    c.addEventListener('wheel', wheel, { passive: false }); c.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove);
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up);
      c.removeEventListener('wheel', wheel); c.removeEventListener('pointerleave', leave);
    };
  }, [def, accent]);
  const zoomBy = (k: number) => { cam.current.zoom = Math.max(0.45, Math.min(2.8, cam.current.zoom * k)); };
  return (
    <>
      <canvas ref={cv} className="scene3d" aria-label="3D view: drag to rotate, pinch or scroll to zoom" role="img" />
      <div className="s3-ctl">
        <span className="s3-hint">drag to rotate · pinch to zoom</span>
        <button type="button" aria-label="Zoom in" onClick={() => zoomBy(1.2)}>+</button>
        <button type="button" aria-label="Zoom out" onClick={() => zoomBy(1 / 1.2)}>−</button>
        <button type="button" aria-label="Reset view" onClick={() => { cam.current = { yaw: 0, pitch: 0, zoom: 1 }; }}>⟲</button>
      </div>
    </>
  );
}
