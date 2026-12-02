// src/app/(common)/projects/[slug]/page.tsx
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, CheckCircle2, ExternalLink, Server, GitBranch, Sparkles, Wrench } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import ProjectsBackground from "@/components/ui/ProjectsBackground";
import { getProject } from "@/lib/projects";

const glass = "rounded-2xl border border-white/10 bg-white/4 p-6 backdrop-blur-md";

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/4 p-4 backdrop-blur-md">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-xs text-slate-400">{label}</p>
        <p className="truncate font-semibold text-white">{value}</p>
      </div>
    </div>
  );
}

function SectionTitle({ icon, title, color }: { icon: React.ReactNode; title: string; color: string }) {
  return (
    <h2 className={`mb-5 flex items-center gap-2 text-xl font-semibold ${color}`}>
      {icon} {title}
    </h2>
  );
}

async function ProjectDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const { title, image, category, description, hosting, versionControl, link, github } = project;

  return (
    <article className="space-y-8">
      {/* Hero image */}
      <div className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 shadow-[0_0_60px_-15px_rgba(139,92,246,0.5)]">
        <Image
          src={image}
          alt={title}
          fill
          priority
          sizes="(max-width: 1280px) 100vw, 1152px"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#05030d]/70 via-transparent to-transparent" />
      </div>

      {/* Title */}
      <div className="space-y-3">
        <span className="inline-block rounded-full border border-violet-400/40 bg-violet-500/20 px-3 py-1 text-xs font-medium text-violet-200">
          {category}
        </span>
        <h1 className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          {title}
        </h1>
      </div>

      {/* Hosting / Version control */}
      <div className="grid gap-4 sm:grid-cols-2">
        <InfoCard icon={<Server size={20} />} label="Hosting" value={hosting} />
        <InfoCard icon={<GitBranch size={20} />} label="Version Control" value={versionControl} />
      </div>

      {/* Overview */}
      <section className={glass}>
        <SectionTitle icon={<BookOpen size={20} />} title="Project Overview" color="text-violet-300" />
        <p className="leading-relaxed text-slate-300">{description.overview}</p>
      </section>

      {/* Features */}
      <section className={glass}>
        <SectionTitle icon={<Sparkles size={20} />} title="Features" color="text-amber-300" />
        <ul className="grid gap-4 md:grid-cols-2">
          {description.features.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex gap-3">
              <CheckCircle2 size={20} className="mt-0.5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-medium text-white">{f.name}</p>
                <p className="text-sm text-slate-400">{f.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Technologies */}
      <section className={glass}>
        <SectionTitle icon={<Wrench size={20} />} title="Technologies" color="text-sky-300" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {description.technologies.map((t, i) => (
            <div
              key={`${t.name}-${i}`}
              className="rounded-xl border border-white/10 bg-white/5 p-4 transition hover:border-violet-400/50"
            >
              <p className="font-medium text-white">{t.name}</p>
              <p className="mt-1 text-xs text-slate-400">{t.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Buttons */}
      <div className="grid gap-4 sm:grid-cols-2">
        <a
          href={link}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-violet-600 to-fuchsia-600 px-6 py-3 font-medium text-white transition hover:opacity-90"
        >
          <ExternalLink size={18} /> Visit Live Site
        </a>
        <a
          href={github}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3 font-medium text-slate-200 transition hover:bg-white/10"
        >
          <FaGithub size={18} /> View on GitHub
        </a>
      </div>
    </article>
  );
}

function DetailsSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="aspect-video rounded-3xl bg-white/5" />
      <div className="h-10 w-1/2 rounded-lg bg-white/5" />
      <div className="h-40 rounded-2xl bg-white/5" />
    </div>
  );
}

export default function ProjectDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] px-4 py-8 text-slate-100">
      <ProjectsBackground speed={0.5} />
      <div className="relative z-30 mx-auto max-w-7xl space-y-2">
        <Link
          href="/projects"
          className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-violet-300"
        >
          <ArrowLeft size={16} /> Back to Projects
        </Link>

        <Suspense fallback={<DetailsSkeleton />}>
          <ProjectDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}
