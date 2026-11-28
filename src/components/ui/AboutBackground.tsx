// src/components/ui/AboutBackground.tsx
'use client';
import { useEffect, useRef } from 'react';

type RGB = [number, number, number];

interface Particle {
  r: number; 
  theta: number; 
  omega: number; 
  y: number; 
  size: number;
  alpha: number;
  bucket: number; 
  phase: number;
  twinkle: number;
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

const gauss = () => {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const HEAT: { t: number; c: RGB }[] = [
  { t: 0.0, c: [255, 246, 228] },
  { t: 0.15, c: [255, 208, 128] },
  { t: 0.45, c: [255, 142, 52] },
  { t: 0.8, c: [204, 72, 32] },
  { t: 1.0, c: [128, 42, 44] },
];

const heatAt = (t: number): RGB => {
  const x = Math.min(1, Math.max(0, t));
  for (let i = 0; i < HEAT.length - 1; i++) {
    const a = HEAT[i];
    const b = HEAT[i + 1];
    if (x <= b.t) {
      const k = (x - a.t) / (b.t - a.t);
      return [lerp(a.c[0], b.c[0], k), lerp(a.c[1], b.c[1], k), lerp(a.c[2], b.c[2], k)];
    }
  }
  return HEAT[HEAT.length - 1].c;
};

const BUCKETS = 24;
const bucketColors: string[] = Array.from({ length: BUCKETS }, (_, i) => {
  const c = heatAt(i / (BUCKETS - 1));
  return `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
});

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

const SHADOW = 0.16; 
const R_IN = 0.24;
const R_OUT = 1.0;
const RING_RADII = [0.3, 0.42, 0.58, 0.75, 0.9];

const AboutBackground = ({ offsetX = 0 }: Props) => {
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

    // data
    const haloSprite = makeSprite([255, 150, 70]);
    const N = isMobile ? 3600 : 6800;
    const particles: Particle[] = [];

    for (let i = 0; i < N; i++) {
      let r: number;
      if (Math.random() < 0.3) {
        r = RING_RADII[Math.floor(Math.random() * RING_RADII.length)] + gauss() * 0.012;
      } else {
        r = R_IN + Math.pow(Math.random(), 1.5) * (R_OUT - R_IN);
      }
      r = Math.min(R_OUT, Math.max(R_IN, r));
      const t = (r - R_IN) / (R_OUT - R_IN);
      const bucket = Math.min(BUCKETS - 1, Math.max(0, Math.round((t + gauss() * 0.03) * (BUCKETS - 1))));

      particles.push({
        r,
        theta: Math.random() * Math.PI * 2,
        omega: 0.18 * Math.pow(r / R_IN, -1.5) * 0.45,
        y: gauss() * 0.004 * (0.5 + r),
        size: (0.6 + Math.random() * 1.3) * (r < 0.4 ? 1.25 : 1),
        alpha: 0.22 + 0.55 * (1 - t) + Math.random() * 0.1,
        bucket,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.8 + Math.random() * 2,
      });
    }

    particles.sort((a, b) => a.bucket - b.bucket);

    const SX = new Float32Array(N);
    const SY = new Float32Array(N);
    const SS = new Float32Array(N);
    const SA = new Float32Array(N);
    const SU = new Float32Array(N);
    const FAR = new Uint8Array(N);

    const tints = ['#e0e7ff', '#fde7c8', '#a5f3fc', '#fff1f2'];
    const stars: Star[] = Array.from({ length: 220 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.8,
      tint: tints[Math.floor(Math.random() * tints.length)],
    }));

    // size & input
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

    // render
    const BASE_TILT = 0.24;
    const ROLL = -0.14;
    const FOV = 0.3;
    const cosR = Math.cos(ROLL);
    const sinR = Math.sin(ROLL);
    const start = performance.now();

    const render = (now: number) => {
      const time = reduceMotion ? 0 : (now - start) / 1000;

      cur.x += (mouse.x - cur.x) * 0.04;
      cur.y += (mouse.y - cur.y) * 0.04;

      const tilt = BASE_TILT + cur.y * 0.32 + Math.sin(time * 0.15) * 0.025;
      const yaw = cur.x * 0.55;
      const cosT = Math.cos(tilt);
      const sinT = Math.sin(tilt);
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);

      const R = Math.max(w * 0.42, h * 0.5);
      const cx = w * (0.5 + offsetX);
      const cy = h * 0.5;
      const shadowPx = SHADOW * R;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#020203';
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = 0.2 + 0.7 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.fillStyle = s.tint;
        ctx.fillRect(s.x * w - cur.x * 16 * s.size, s.y * h - cur.y * 16 * s.size, s.size, s.size);
      }

      const halo = R * 1.3;
      ctx.globalAlpha = 0.16;
      ctx.drawImage(haloSprite, cx - halo / 2, cy - halo / 2, halo, halo);

      for (let i = 0; i < N; i++) {
        const p = particles[i];
        const a = p.theta + time * p.omega;
        const ca = Math.cos(a);
        const x0 = p.r * ca;
        const z0 = p.r * Math.sin(a);

        const x1 = x0 * cosY + z0 * sinY;
        const z1 = -x0 * sinY + z0 * cosY;
        const y2 = p.y * cosT - z1 * sinT;
        const z2 = p.y * sinT + z1 * cosT;

        const s = 1 / (1 + z2 * FOV);
        const px = x1 * s * R;
        const py = y2 * s * R;

        SX[i] = cx + px * cosR - py * sinR;
        SY[i] = cy + px * sinR + py * cosR;
        SS[i] = s;
        SU[i] = Math.max(-1, Math.min(1, x1 / p.r));
        FAR[i] = z2 > 0 ? 1 : 0;

        const dop = 1 - 0.5 * ca;
        const tw = 0.88 + 0.12 * Math.sin(time * p.twinkle + p.phase);
        SA[i] = Math.min(1, p.alpha * dop * tw * (0.7 + 0.5 * s));
      }

      const drawPass = (far: boolean) => {
        let last = -1;
        for (let i = 0; i < N; i++) {
          if ((FAR[i] === 1) !== far) continue;
          const p = particles[i];
          if (p.bucket !== last) {
            ctx.fillStyle = bucketColors[p.bucket];
            last = p.bucket;
          }
          const sz = p.size * SS[i];
          ctx.globalAlpha = SA[i];
          ctx.fillRect(SX[i] - sz / 2, SY[i] - sz / 2, sz, sz);

          if (far && (i & 1) === 0) {
            const u = SU[i];
            const sinPhi = Math.sqrt(1 - u * u);
            const rho = (SHADOW * 1.17 + (p.r - R_IN) * 0.2) * R;
            const lx = rho * u;
            const ly = -rho * sinPhi;
            ctx.globalAlpha = SA[i] * 0.85;
            ctx.fillRect(cx + lx * cosR - ly * sinR - sz / 2, cy + lx * sinR + ly * cosR - sz / 2, sz, sz);

            if ((i & 3) === 0) {
              const ly2 = rho * 0.78 * sinPhi;
              const lx2 = rho * 0.92 * u;
              ctx.globalAlpha = SA[i] * 0.5;
              ctx.fillRect(
                cx + lx2 * cosR - ly2 * sinR - sz / 2,
                cy + lx2 * sinR + ly2 * cosR - sz / 2,
                sz,
                sz
              );
            }
          }
        }
      };

      drawPass(true);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(cx, cy, shadowPx, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      drawPass(false);

      ctx.lineCap = 'round';
      ctx.strokeStyle = 'rgb(255,170,80)';
      ctx.lineWidth = 18;
      ctx.globalAlpha = 0.05;
      ctx.beginPath();
      ctx.arc(cx, cy, shadowPx * 1.03, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = 7;
      ctx.globalAlpha = 0.16;
      ctx.stroke();
      ctx.strokeStyle = 'rgb(255,238,210)';
      ctx.lineWidth = 1.6;
      ctx.globalAlpha = 0.85;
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
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#020203]">
      <canvas ref={canvasRef} className="absolute inset-0 block" aria-hidden="true" />
      <div
        className="absolute inset-0 z-10"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(2,2,3,0.88) 100%)',
        }}
      />
    </div>
  );
};

export default AboutBackground;
