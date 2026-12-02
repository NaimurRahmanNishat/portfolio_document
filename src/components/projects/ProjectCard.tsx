// src/components/projects/ProjectCard.tsx
"use client";
import { FaGithub } from "react-icons/fa";
import Image from "next/image";
import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import type { Project } from "@/lib/projects";
import Link from "next/link";

const ProjectCard = ({ project, index }: { project: Project; index: number }) => {
  const { slug, title, image, category, description, link, github } = project;

  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.1 }}
      whileHover={{ y: -8 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/4 backdrop-blur-md transition-colors hover:border-violet-400/50 hover:shadow-[0_0_40px_-10px_rgba(139,92,246,0.6)]"
    >
      <div className="relative aspect-16/10 overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-linear-to-t from-[#05030d] via-transparent to-transparent opacity-80" />
        <span className="absolute left-3 top-3 rounded-full border border-violet-400 bg-violet-500/20 px-3 py-1 text-xs font-medium text-green-600 backdrop-blur">
          {category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <h3 className="text-xl font-semibold text-white">{title}</h3>
        <p className="line-clamp-3 text-sm leading-relaxed text-slate-400">{description.overview}</p>

        <div className="flex flex-wrap gap-2">
          {description.technologies.slice(0, 4).map((t) => (
            <span
              key={t.name}
              className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300"
            >
              {t.name}
            </span>
          ))}
        </div>

        <div className="mt-auto flex gap-3 pt-2">
          <Link
            href={link}
            target="_blank"
            rel="noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white transition hover:opacity-90"
          >
            <ExternalLink size={15} /> Live Demo
          </Link>
          <Link
            href={github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/10"
          >
            <FaGithub size={15} /> Code
          </Link>
          <Link
            href={`/projects/${slug}`}
            className="inline-flex items-center justify-center rounded-lg border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20"
          >
            View Details →
          </Link>
        </div>
      </div>
    </motion.article>
  );
};

export default ProjectCard;
