// src/components/blogs/BlogCard.tsx
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { formatDate } from "@/lib/format";
import type { Blog } from "@/lib/blogs";

export default function BlogCard({ blog }: { blog: Blog }) {
  const { slug, title, excerpt, category, image, author, date } = blog;

  return (
    <article className="group relative flex flex-col rounded-xl border border-slate-700/60 bg-[#080c14]/90 p-2 backdrop-blur-md transition duration-300 hover:-translate-y-1 hover:border-violet-500/50 hover:shadow-[0_0_30px_-10px_rgba(139,92,246,0.6)]">
      <div className="relative h-32 overflow-hidden rounded-lg bg-slate-800">
        {image ? (
          <Image
            src={image}
            alt={title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-br from-violet-900/60 to-slate-900" />
        )}
        <span className="absolute right-1.5 top-1.5 max-w-[80%] truncate rounded-full bg-purple-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
          {category}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-2 pb-2 pt-4">
        <h3 className="text-sm font-bold leading-snug text-white">{title}</h3>
        <p className="line-clamp-2 text-xs text-slate-400">{excerpt}</p>

        <div className="mt-auto flex items-center justify-between pt-4 text-[10px] text-slate-500">
          <span className="flex items-center gap-1.5">
            <CalendarDays size={11} /> {formatDate(date)}
          </span>
          {author.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={author.image} alt={author.name} className="h-5 w-5 rounded-full object-cover" />
          ) : (
            <span
              title={author.name}
              className="flex h-5 w-5 items-center justify-center rounded-full bg-violet-600/40 text-[10px] font-semibold text-violet-200"
            >
              {author.name.charAt(0)}
            </span>
          )}
        </div>

        <Link
          href={`/blogs/${slug}`}
          className="mt-1 inline-flex w-fit items-center gap-1.5 text-[11px] font-semibold text-violet-400 transition hover:text-violet-300 after:absolute after:inset-0"
        >
          Read More <ArrowRight size={12} />
        </Link>
      </div>
    </article>
  );
}