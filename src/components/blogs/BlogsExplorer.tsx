// src/components/blogs/BlogsExplorer.tsx
"use client";
import { useMemo, useState } from "react";
import { ChevronDown, Search, SearchX } from "lucide-react";
import BlogCard from "@/components/blogs/BlogCard";
import type { Blog } from "@/lib/blogs";

const PER_PAGE = 9;
type Sort = "newest" | "oldest" | "title";

export default function BlogsExplorer({ blogs }: { blogs: Blog[] }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = blogs.filter(
      (b) =>
        !q ||
        [b.title, b.excerpt, b.category, b.author.name].join(" ").toLowerCase().includes(q)
    );
    return [...list].sort((a, b) =>
      sort === "newest"
        ? b.date.localeCompare(a.date)
        : sort === "oldest"
          ? a.date.localeCompare(b.date)
          : a.title.localeCompare(b.title)
    );
  }, [blogs, query, sort]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = filtered.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  const onQuery = (v: string) => {
    setQuery(v);
    setPage(1);
  };
  const onSort = (v: Sort) => {
    setSort(v);
    setPage(1);
  };

  const pageBtn =
    "rounded-md px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            placeholder="Search blogs..."
            aria-label="Search blogs"
            className="w-full rounded-lg border border-slate-700/70 bg-[#0b1020]/80 py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/30"
          />
        </div>

        <div className="relative">
          <select
            value={sort}
            onChange={(e) => onSort(e.target.value as Sort)}
            aria-label="Sort blogs"
            className="appearance-none rounded-lg border border-slate-700/70 bg-[#0b1020]/80 py-2 pl-3 pr-8 text-xs text-white outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/30"
          >
            <option value="newest" className="bg-[#0b1020]">Newest First</option>
            <option value="oldest" className="bg-[#0b1020]">Oldest First</option>
            <option value="title" className="bg-[#0b1020]">Title A-Z</option>
          </select>
          <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>
      </div>

      {visible.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((b) => (
            <BlogCard key={b.slug} blog={b} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 bg-white/3 px-6 py-16 text-center">
          <SearchX size={34} className="text-violet-300" />
          <p className="text-lg font-medium text-white">
            {blogs.length === 0 ? "No blogs yet" : "No blogs found"}
          </p>
          {blogs.length > 0 && (
            <button
              type="button"
              onClick={() => onQuery("")}
              className="rounded-lg border border-violet-400/40 bg-violet-500/10 px-4 py-2 text-sm text-violet-200 hover:bg-violet-500/20"
            >
              Clear search
            </button>
          )}
        </div>
      )}

      {totalPages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
          <button
            type="button"
            disabled={current === 1}
            onClick={() => setPage(current - 1)}
            className={`${pageBtn} bg-slate-800/80 text-slate-200 hover:bg-slate-700`}
          >
            Prev
          </button>
          <span className="text-xs text-slate-300">
            {current} of {totalPages}
          </span>
          <button
            type="button"
            disabled={current === totalPages}
            onClick={() => setPage(current + 1)}
            className={`${pageBtn} bg-slate-700 text-white hover:bg-slate-600`}
          >
            Next
          </button>
        </nav>
      )}
    </>
  );
}