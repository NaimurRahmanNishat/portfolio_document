// src/components/home/hero/HeroSection.tsx
'use client';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Mail } from 'lucide-react';
import type { HeroData } from '@/lib/hero-schema';
import RoleRotator from './RoleRotator';
import HeroShowcase3D from './HeroShowcase3D';
import { FaFacebookF, FaGithub, FaLinkedinIn, FaTwitter, FaInstagram } from 'react-icons/fa';

const HeroSection = ({hero, withBackground = true}:{hero: HeroData;withBackground?: boolean;}) => {
  const { name, roles, description, primaryCta, secondaryCta, skills } = hero;
  const socialItems = [
  { key: 'github', label: 'GitHub', href: hero.socials.github, Icon: FaGithub },
  { key: 'facebook', label: 'Facebook', href: hero.socials.facebook, Icon: FaFacebookF },
  { key: 'linkedin', label: 'LinkedIn', href: hero.socials.linkedin, Icon: FaLinkedinIn },
  { key: 'twitter', label: 'Twitter', href: hero.socials.twitter, Icon: FaTwitter },
  { key: 'instagram', label: 'Instagram', href: hero.socials.instagram, Icon: FaInstagram },
].filter((s) => s.href);
  const prefersReducedMotion = useReducedMotion();
  const getEntranceProps = (delay: number) =>
    prefersReducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.55, delay },
        };

  return (
    <section className="relative isolate overflow-hidden text-slate-100">
      {withBackground && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.18),transparent_70%)] sm:h-96 sm:w-96" />
          <div className="absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.14),transparent_70%)] sm:h-110 sm:w-110" />
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage: 'radial-gradient(rgba(148, 163, 184, 0.18) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />
        </div>
      )}

      <div className="mx-auto grid w-full max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:py-20">
        {/* Left Column: Intro & CTAs */}
        <div className="text-center lg:text-left">
          <motion.h1
            {...getEntranceProps(0.1)}
            className="mt-6 flex flex-col font-poppins text-2xl font-extrabold leading-[1.1] tracking-tight text-white lg:text-5xl"
          >
            Hi, I am{' '}
            <span className="bg-linear-to-r from-cyan-300 via-indigo-300 to-violet-400 bg-clip-text text-transparent">
              {name}
            </span>
          </motion.h1>

          <RoleRotator roles={roles} />

          <motion.p
            {...getEntranceProps(0.25)}
            className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg lg:mx-0"
          >
            {description}
          </motion.p>

          <motion.div
            {...getEntranceProps(0.35)}
            className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:gap-4 lg:justify-start"
          >
            <Link
              href={primaryCta.href}
              className="group inline-flex items-center gap-2 rounded-xl bg-linear-to-r from-indigo-600 via-blue-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(79,70,229,0.35)] transition-shadow hover:shadow-[0_0_32px_rgba(34,211,238,0.45)]"
            >
              <span>{primaryCta.label}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>

            <Link
              href={secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-white/20 hover:bg-slate-800/80 hover:text-white"
            >
              <Mail className="h-4 w-4" />
              <span>{secondaryCta.label}</span>
            </Link>
          </motion.div>

          <motion.ul
            {...getEntranceProps(0.45)}
            className="mt-8 flex flex-wrap items-center justify-center gap-2 lg:justify-start"
          >
            {skills.map((skill, i) => (
              <li
                key={`${skill}-${i}`}
                className="rounded-md border border-white/10 bg-white/3 px-2.5 py-1 text-xs text-slate-400"
              >
                {skill}
              </li>
            ))}
          </motion.ul>
          {socialItems.length > 0 && (
            <motion.div
              {...getEntranceProps(0.55)}
              className="mt-6 flex items-center justify-center gap-3 lg:justify-start"
            >
              {socialItems.map(({ key, label, href, Icon }) => (
                <Link
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-slate-900/70 text-slate-300 transition hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-300 hover:shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                >
                  <Icon className="h-4 w-4" />
                </Link>
              ))}
            </motion.div>
          )}
        </div>

        {/* Right Column: 3D Showcase */}
        <HeroShowcase3D developerName={name} badges={hero.badges} code={hero.code} />
      </div>
    </section>
  );
};

export default HeroSection;
