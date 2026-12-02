// src/components/projects/ProjectsExplorer.tsx
"use client";
import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import ProjectCard from "@/components/projects/ProjectCard";
import ProjectFilters, { type FilterOption } from "@/components/projects/ProjectFilters";
import { CATEGORIES } from "@/lib/project-schema";
import type { Project } from "@/lib/projects";

const shortLabel = (c: string) => c.replace(" Development", "");

const ProjectsExplorer = ({ projects }: { projects: Project[] }) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const options: FilterOption[] = useMemo(
    () => [
      { value: "all", label: "All", count: projects.length },
      ...CATEGORIES.map((c) => ({
        value: c,
        label: shortLabel(c),
        count: projects.filter((p) => p.category === c).length,
      })),
    ],
    [projects]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!q) return true;
      const haystack = [
        p.title,
        p.category,
        p.description.overview,
        ...p.description.technologies.map((t) => t.name),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, query, category]);

  const reset = () => {
    setQuery("");
    setCategory("all");
  };

  return (
    <>
      <ProjectFilters
        query={query}
        onQueryChange={setQuery}
        category={category}
        onCategoryChange={setCategory}
        options={options}
        resultCount={filtered.length}
      />

      {filtered.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p, i) => (
            <ProjectCard key={p.slug} project={p} index={i} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/3 px-6 py-16 text-center">
          <SearchX size={36} className="text-violet-300" />
          <p className="text-lg font-medium text-white">No projects found</p>
          <p className="max-w-sm text-sm text-slate-400">
            Try a different keyword or category.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-2 rounded-lg border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm font-medium text-violet-200 transition hover:bg-violet-500/20"
          >
            Reset filters
          </button>
        </div>
      )}
    </>
  );
};

export default ProjectsExplorer;
