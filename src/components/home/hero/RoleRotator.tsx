// src/components/home/hero/RoleRotator.tsx
'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

interface RoleRotatorProps {
  roles: string[];
  intervalMs?: number;
}

const RoleRotator = ({ roles, intervalMs = 2600 }: RoleRotatorProps) => {
  const prefersReducedMotion = useReducedMotion();
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || roles.length <= 1) return;
    const timer = window.setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % roles.length);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, roles.length, intervalMs]);

  if (roles.length === 0) return null;
  const activeRole = roles[currentIndex];

  return (
    <div className="mt-4 flex h-8 items-center justify-center gap-3 text-lg font-medium text-slate-300 sm:text-xl lg:justify-start">
      <span className="h-px w-6 bg-cyan-400/60" aria-hidden="true" />
      <AnimatePresence mode="wait">
        <motion.span
          key={activeRole}
          initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
          transition={{ duration: 0.28 }}
          className="inline-block"
        >
          {activeRole}
        </motion.span>
      </AnimatePresence>
    </div>
  )
}

export default RoleRotator;
