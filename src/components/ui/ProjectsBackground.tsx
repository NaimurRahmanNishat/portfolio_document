// src/components/ui/ProjectsBackground.tsx
'use client';
import { useEffect, useRef } from 'react';

type RGB = [number, number, number];

interface Props {
  speed?: number;
}

interface Streak {
  a: number;
  r: number;
  z: number;
  alpha: number;
  w: number;
  bucket: number;
}

type ObjType = 'panel' | 'cube' | 'octa';

interface Obj {
  type: ObjType;
  a: number;
  r: number;
  z: number;
  S: number;
  seed: number;
  dir: number;
  spin1: number;
  spin2: number;
  hue: number;
}

const PALETTE: RGB[] = [
  [34, 211, 238],
  [167, 139, 250],
  [244, 114, 182],
];

const paletteAt = (u: number): string => {
  const n = PALETTE.length;
  const x = ((u % n) + n) % n;
  const i = Math.floor(x);
  const f = x - i;
  const a = PALETTE[i];
  const b = PALETTE[(i + 1) % n];
  return `rgb(${(a[0] + (b[0] - a[0]) * f) | 0},${(a[1] + (b[1] - a[1]) * f) | 0},${
    (a[2] + (b[2] - a[2]) * f) | 0
  })`;
};

const STREAK_COLORS = ['rgb(207,250,254)', 'rgb(224,242,254)', 'rgb(237,233,254)', 'rgb(224,242,254)'];

const makeSprite = (c: RGB) => {
  const el = document.createElement('canvas');
  el.width = el.height = 128;
  const g = el.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},1)`);
  grad.addColorStop(0.35, `rgba(${c[0]},${c[1]},${c[2]},0.3)`);
  grad.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return el;
};

const NEAR = 60;
const FAR = 4800;
const TUNNEL_R = 520;
const axisX = (zw: number) => Math.sin(zw * 0.0011) * 240 + Math.sin(zw * 0.0027 + 1.3) * 90;
const axisY = (zw: number) => Math.cos(zw * 0.0009 + 0.7) * 170 + Math.sin(zw * 0.002) * 60;

const depthAlpha = (z: number) => {
  const far = Math.max(0, 1 - z / FAR);
  const near = Math.min(1, Math.max(0, (z - NEAR) / 320));
  return Math.pow(far, 1.3) * near;
};

const CUBE_VERTS: [number, number, number][] = [];
for (let i = 0; i < 8; i++) CUBE_VERTS.push([i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]);
const CUBE_EDGES: [number, number][] = [];
for (let i = 0; i < 8; i++) for (const bit of [1, 2, 4]) if (!(i & bit)) CUBE_EDGES.push([i, i | bit]);

const OCTA_VERTS: [number, number, number][] = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
];
const OCTA_EDGES: [number, number][] = [];
for (let i = 0; i < 6; i++) for (let j = i + 1; j < 6; j++) if (i >> 1 !== j >> 1) OCTA_EDGES.push([i, j]);

const PANEL_SEGS: [number, number, number, number][] = [
  [-1.6, -1, 1.6, -1],
  [1.6, -1, 1.6, 1],
  [1.6, 1, -1.6, 1],
  [-1.6, 1, -1.6, -1],
  [-1.6, -0.6, 1.6, -0.6],
  [-1.35, -0.8, -0.7, -0.8],
  [-1.35, -0.2, 0.2, -0.2],
  [-1.35, 0.15, -0.2, 0.15],
  [-1.35, 0.5, 0.1, 0.5],
  [0.55, -0.15, 1.35, -0.15],
  [1.35, -0.15, 1.35, 0.75],
  [1.35, 0.75, 0.55, 0.75],
  [0.55, 0.75, 0.55, -0.15],
];

const ProjectsBackground = ({ speed = 1 }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let raf = 0;
    let time = 0;
    let travel = 0;
    let last = performance.now();
    const mouse = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };

    const sprites = [makeSprite([34, 211, 238]), makeSprite([167, 139, 250]), makeSprite([244, 114, 182])];

    const STREAKS = isMobile ? 380 : 760;
    const streaks: Streak[] = Array.from({ length: STREAKS }, () => ({
      a: Math.random() * Math.PI * 2,
      r: 80 + Math.random() * 640,
      z: NEAR + Math.random() * (FAR - NEAR),
      alpha: 0.3 + Math.random() * 0.6,
      w: 0.6 + Math.random() * 1.1,
      bucket: Math.floor(Math.random() * STREAK_COLORS.length),
    }));
    streaks.sort((a, b) => a.bucket - b.bucket);

    const makeObj = (type: ObjType, spread: boolean): Obj => ({
      type,
      a: Math.random() * Math.PI * 2,
      r: 170 + Math.random() * 260,
      z: spread ? FAR * (0.15 + Math.random() * 0.85) : FAR * (0.9 + Math.random() * 0.1),
      S: type === 'panel' ? 70 + Math.random() * 40 : type === 'cube' ? 40 + Math.random() * 30 : 45 + Math.random() * 30,
      seed: Math.random() * 10,
      dir: Math.random() < 0.5 ? 1 : -1,
      spin1: 0.2 + Math.random() * 0.5,
      spin2: 0.15 + Math.random() * 0.4,
      hue: Math.random() * 3,
    });
    const objs: Obj[] = [];
    const counts: [ObjType, number][] = isMobile
      ? [
          ['panel', 4],
          ['cube', 3],
          ['octa', 2],
        ]
      : [
          ['panel', 6],
          ['cube', 5],
          ['octa', 3],
        ];
    counts.forEach(([t, n]) => {
      for (let i = 0; i < n; i++) objs.push(makeObj(t, true));
    });

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    const onLeave = () => {
      mouse.x = 0;
      mouse.y = 0;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseleave', onLeave);

    const V = { fEff: 800, cx: 0, cy: 0, cR: 1, sR: 0, camX: 0, camY: 0, baseAx: 0, baseAy: 0 };
    const A = new Float32Array(3);
    const B = new Float32Array(3);
    const T = new Float32Array(3);

    const proj = (X: number, Y: number, z: number, out: Float32Array) => {
      const zw = z + travel;
      const xr = X + axisX(zw) - V.baseAx - V.camX;
      const yr = Y + axisY(zw) - V.baseAy - V.camY;
      const k = V.fEff / z;
      const sx = xr * k;
      const sy = yr * k;
      out[0] = V.cx + sx * V.cR - sy * V.sR;
      out[1] = V.cy + sx * V.sR + sy * V.cR;
      out[2] = k;
    };

    const rot = (x: number, y: number, z: number, ay: number, ax: number): [number, number, number] => {
      const cy_ = Math.cos(ay);
      const sy_ = Math.sin(ay);
      const x1 = x * cy_ + z * sy_;
      const z1 = -x * sy_ + z * cy_;
      const cx_ = Math.cos(ax);
      const sx_ = Math.sin(ax);
      return [x1, y * cx_ - z1 * sx_, y * sx_ + z1 * cx_];
    };

    const G = isMobile ? 16 : 22;
    const spacing = (FAR - NEAR) / G;
    const GX = new Float32Array((G + 1) * 6);
    const GY = new Float32Array((G + 1) * 6);
    const GA = new Float32Array(G + 1);
    const GV = new Uint8Array(G + 1);
    const GC: string[] = new Array(G + 1).fill('');

    const render = (now: number) => {
      const dtRaw = (now - last) / 1000;
      last = now;
      const dt = reduceMotion ? 0 : Math.min(0.05, dtRaw);
      time += dt;

      const phase = time % 9;
      const surge = !reduceMotion && phase < 2 ? Math.pow(Math.sin((Math.PI * phase) / 2), 2) : 0;
      const spd = (420 + surge * 1500) * speed;
      travel += spd * dt;

      cur.x += (mouse.x - cur.x) * 0.04;
      cur.y += (mouse.y - cur.y) * 0.04;

      V.cx = w / 2;
      V.cy = h / 2;
      V.fEff = Math.max(w, h) * 0.55 * (1 + surge * 0.12);
      V.camX = cur.x * 320;
      V.camY = cur.y * 220;
      const roll = cur.x * 0.12 + Math.sin(time * 0.2) * 0.04;
      V.cR = Math.cos(roll);
      V.sR = Math.sin(roll);
      V.baseAx = axisX(travel);
      V.baseAy = axisY(travel);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      proj(0, 0, FAR * 0.9, A);
      const gl = V.fEff * 0.9;
      ctx.globalAlpha = 0.07;
      ctx.drawImage(sprites[0], A[0] - gl / 2, A[1] - gl / 2, gl, gl);
      const gl2 = gl * 0.5;
      ctx.globalAlpha = 0.05;
      ctx.drawImage(sprites[1], A[0] - gl2 / 2, A[1] - gl2 / 2, gl2, gl2);

      const streakLen = 30 + spd * 0.07;
      let lastBucket = -1;
      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        s.z -= spd * dt;
        if (s.z < NEAR) {
          s.z = FAR * (0.7 + Math.random() * 0.3);
          s.a = Math.random() * Math.PI * 2;
          s.r = 80 + Math.random() * 640;
        }
        const al = depthAlpha(s.z) * s.alpha * 0.7;
        if (al < 0.01) continue;
        const X = Math.cos(s.a) * s.r;
        const Y = Math.sin(s.a) * s.r;
        proj(X, Y, s.z, A);
        proj(X, Y, s.z + streakLen, B);
        if (s.bucket !== lastBucket) {
          ctx.strokeStyle = STREAK_COLORS[s.bucket];
          lastBucket = s.bucket;
        }
        ctx.globalAlpha = al;
        ctx.lineWidth = s.w * Math.min(3, 400 / s.z + 0.6);
        ctx.beginPath();
        ctx.moveTo(A[0], A[1]);
        ctx.lineTo(B[0], B[1]);
        ctx.stroke();
      }

      const kBase = Math.floor(travel / spacing);
      const off = travel % spacing;
      for (let i = 0; i <= G; i++) {
        const z = NEAR + i * spacing - off;
        if (z < NEAR) {
          GV[i] = 0;
          continue;
        }
        GV[i] = 1;
        const k = i + kBase;
        const ang = k * 0.26 + time * 0.12;
        const rad = TUNNEL_R * (1 + 0.05 * Math.sin(k * 0.7 + time * 0.8));
        const al = depthAlpha(z);
        GA[i] = al;
        GC[i] = paletteAt(k * 0.12);

        ctx.strokeStyle = GC[i];
        ctx.fillStyle = GC[i];
        ctx.globalAlpha = al * 0.5;
        ctx.lineWidth = 1 + 160 / z;
        ctx.beginPath();
        for (let j = 0; j < 6; j++) {
          const a = ang + (j * Math.PI) / 3;
          proj(Math.cos(a) * rad, Math.sin(a) * rad, z, T);
          GX[i * 6 + j] = T[0];
          GY[i * 6 + j] = T[1];
          if (j === 0) ctx.moveTo(T[0], T[1]);
          else ctx.lineTo(T[0], T[1]);
        }
        ctx.closePath();
        ctx.stroke();

        const ds = 2 + 260 / z;
        for (let j = 0; j < 6; j++) {
          ctx.fillRect(GX[i * 6 + j] - ds / 2, GY[i * 6 + j] - ds / 2, ds, ds);
        }

        if (k % 2 === 0) {
          ctx.globalAlpha = al * 0.28;
          ctx.lineWidth = 0.8 + 80 / z;
          ctx.beginPath();
          for (let j = 0; j < 6; j++) {
            const a = -ang * 1.3 + (j * Math.PI) / 3;
            proj(Math.cos(a) * rad * 0.55, Math.sin(a) * rad * 0.55, z, T);
            if (j === 0) ctx.moveTo(T[0], T[1]);
            else ctx.lineTo(T[0], T[1]);
          }
          ctx.closePath();
          ctx.stroke();
        }
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < G; i++) {
        if (!GV[i] || !GV[i + 1]) continue;
        ctx.strokeStyle = GC[i];
        ctx.globalAlpha = Math.min(GA[i], GA[i + 1]) * 0.18;
        ctx.beginPath();
        for (let j = 0; j < 6; j++) {
          ctx.moveTo(GX[i * 6 + j], GY[i * 6 + j]);
          ctx.lineTo(GX[(i + 1) * 6 + j], GY[(i + 1) * 6 + j]);
        }
        ctx.stroke();
      }

      for (let n = 0; n < objs.length; n++) {
        const o = objs[n];
        o.z -= spd * dt;
        o.a += dt * 0.05 * o.dir;
        if (o.z < NEAR + o.S * 1.8) {
          Object.assign(o, makeObj(o.type, false));
        }
        const al = depthAlpha(o.z);
        if (al < 0.01) continue;

        const X0 = Math.cos(o.a) * o.r;
        const Y0 = Math.sin(o.a) * o.r;
        const col = paletteAt(o.hue + time * 0.05);
        const isPanel = o.type === 'panel';
        const ay = isPanel ? Math.sin(time * 0.5 + o.seed) * 0.8 : time * o.spin1 + o.seed;
        const ax = isPanel ? Math.sin(time * 0.4 + o.seed * 2) * 0.25 : time * o.spin2 + o.seed * 2;

        const toScreen = (lx: number, ly: number, lz: number, out: Float32Array) => {
          const r = rot(lx * o.S, ly * o.S, lz * o.S, ay, ax);
          proj(X0 + r[0], Y0 + r[1], Math.max(NEAR * 0.5, o.z + r[2]), out);
        };

        ctx.strokeStyle = col;
        ctx.fillStyle = col;
        ctx.lineWidth = 1.2 + 120 / o.z;
        ctx.beginPath();

        if (isPanel) {
          for (const sg of PANEL_SEGS) {
            toScreen(sg[0], sg[1], 0, A);
            toScreen(sg[2], sg[3], 0, B);
            ctx.moveTo(A[0], A[1]);
            ctx.lineTo(B[0], B[1]);
          }
          ctx.globalAlpha = al * 0.55;
          ctx.stroke();
          ctx.beginPath();
          const corners: [number, number][] = [
            [-1.6, -1],
            [1.6, -1],
            [1.6, 1],
            [-1.6, 1],
          ];
          corners.forEach((c, idx) => {
            toScreen(c[0], c[1], 0, A);
            if (idx === 0) ctx.moveTo(A[0], A[1]);
            else ctx.lineTo(A[0], A[1]);
          });
          ctx.closePath();
          ctx.globalAlpha = al * 0.04;
          ctx.fill();
        } else {
          const verts = o.type === 'cube' ? CUBE_VERTS : OCTA_VERTS;
          const edges = o.type === 'cube' ? CUBE_EDGES : OCTA_EDGES;
          const sc: [number, number][] = verts.map((v) => {
            toScreen(v[0], v[1], v[2], T);
            return [T[0], T[1]];
          });
          for (const e of edges) {
            ctx.moveTo(sc[e[0]][0], sc[e[0]][1]);
            ctx.lineTo(sc[e[1]][0], sc[e[1]][1]);
          }
          ctx.globalAlpha = al * 0.55;
          ctx.stroke();
        }

        toScreen(0, 0, 0, A);
        const gs = o.S * A[2] * 5;
        ctx.globalAlpha = al * 0.05;
        const spr = sprites[Math.floor(o.hue) % 3];
        ctx.drawImage(spr, A[0] - gs / 2, A[1] - gs / 2, gs, gs);
      }
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [speed]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#02050a]">
      <canvas ref={canvasRef} className="absolute inset-0 block" aria-hidden="true" />
      <div
        className="absolute inset-0 z-10"
        style={{
          background: 'radial-gradient(ellipse at center, rgba(2,5,10,0.2) 0%, rgba(2,5,10,0) 40%, rgba(2,5,10,0.88) 100%)',
        }}
      />
    </div>
  );
};

export default ProjectsBackground;
