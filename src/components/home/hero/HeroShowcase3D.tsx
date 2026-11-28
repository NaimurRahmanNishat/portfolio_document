// src/components/home/hero/HeroShowcase3D.tsx
'use client';

import { useRef } from 'react';
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Code, Cpu, Database, GitBranch, Globe, Layers } from 'lucide-react';
import './hero-animations.css';

interface HeroShowcase3DProps {
  developerName: string;
}

const TECH_BADGES = [
  { label: 'React', Icon: Code, position: 'left-0 top-[8%]', depth: 90, delay: '0s', iconColor: 'text-cyan-300' },
  { label: 'Docker', Icon: Code, position: 'left-[-20%] top-[40%]', depth: 80, delay: '-0.4s', iconColor: 'text-cyan-300' },
  { label: 'Next.js', Icon: Globe, position: 'right-0 top-[16%]', depth: 40, delay: '-1.2s', iconColor: 'text-violet-300' },
  { label: 'Node.js', Icon: Database, position: 'left-0 bottom-[22%]', depth: 70, delay: '-2.4s', iconColor: 'text-emerald-300' },
  { label: 'Django', Icon: Layers, position: 'right-[-10%] bottom-[32%]', depth: 100, delay: '-3.1s', iconColor: 'text-sky-300' },
  { label: 'TypeScript', Icon: Layers, position: 'right-[4%] bottom-[8%]', depth: 100, delay: '-3.1s', iconColor: 'text-sky-300' },
  { label: 'Git', Icon: GitBranch, position: 'left-[24%] bottom-0', depth: 20, delay: '-0.6s', iconColor: 'text-pink-300' },
  { label: 'API', Icon: Cpu, position: 'right-[26%] top-0', depth: 60, delay: '-1.8s', iconColor: 'text-amber-300' },
];

const HeroShowcase3D = ({ developerName }: HeroShowcase3DProps) => {

const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const isVisible = useInView(containerRef, { margin: '100px' });

  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  const smoothX = useSpring(pointerX, { stiffness: 80, damping: 18 });
  const smoothY = useSpring(pointerY, { stiffness: 80, damping: 18 });

  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-14, 14]);
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [12, -12]);

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || event.pointerType !== 'mouse') return;

    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set((event.clientX - rect.left) / rect.width - 0.5);
    pointerY.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      aria-hidden="true"
      className={`hero-scene ${isVisible ? '' : 'hero-scene-paused'} mx-auto w-full max-w-85 sm:max-w-107.5 lg:max-w-125`}
      style={{ perspective: 1100 }}
    >
      <div className="relative aspect-square w-full">
        <motion.div
          style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
          className="absolute inset-0 will-change-transform"
        >
          <div className="hero-card-tilt absolute inset-0" style={{ transformStyle: 'preserve-3d' }}>
            {/* Soft radial glow */}
            <div
              className="absolute inset-[8%] rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.16),transparent_68%)]"
              style={{ transform: 'translateZ(-80px)' }}
            />

            {/* Orbiting rings */}
            <div
              className="absolute inset-[4%]"
              style={{ transformStyle: 'preserve-3d', transform: 'translateZ(-30px) rotateX(68deg)' }}
            >
              <div className="hero-orbit absolute inset-0 rounded-full border border-cyan-400/30">
                <span className="absolute left-1/2 top-0 -ml-1 -mt-1 h-2 w-2 rounded-full bg-cyan-300 shadow-[0_0_10px_#22d3ee]" />
                <span className="absolute bottom-0 left-1/2 -mb-1 -ml-1 h-1.5 w-1.5 rounded-full bg-violet-300 shadow-[0_0_8px_#a78bfa]" />
              </div>

              <div className="hero-orbit-reverse absolute inset-[14%] rounded-full border border-dashed border-violet-400/40">
                <span className="absolute left-0 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full bg-pink-300 shadow-[0_0_10px_#f472b6]" />
              </div>

              <div className="absolute inset-[30%] rounded-full border border-sky-400/20" />
            </div>

            {/* Center floating code preview */}
            <div
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              style={{ transform: 'translateZ(60px)' }}
            >
              <div
                className="hero-float w-[68%] overflow-hidden rounded-2xl border border-white/10 bg-[#070b14]/90 shadow-[0_20px_60px_-20px_rgba(34,211,238,0.35)]"
                style={{ animationDuration: '7s' }}
              >
                <div className="flex items-center gap-1.5 border-b border-white/10 px-3 py-2">
                  <span className="h-2 w-2 rounded-full bg-rose-400/80" />
                  <span className="h-2 w-2 rounded-full bg-amber-300/80" />
                  <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                  <span className="ml-2 font-mono text-[10px] text-slate-500">portfolio.tsx</span>
                </div>

                <pre className="overflow-x-auto px-3 py-3 font-mono text-[11px] leading-relaxed text-slate-300 sm:text-xs">
                  <code>
                    <span className="text-violet-300">const</span>{' '}
                    <span className="text-cyan-300">developer</span> = {'{\n'}
                    {'  '}name: <span className="text-emerald-300">&quot;{developerName}&quot;</span>,{'\n'}
                    {'  '}role: <span className="text-emerald-300">&quot;Software Engineer&quot;</span>,{'\n'}
                    {'  '}stack: [<span className="text-emerald-300">&quot;Next.js&quot;</span>,{' '}
                    <span className="text-emerald-300">&quot;Django&quot;</span>],{'\n'}
                    {'  '}available: <span className="text-amber-300">true</span>,{'\n'}
                    {'};'}
                    <span className="hero-cursor-blink ml-1 inline-block h-3 w-1.5 translate-y-0.5 bg-cyan-300" />
                  </code>
                </pre>
              </div>
            </div>

            {/* Floating tech pills */}
            {TECH_BADGES.map(({ label, Icon, position, depth, delay, iconColor }) => (
              <div
                key={label}
                className={`absolute ${position}`}
                style={{ transform: `translateZ(${depth}px)` }}
              >
                <div
                  className="hero-float inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-slate-900/85 px-2.5 py-1 text-[11px] text-slate-200 shadow-lg sm:px-3 sm:py-1.5 sm:text-xs"
                  style={{ animationDelay: delay }}
                >
                  <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
                  <span>{label}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default HeroShowcase3D;
