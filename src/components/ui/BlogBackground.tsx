// src/components/ui/BlogBackground.tsx
'use client';
import { useEffect, useRef } from 'react';

interface Props {
  words?: string[];
}

interface Floater {
  kind: 'word' | 'page';
  x: number;
  z: number;
  hgt: number; 
  hmax: number;
  vh: number; 
  vx: number;
  th: number; 
  spin: number;
  size: number;
  text: string;
  ci: number;
  seed: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  tint: string;
}

const DEFAULT_WORDS = [
  'Ideas',
  'Code',
  'Story',
  'Learn',
  'Design',
  'Build',
  'Think',
  'Write',
  '{ }',
  '</>',
  '#',
  '=>',
  '<=>',
  'programming',
  'problem solving',
  'learning',
];

const COLORS = ['rgb(103,232,249)', 'rgb(167,139,250)', 'rgb(244,114,182)', 'rgb(110,231,183)'];
const FONT = "'Poppins', 'Noto Sans Bengali', 'Segoe UI', sans-serif";
const TINTS = ['#e0f2fe', '#cffafe', '#ede9fe', '#fce7f3'];

const NEARZ = 520;
const FARZ = 3800;
const XRANGE = 2200;

const wave = (x: number, z: number, t: number) =>
  38 * Math.sin(x * 0.0034 + t * 0.8 + Math.sin(z * 0.0019) * 1.6) +
  28 * Math.sin(z * 0.0042 - t * 0.6 + x * 0.001) +
  16 * Math.sin((x + z) * 0.0058 + t * 1.3);

const BlogBackground = ({ words = DEFAULT_WORDS }: Props) => {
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
    let last = performance.now();
    let FOCAL = 800;
    let HY = 300;
    const CAMH0 = 240;
    const mouse = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };

    const COLS = isMobile ? 40 : 58;
    const ROWS = isMobile ? 34 : 44;
    const XC = new Float32Array(COLS);
    const ZR = new Float32Array(ROWS);
    for (let c = 0; c < COLS; c++) XC[c] = -XRANGE + (c / (COLS - 1)) * XRANGE * 2;
    for (let r = 0; r < ROWS; r++) ZR[r] = NEARZ + Math.pow(r / (ROWS - 1), 1.8) * (FARZ - NEARZ);
    const SXg = new Float32Array(ROWS * COLS);
    const SYg = new Float32Array(ROWS * COLS);
    const CRg = new Float32Array(ROWS * COLS);
    const RA = new Float32Array(ROWS);

    const stars: Star[] = Array.from({ length: 180 }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: 0.5 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: 0.5 + Math.random() * 1.8,
      tint: TINTS[Math.floor(Math.random() * TINTS.length)],
    }));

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
      FOCAL = Math.max(w, h) * 0.8;
      HY = h * 0.42;
    };
    resize();
    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const spawn = (f: Floater, initial: boolean) => {
      f.z = 800 + Math.random() * 2300;
      f.x = (Math.random() * 2 - 1) * f.z * 0.6;
      const screenLimit = CAMH0 + ((HY * f.z) / FOCAL) * 0.8;
      f.hmax = Math.max(220, Math.min(500 + Math.random() * 450, screenLimit));
      f.hgt = initial ? Math.random() * f.hmax : 10;
      f.vh = 28 + Math.random() * 40;
      f.vx = (Math.random() - 0.5) * 16;
      f.th = Math.random() * Math.PI * 2;
      f.spin = (Math.random() < 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.5);
      f.seed = Math.random() * 10;
    };

    const floaters: Floater[] = [];
    const wordCount = isMobile ? 10 : 16;
    const pageCount = isMobile ? 4 : 7;
    for (let i = 0; i < wordCount; i++) {
      const f: Floater = {
        kind: 'word',
        x: 0,
        z: 0,
        hgt: 0,
        hmax: 1,
        vh: 0,
        vx: 0,
        th: 0,
        spin: 0,
        size: 26 + Math.random() * 20,
        text: words[i % words.length],
        ci: i % COLORS.length,
        seed: 0,
      };
      spawn(f, true);
      floaters.push(f);
    }
    for (let i = 0; i < pageCount; i++) {
      const f: Floater = {
        kind: 'page',
        x: 0,
        z: 0,
        hgt: 0,
        hmax: 1,
        vh: 0,
        vx: 0,
        th: 0,
        spin: 0,
        size: 110 + Math.random() * 50,
        text: '',
        ci: i % COLORS.length,
        seed: 0,
      };
      spawn(f, true);
      f.spin *= 0.5;
      floaters.push(f);
    }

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

    const render = (now: number) => {
      const dtRaw = (now - last) / 1000;
      last = now;
      const dt = reduceMotion ? 0 : Math.min(0.05, dtRaw);
      time += dt;

      cur.x += (mouse.x - cur.x) * 0.04;
      cur.y += (mouse.y - cur.y) * 0.04;

      const cx = w / 2;
      const camX = cur.x * 450;
      const camH = CAMH0 - cur.y * 110;
      const hy = HY + cur.y * h * 0.05;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      const sky = ctx.createLinearGradient(0, 0, 0, hy);
      sky.addColorStop(0, '#02050a');
      sky.addColorStop(1, '#04101a');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, hy);
      ctx.fillStyle = '#02050a';
      ctx.fillRect(0, hy, w, h - hy);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const fade = Math.pow(1 - s.y, 0.6);
        ctx.globalAlpha = (0.15 + 0.6 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase))) * fade;
        ctx.fillStyle = s.tint;
        ctx.fillRect(s.x * w - cur.x * 12 * s.size, s.y * hy, s.size, s.size);
      }

      const hg = ctx.createLinearGradient(0, hy - h * 0.08, 0, hy + h * 0.05);
      hg.addColorStop(0, 'rgba(34,211,238,0)');
      hg.addColorStop(0.65, 'rgba(34,211,238,0.05)');
      hg.addColorStop(1, 'rgba(34,211,238,0)');
      ctx.globalAlpha = 1;
      ctx.fillStyle = hg;
      ctx.fillRect(0, hy - h * 0.08, w, h * 0.13);

      for (let r = 0; r < ROWS; r++) {
        const z = ZR[r];
        const k = FOCAL / z;
        const amp = 0.4 + 0.6 * (z / FARZ);
        RA[r] = 0.05 + 0.95 * Math.pow(1 - (z - NEARZ) / (FARZ - NEARZ), 1.1);
        for (let c = 0; c < COLS; c++) {
          const x = XC[c];
          const hh = wave(x, z, time) * amp;
          const idx = r * COLS + c;
          SXg[idx] = cx + (x - camX) * k;
          SYg[idx] = hy + (camH - hh) * k;
          CRg[idx] = Math.min(1, Math.max(0, (hh / amp + 82) / 164));
        }
      }

      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgb(34,211,238)';
      for (let r = 0; r < ROWS; r++) {
        ctx.globalAlpha = RA[r] * 0.16;
        ctx.beginPath();
        for (let c = 0; c < COLS; c++) {
          const idx = r * COLS + c;
          if (c === 0) ctx.moveTo(SXg[idx], SYg[idx]);
          else ctx.lineTo(SXg[idx], SYg[idx]);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgb(167,139,250)';
      for (let r = 0; r < ROWS - 1; r++) {
        ctx.globalAlpha = RA[r] * 0.08;
        ctx.beginPath();
        for (let c = 0; c < COLS; c++) {
          const a = r * COLS + c;
          const b = (r + 1) * COLS + c;
          ctx.moveTo(SXg[a], SYg[a]);
          ctx.lineTo(SXg[b], SYg[b]);
        }
        ctx.stroke();
      }

      for (let pass = 0; pass < 2; pass++) {
        ctx.fillStyle = pass === 0 ? 'rgb(59,110,200)' : 'rgb(103,232,249)';
        for (let r = 0; r < ROWS; r++) {
          const k = FOCAL / ZR[r];
          const sz = Math.min(3.2, Math.max(0.8, 5 * k));
          for (let c = 0; c < COLS; c++) {
            const idx = r * COLS + c;
            const crest = CRg[idx];
            if ((crest > 0.55 ? 1 : 0) !== pass) continue;
            const sx = SXg[idx];
            const sy = SYg[idx];
            if (sx < -10 || sx > w + 10 || sy > h + 10 || sy < hy - 20) continue;
            ctx.globalAlpha = RA[r] * (0.22 + 0.6 * crest) * 0.85;
            ctx.fillRect(sx - sz / 2, sy - sz / 2, sz, sz);
          }
        }
      }

      for (let n = 0; n < floaters.length; n++) {
        const f = floaters[n];
        f.hgt += f.vh * dt;
        f.x += f.vx * dt;
        f.th += f.spin * dt;
        if (f.hgt > f.hmax) spawn(f, false);

        const u = f.hgt / f.hmax;
        const life = Math.min(u / 0.12, 1) * Math.min((1 - u) / 0.25, 1);
        const a = Math.max(0, life) * Math.min(1, (FARZ - f.z) / 1800);
        if (a < 0.01) continue;
        const y = f.hgt + Math.sin(time * 0.9 + f.seed) * 12;
        const col = COLORS[f.ci];
        const cs = Math.cos(f.th);

        if (f.kind === 'word') {
          const k = FOCAL / f.z;
          const sx = cx + (f.x - camX) * k;
          const sy = hy + (camH - y) * k;
          const px = f.size * k;
          if (px < 7 || Math.abs(cs) < 0.1) continue;

          ctx.save();
          ctx.translate(sx, sy);
          ctx.scale(cs, 1);
          ctx.font = `600 ${px}px ${FONT}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = col;
          ctx.globalAlpha = a * Math.sqrt(Math.abs(cs)) * (cs > 0 ? 0.6 : 0.35);
          ctx.fillText(f.text, 0, 0);
          ctx.restore();
        } else {
          const pw = f.size * 0.75;
          const ph = f.size;
          const cosT = cs;
          const sinT = Math.sin(f.th);
          const pt = (lx: number, ly: number): [number, number, boolean] => {
            const zz = f.z + lx * sinT;
            if (zz < 200) return [0, 0, false];
            const k = FOCAL / zz;
            return [cx + (f.x + lx * cosT - camX) * k, hy + (camH - (y + ly)) * k, true];
          };

          const corners = [pt(-pw, ph), pt(pw, ph), pt(pw, -ph), pt(-pw, -ph)];
          if (corners.some((c) => !c[2])) continue;

          ctx.fillStyle = col;
          ctx.strokeStyle = col;
          ctx.beginPath();
          corners.forEach((c, i) => (i === 0 ? ctx.moveTo(c[0], c[1]) : ctx.lineTo(c[0], c[1])));
          ctx.closePath();
          ctx.globalAlpha = a * 0.04;
          ctx.fill();
          ctx.lineWidth = 1.1;
          ctx.globalAlpha = a * 0.5;
          ctx.stroke();

          const lines: [number, number, number][] = [
            [0.58, -0.7, 0.1],
            [0.28, -0.7, 0.7],
            [0.0, -0.7, 0.7],
            [-0.28, -0.7, 0.45],
            [-0.56, -0.7, 0.7],
          ];
          ctx.beginPath();
          for (const ln of lines) {
            const p1 = pt(pw * ln[1], ph * ln[0]);
            const p2 = pt(pw * ln[2], ph * ln[0]);
            ctx.moveTo(p1[0], p1[1]);
            ctx.lineTo(p2[0], p2[1]);
          }
          ctx.globalAlpha = a * 0.32;
          ctx.stroke();
        }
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
  }, [words]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0 bg-[#02050a]">
      <canvas ref={canvasRef} className="absolute inset-0 block" aria-hidden="true" />
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(2,5,10,0.2) 0%, rgba(2,5,10,0) 40%, rgba(2,5,10,0.88) 100%)',
        }}
      />
    </div>
  );
};

export default BlogBackground;
