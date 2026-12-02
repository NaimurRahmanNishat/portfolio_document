// src/components/about/AboutView.tsx
import Image from "next/image";
import Link from "next/link";
import {
  Download,
  ExternalLink,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  User,
  Code2,
} from "lucide-react";
import type { AboutData } from "@/lib/about-schema";

// পুরো ক্লাস নাম লিখতে হবে, নইলে Tailwind জেনারেট করবে না
const SKILL_STYLE = {
  blue: { dot: "bg-blue-500", tag: "border-blue-500/60 bg-blue-500/10 text-blue-300" },
  green: { dot: "bg-green-500", tag: "border-green-500/60 bg-green-500/10 text-green-300" },
  purple: { dot: "bg-purple-500", tag: "border-purple-500/60 bg-purple-500/10 text-purple-300" },
  pink: { dot: "bg-pink-500", tag: "border-pink-500/60 bg-pink-500/10 text-pink-300" },
  amber: { dot: "bg-amber-500", tag: "border-amber-500/60 bg-amber-500/10 text-amber-300" },
  cyan: { dot: "bg-cyan-500", tag: "border-cyan-500/60 bg-cyan-500/10 text-cyan-300" },
} as const;

const card = "rounded-2xl border border-slate-700/60 bg-black/60 p-6 backdrop-blur-md";

function SectionTitle({
  icon,
  title,
  boxClass,
}: {
  icon: React.ReactNode;
  title: string;
  boxClass?: string;
}) {
  return (
    <h2 className="mb-5 flex items-center gap-3 text-sm font-semibold text-white">
      <span className={`flex h-7 w-7 items-center justify-center rounded-md text-white ${boxClass ?? ""}`}>
        {icon}
      </span>
      {title}
    </h2>
  );
}

function InfoRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 text-xs font-medium text-slate-200">
      <span className="text-violet-400">{icon}</span>
      <span className="min-w-0 break-all">{children}</span>
    </li>
  );
}

function ProfileCard({ about }: { about: AboutData }) {
  const { image, availability, name, role, location, email, username, website } = about.profile;

  return (
    <aside className={`${card} h-fit`}>
      <div className="flex flex-col items-center text-center">
        <div className="rounded-3xl bg-linear-to-br from-violet-500 to-pink-500 p-0.75">
          <div className="relative h-32 w-32 overflow-hidden rounded-[1.35rem] bg-slate-900">
            {image ? (
              <Image src={image} alt={name} fill sizes="128px" className="object-cover" priority />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-4xl font-bold text-violet-300">
                {name.charAt(0)}
              </span>
            )}
          </div>
        </div>

        {availability && (
          <>
            <p className="mt-3 text-[11px] text-violet-300">{availability}</p>
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {[0, 1, 2, 3, 4].map((d) => (
                <span key={d} className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              ))}
            </div>
          </>
        )}

        <h2 className="mt-6 text-lg font-bold text-white">{name}</h2>
        <p className="mt-1 text-sm text-violet-400">{role}</p>
      </div>

      <ul className="mt-6 space-y-3.5">
        {location && <InfoRow icon={<MapPin size={14} />}>{location}</InfoRow>}
        {email && (
          <InfoRow icon={<Mail size={14} />}>
            <a href={`mailto:${email}`} className="hover:text-violet-300">
              {email}
            </a>
          </InfoRow>
        )}
        {username && <InfoRow icon={<User size={14} />}>{username}</InfoRow>}
        {website && (
          <InfoRow icon={<Globe size={14} />}>
            <a href={website} target="_blank" rel="noopener noreferrer" className="hover:text-violet-300">
              {website}
            </a>
          </InfoRow>
        )}
      </ul>

      <a
        href="/resume"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-purple-500"
      >
        <Download size={14} /> Download Resume
      </a>

      {about.interests.length > 0 && (
        <div className="mt-7">
          <SectionTitle icon={<Sparkles size={14} />} title="Interests & Hobbies" boxClass="bg-purple-600" />
          <div className="grid grid-cols-2 gap-2">
            {about.interests.map((it, i) => (
              <span
                key={`${it}-${i}`}
                className="w-fit rounded-md bg-slate-700/70 px-2.5 py-1.5 text-[10px] font-semibold text-slate-200"
              >
                {it}
              </span>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}

function StoryCard({ about }: { about: AboutData }) {
  const { paragraphs, primaryCta, secondaryCta } = about.story;
  return (
    <section className={card}>
      <SectionTitle icon={<User size={14} />} title="My Story" />
      <div className="space-y-4 font-mono text-xs leading-relaxed text-slate-300">
        {paragraphs.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href={primaryCta.href}
          className="inline-flex items-center gap-2 rounded-md border border-violet-500 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:bg-violet-500/10"
        >
          <ExternalLink size={13} /> {primaryCta.label}
        </Link>
        <Link
          href={secondaryCta.href}
          className="inline-flex items-center gap-2 rounded-md border border-slate-700 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:bg-slate-700/60"
        >
          <Mail size={13} /> {secondaryCta.label}
        </Link>
      </div>
    </section>
  );
}

function SkillsCard({ about }: { about: AboutData }) {
  if (about.skillGroups.length === 0) return null;
  return (
    <section className={card}>
      <SectionTitle icon={<Code2 size={14} />} title="Skills & Expertise" boxClass="bg-blue-600" />
      <div className="space-y-5">
        {about.skillGroups.map((g, i) => {
          const s = SKILL_STYLE[g.color];
          return (
            <div key={`${g.name}-${i}`}>
              <h3 className="mb-2.5 flex items-center gap-2.5 text-xs font-semibold text-white">
                <span className={`h-3 w-3 rounded-full ${s.dot}`} /> {g.name}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {g.items.map((it, j) => (
                  <span
                    key={`${it}-${j}`}
                    className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${s.tag}`}
                  >
                    {it}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EducationCard({ about }: { about: AboutData }) {
  if (about.education.length === 0) return null;
  return (
    <section className={card}>
      <SectionTitle icon={<GraduationCap size={14} />} title="Education" boxClass="bg-green-600" />
      <div className="space-y-5">
        {about.education.map((e, i) => (
          <div key={`${e.degree}-${i}`} className="flex gap-3">
            <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <h3 className="text-xs font-semibold text-white">{e.degree}</h3>
                {e.period && <span className="text-[11px] font-semibold text-green-400">{e.period}</span>}
              </div>
              <p className="flex items-center gap-2 text-[11px] text-green-400">
                <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> {e.institution}
              </p>
              {e.description && <p className="text-[11px] text-slate-400">{e.description}</p>}
              {e.grade && (
                <p className="flex items-center gap-2 text-[11px] text-green-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> {e.grade}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function AboutView({ about }: { about: AboutData }) {
  return (
    <div>
      <div className="mb-10 text-center">
        <h1 className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          {about.title}
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300">{about.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[340px_1fr]">
        <ProfileCard about={about} />
        <div className="space-y-6">
          <StoryCard about={about} />
          <SkillsCard about={about} />
          <EducationCard about={about} />
        </div>
      </div>
    </div>
  );
};