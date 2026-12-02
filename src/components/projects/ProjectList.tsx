// src/components/projects/ProjectList.tsx
import { getProjects } from '@/lib/projects';
import Link from "next/link";
import Image from "next/image";
import { Pencil } from "lucide-react";
import DeleteProjectButton from "@/components/admin/DeleteProjectButton";

const ProjectList = async () => {
    const projects = await getProjects();
  return (
    <>
      <h1 className="text-2xl font-semibold">Projects ({projects.length})</h1>
      <div className="space-y-3">
        {projects.map((p) => (
          <div
            key={p.slug}
            className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-white/4 p-3"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg">
              <Image src={p.image} alt={p.title} fill sizes="96px" className="object-cover" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{p.title}</p>
              <p className="text-xs text-slate-400">{p.category}</p>
            </div>
            <Link
              href={`/admin/projects/${p.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10"
            >
              <Pencil size={14} /> Edit
            </Link>
            <DeleteProjectButton slug={p.slug} title={p.title} />
          </div>
        ))}
      </div>
    </>
  )
}

export default ProjectList;