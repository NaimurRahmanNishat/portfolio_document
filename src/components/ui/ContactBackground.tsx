// src/components/ui/ContactBackground.tsx
'use client';
import { useEffect, useRef } from 'react';

type V3 = [number, number, number];
type RGB = [number, number, number];

interface Pt {
  x: number;
  y: number;
  z: number; 
  s: number; 
}

interface Ring {
  radius: number;
  tx: number; 
  tz: number;
  dashed: boolean;
}

interface Satellite {
  ring: number;
  angle: number;
  speed: number;
  sprite: number;
}

interface Pulse {
  a: V3;
  b: V3;
  omega: number;
  t0: number;
  dur: number;
  color: string;
  sprite: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  tint: string;
}

interface Props {
  offsetX?: number;
}

const makeSprite = (c: RGB) => {
  const el = document.createElement('canvas');
  el.width = el.height = 64;
  const g = el.getContext('2d')!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},1)`);
  grad.addColorStop(0.3, `rgba(${c[0]},${c[1]},${c[2]},0.45)`);
  grad.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return el;
};

const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

const landNoise = (x: number, y: number, z: number) =>
  Math.sin(2.1 * x + 1.3 * y) +
  Math.sin(2.7 * y - 1.9 * z + 1.0) +
  Math.sin(3.1 * z + 1.7 * x - 0.7) +
  0.5 * Math.sin(5.3 * x + 4.1 * y + 3.3 * z);

const RINGS: Ring[] = [
  { radius: 1.4, tx: 1.05, tz: 0.25, dashed: false },
  { radius: 1.68, tx: -0.55, tz: 0.7, dashed: true },
  { radius: 1.98, tx: 0.3, tz: -0.95, dashed: false },
];

const PULSE_STYLES: { color: string; sprite: number }[] = [
  { color: 'rgb(244,114,182)', sprite: 1 }, 
  { color: 'rgb(167,139,250)', sprite: 2 }, 
  { color: 'rgb(52,211,153)', sprite: 3 }, 
];

const ContactBackground = ({ offsetX = 0 }: Props) => {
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
    const mouse = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };

    const sprites = [
      makeSprite([34, 211, 238]), 
      makeSprite([244, 114, 182]),
      makeSprite([167, 139, 250]),
      makeSprite([52, 211, 153]), 
      makeSprite([224, 242, 254]), 
    ];

    const TOTAL = isMobile ? 1900 : 3400;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const oceanPts: { v: V3; a: number; s: number }[] = [];
    const landPts: { v: V3; a: number; s: number }[] = [];
    const highPts: { v: V3; a: number; s: number }[] = [];

    for (let i = 0; i < TOTAL; i++) {
      const y = 1 - (2 * (i + 0.5)) / TOTAL;
      const rad = Math.sqrt(1 - y * y);
      const th = i * golden;
      const x = Math.cos(th) * rad;
      const z = Math.sin(th) * rad;
      const f = landNoise(x, y, z);
      if (f > 1.15) {
        highPts.push({ v: [x, y, z], a: 0.7 + Math.random() * 0.3, s: 1.9 });
      } else if (f > 0.35) {
        landPts.push({ v: [x, y, z], a: 0.5 + Math.random() * 0.4, s: 1.6 });
      } else {
        oceanPts.push({ v: [x, y, z], a: 0.16 + Math.random() * 0.12, s: 1.0 });
      }
    }
    const all = [...oceanPts, ...landPts, ...highPts];
    const N = all.length;
    const n0 = oceanPts.length;
    const n1 = n0 + landPts.length;
    const PX = new Float32Array(N);
    const PY = new Float32Array(N);
    const PZ = new Float32Array(N);
    const PA = new Float32Array(N);
    const PS = new Float32Array(N);
    all.forEach((p, i) => {
      PX[i] = p.v[0];
      PY[i] = p.v[1];
      PZ[i] = p.v[2];
      PA[i] = p.a;
      PS[i] = p.s;
    });

    const cities: V3[] = [];
    const pool = [...landPts, ...highPts];
    for (let i = 0; i < 16 && pool.length; i++) {
      const idx = Math.floor(Math.random() * pool.length);
      cities.push(pool[idx].v);
    }

    const graticule: V3[][] = [];
    for (let m = 0; m < 12; m++) {
      const lon = (m / 12) * Math.PI * 2;
      const line: V3[] = [];
      for (let k = 0; k <= 48; k++) {
        const lat = -Math.PI / 2 + (k / 48) * Math.PI;
        line.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
      }
      graticule.push(line);
    }
    [-60, -30, 0, 30, 60].forEach((deg) => {
      const lat = (deg * Math.PI) / 180;
      const line: V3[] = [];
      for (let k = 0; k <= 64; k++) {
        const lon = (k / 64) * Math.PI * 2;
        line.push([Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)]);
      }
      graticule.push(line);
    });

    const satellites: Satellite[] = [
      { ring: 0, angle: 0.4, speed: 0.34, sprite: 0 },
      { ring: 0, angle: 3.6, speed: 0.34, sprite: 4 },
      { ring: 1, angle: 1.9, speed: -0.24, sprite: 1 },
      { ring: 2, angle: 5.0, speed: 0.17, sprite: 3 },
      { ring: 2, angle: 2.2, speed: 0.17, sprite: 2 },
    ];

    const tints = ['#e0f2fe', '#cffafe', '#ede9fe', '#fce7f3'];
    const stars: Star[] = Array.from({ length: 200 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.8,
      tint: tints[Math.floor(Math.random() * tints.length)],
    }));

    const pulses: Pulse[] = [];
    let nextSpawn = 0.4;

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

    const FOV = 0.28;
    const F = { cYg: 1, sYg: 0, cY: 1, sY: 0, cT: 1, sT: 0, cR: 1, sR: 0, cx: 0, cy: 0, Rg: 100 };

    const proj = (x: number, y: number, z: number, globe: boolean): Pt => {
      const c = globe ? F.cYg : F.cY;
      const sn = globe ? F.sYg : F.sY;
      const x1 = x * c + z * sn;
      const z1 = -x * sn + z * c;
      const y2 = y * F.cT - z1 * F.sT;
      const z2 = y * F.sT + z1 * F.cT;
      const x3 = x1 * F.cR - y2 * F.sR;
      const y3 = x1 * F.sR + y2 * F.cR;
      const s = 1 / (1 + z2 * FOV);
      return { x: F.cx + x3 * s * F.Rg, y: F.cy + y3 * s * F.Rg, z: z2, s };
    };

    const ringPoint = (ring: Ring, ang: number): Pt => {
      const x = Math.cos(ang) * ring.radius;
      let y = 0;
      let z = Math.sin(ang) * ring.radius;
      const cx_ = Math.cos(ring.tx);
      const sx_ = Math.sin(ring.tx);
      const y1 = y * cx_ - z * sx_;
      const z1 = y * sx_ + z * cx_;
      y = y1;
      z = z1;
      const cz_ = Math.cos(ring.tz);
      const sz_ = Math.sin(ring.tz);
      const x2 = x * cz_ - y * sz_;
      const y2 = x * sz_ + y * cz_;
      return proj(x2, y2, z, false);
    };

    const strokePoly = (pts: Pt[], color: string, width: number, fa: number, ba: number) => {
      const front = new Path2D();
      const back = new Path2D();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const path = a.z + b.z < 0 ? front : back;
        path.moveTo(a.x, a.y);
        path.lineTo(b.x, b.y);
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.globalAlpha = ba;
      ctx.stroke(back);
      ctx.globalAlpha = fa;
      ctx.stroke(front);
    };

    const arcPoint = (A: V3, B: V3, omega: number, t: number): V3 => {
      const so = Math.sin(omega);
      const k1 = Math.sin((1 - t) * omega) / so;
      const k2 = Math.sin(t * omega) / so;
      const hgt = 1.003 + 0.4 * Math.sin(Math.PI * t) * Math.min(1, omega / 2);
      return [(A[0] * k1 + B[0] * k2) * hgt, (A[1] * k1 + B[1] * k2) * hgt, (A[2] * k1 + B[2] * k2) * hgt];
    };

    const spawnPulse = (time: number) => {
      if (cities.length < 2) return;
      for (let tries = 0; tries < 12; tries++) {
        const a = cities[Math.floor(Math.random() * cities.length)];
        const b = cities[Math.floor(Math.random() * cities.length)];
        const dot = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
        const omega = Math.acos(dot);
        if (omega > 0.9 && omega < 3.0) {
          const st = PULSE_STYLES[Math.floor(Math.random() * PULSE_STYLES.length)];
          pulses.push({
            a,
            b,
            omega,
            t0: time,
            dur: 2.6 + Math.random() * 1.2,
            color: st.color,
            sprite: st.sprite,
          });
          return;
        }
      }
    };

    const drawRipple = (P: V3, q: number, color: string) => {
      const ref: V3 = Math.abs(P[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
      const u = norm(cross(P, ref));
      const v = cross(P, u);
      const phi = q * 0.3;
      const cp = Math.cos(phi);
      const sp = Math.sin(phi);
      const pts: Pt[] = [];
      for (let k = 0; k <= 28; k++) {
        const ang = (k / 28) * Math.PI * 2;
        const ca = Math.cos(ang);
        const sa = Math.sin(ang);
        const q3 = norm([
          P[0] * cp + (u[0] * ca + v[0] * sa) * sp,
          P[1] * cp + (u[1] * ca + v[1] * sa) * sp,
          P[2] * cp + (u[2] * ca + v[2] * sa) * sp,
        ]);
        pts.push(proj(q3[0] * 1.004, q3[1] * 1.004, q3[2] * 1.004, true));
      }
      strokePoly(pts, color, 1.4, (1 - q) * 0.8, (1 - q) * 0.1);
    };

    const BASE_TILT = 0.4;
    const ROLL = 0.18;
    F.cR = Math.cos(ROLL);
    F.sR = Math.sin(ROLL);
    const start = performance.now();

    const render = (now: number) => {
      const time = reduceMotion ? 0 : (now - start) / 1000;

      cur.x += (mouse.x - cur.x) * 0.04;
      cur.y += (mouse.y - cur.y) * 0.04;

      const spin = reduceMotion ? 0.8 : time * 0.12;
      const yaw = cur.x * 0.5;
      const tilt = BASE_TILT + cur.y * 0.3 + Math.sin(time * 0.2) * 0.03;

      F.cY = Math.cos(yaw);
      F.sY = Math.sin(yaw);
      F.cYg = Math.cos(spin + yaw);
      F.sYg = Math.sin(spin + yaw);
      F.cT = Math.cos(tilt);
      F.sT = Math.sin(tilt);
      F.Rg = Math.min(h * 0.38, w * 0.42);
      F.cx = w * (0.5 + offsetX);
      F.cy = h * 0.5;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = s.tint;
        ctx.fillRect(s.x * w - cur.x * 16 * s.size, s.y * h - cur.y * 16 * s.size, s.size, s.size);
      }

      const glow = F.Rg * 3.4;
      ctx.globalAlpha = 0.22;
      ctx.drawImage(sprites[0], F.cx - glow / 2, F.cy - glow / 2, glow, glow);
      const glow2 = F.Rg * 5.2;
      ctx.globalAlpha = 0.07;
      ctx.drawImage(sprites[2], F.cx - glow2 / 2, F.cy - glow2 / 2, glow2, glow2);

      for (let g = 0; g < graticule.length; g++) {
        const pts = graticule[g].map((v) => proj(v[0], v[1], v[2], true));
        strokePoly(pts, 'rgb(34,211,238)', 0.8, 0.11, 0.035);
      }

      const cYg = F.cYg;
      const sYg = F.sYg;
      for (let i = 0; i < N; i++) {
        if (i === 0) ctx.fillStyle = 'rgb(59,110,200)';
        else if (i === n0) ctx.fillStyle = 'rgb(103,232,249)';
        else if (i === n1) ctx.fillStyle = 'rgb(110,231,183)';

        const x = PX[i];
        const y = PY[i];
        const z = PZ[i];
        const x1 = x * cYg + z * sYg;
        const z1 = -x * sYg + z * cYg;
        const y2 = y * F.cT - z1 * F.sT;
        const z2 = y * F.sT + z1 * F.cT;
        const x3 = x1 * F.cR - y2 * F.sR;
        const y3 = x1 * F.sR + y2 * F.cR;
        const s = 1 / (1 + z2 * FOV);
        const d = Math.min(1, Math.max(0, (1 - z2) * 0.5));
        const sz = PS[i] * s;
        ctx.globalAlpha = PA[i] * (0.1 + 0.9 * d * d);
        ctx.fillRect(F.cx + x3 * s * F.Rg - sz / 2, F.cy + y3 * s * F.Rg - sz / 2, sz, sz);
      }

      for (let i = 0; i < cities.length; i++) {
        const c = cities[i];
        const p = proj(c[0] * 1.004, c[1] * 1.004, c[2] * 1.004, true);
        const d = Math.min(1, Math.max(0, (1 - p.z) * 0.5));
        if (d < 0.4) continue;
        const blink = 0.7 + 0.3 * Math.sin(time * 2 + i * 1.7);
        const sz = 14 * p.s;
        ctx.globalAlpha = d * d * blink;
        ctx.drawImage(sprites[4], p.x - sz / 2, p.y - sz / 2, sz, sz);
      }

      if (!reduceMotion && time >= nextSpawn && pulses.length < 5) {
        spawnPulse(time);
        nextSpawn = time + 0.7 + Math.random() * 1.1;
      }
      for (let i = pulses.length - 1; i >= 0; i--) {
        const pl = pulses[i];
        const p = (time - pl.t0) / pl.dur;
        if (p > 1.6) {
          pulses.splice(i, 1);
          continue;
        }
        const tt = Math.min(1, p);
        const eased = tt * tt * (3 - 2 * tt);
        const fade = p < 1 ? 1 : Math.max(0, 1 - (p - 1) / 0.6);

        const full: Pt[] = [];
        for (let k = 0; k <= 36; k++) {
          const v = arcPoint(pl.a, pl.b, pl.omega, k / 36);
          full.push(proj(v[0], v[1], v[2], true));
        }
        strokePoly(full, pl.color, 1, 0.16 * fade, 0.04 * fade);

        if (p < 1.05) {
          const t1 = eased;
          const t0 = Math.max(0, t1 - 0.22);
          const seg: Pt[] = [];
          for (let k = 0; k <= 14; k++) {
            const v = arcPoint(pl.a, pl.b, pl.omega, t0 + ((t1 - t0) * k) / 14);
            seg.push(proj(v[0], v[1], v[2], true));
          }
          strokePoly(seg, pl.color, 2.2, 0.9 * fade, 0.25 * fade);

          const hv = arcPoint(pl.a, pl.b, pl.omega, t1);
          const hp = proj(hv[0], hv[1], hv[2], true);
          const hd = Math.min(1, Math.max(0.25, (1 - hp.z) * 0.5));
          const hs = 26 * hp.s;
          ctx.globalAlpha = hd * fade;
          ctx.drawImage(sprites[pl.sprite], hp.x - hs / 2, hp.y - hs / 2, hs, hs);
        }

        if (p < 0.5) drawRipple(pl.a, p / 0.5, pl.color);
        if (p > 1 && p < 1.6) drawRipple(pl.b, (p - 1) / 0.6, pl.color);
      }

      for (let r = 0; r < RINGS.length; r++) {
        const ring = RINGS[r];
        const pts: Pt[] = [];
        for (let k = 0; k <= 120; k++) pts.push(ringPoint(ring, (k / 120) * Math.PI * 2));
        ctx.setLineDash(ring.dashed ? [2, 7] : []);
        strokePoly(pts, 'rgb(125,211,252)', 1, 0.45, 0.12);
      }
      ctx.setLineDash([]);

      for (let i = 0; i < satellites.length; i++) {
        const sat = satellites[i];
        const ring = RINGS[sat.ring];
        const ang = sat.angle + time * sat.speed;
        const dir = sat.speed >= 0 ? 1 : -1;

        for (let k = 11; k >= 1; k--) {
          const tp = ringPoint(ring, ang - dir * k * 0.04);
          const td = Math.min(1, Math.max(0.15, (1 - tp.z) * 0.5));
          ctx.globalAlpha = (1 - k / 12) * 0.5 * td;
          ctx.fillStyle = 'rgb(186,230,253)';
          const ts = 2.2 * (1 - k / 14) * tp.s;
          ctx.fillRect(tp.x - ts / 2, tp.y - ts / 2, ts, ts);
        }

        const p = ringPoint(ring, ang);
        const d = Math.min(1, Math.max(0.2, (1 - p.z) * 0.5));
        const gs = 22 * p.s;
        ctx.globalAlpha = d;
        ctx.drawImage(sprites[sat.sprite], p.x - gs / 2, p.y - gs / 2, gs, gs);
        ctx.globalAlpha = d;
        ctx.fillStyle = '#ffffff';
        const cs = 2.6 * p.s;
        ctx.fillRect(p.x - cs / 2, p.y - cs / 2, cs, cs);
      }

      ctx.strokeStyle = 'rgb(103,232,249)';
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.35;
      ctx.beginPath();
      ctx.arc(F.cx, F.cy, F.Rg, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 8;
      ctx.globalAlpha = 0.05;
      ctx.stroke();

      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseleave', onLeave);
    };
  }, [offsetX]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#02050a]">
      <canvas ref={canvasRef} className="absolute inset-0 block" aria-hidden="true" />
      <div
        className="absolute inset-0 z-10"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(2,5,10,0.88) 100%)',
        }}
      />
    </div>
  );
};

export default ContactBackground;
