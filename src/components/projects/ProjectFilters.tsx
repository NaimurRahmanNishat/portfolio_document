// src/components/projects/ProjectFilters.tsx
"use client";
import { Search, X } from "lucide-react";
export type FilterOption = { value: string; label: string; count: number };

type Props = {
  query: string;
  onQueryChange: (v: string) => void;
  category: string;
  onCategoryChange: (v: string) => void;
  options: FilterOption[];
  resultCount: number;
};

const ProjectFilters = ({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  options,
  resultCount,
}: Props) => {
  return (
    <div className="mb-8 space-y-4">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="relative w-full lg:max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search by title, tech, keyword..."
            aria-label="Search projects"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 backdrop-blur-md outline-none transition focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/40"
          />
          {query && (
            <button
              type="button"
              onClick={() => onQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter by category">
          {options.map((o) => {
            const active = category === o.value;
            return (
              <button
                key={o.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onCategoryChange(o.value)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  active
                    ? "border-transparent bg-linear-to-r from-violet-600 to-fuchsia-600 text-white shadow-[0_0_20px_-5px_rgba(139,92,246,0.8)]"
                    : "border-white/10 bg-white/5 text-slate-300 hover:border-violet-400/40 hover:text-white"
                }`}
              >
                {o.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                    active ? "bg-white/20" : "bg-white/10 text-slate-400"
                  }`}
                >
                  {o.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-sm text-slate-500" aria-live="polite">
        Showing <span className="text-slate-300">{resultCount}</span>{" "}
        {resultCount === 1 ? "project" : "projects"}
      </p>
    </div>
  );
};

export default ProjectFilters;
