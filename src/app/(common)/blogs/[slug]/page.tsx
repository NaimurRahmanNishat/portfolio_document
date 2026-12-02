// src/app/(common)/blogs/[slug]/page.tsx
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, User } from "lucide-react";
import BlogBackground from "@/components/ui/BlogBackground";
import BlogContent from "@/components/blogs/BlogContent";
import { getBlog } from "@/lib/blogs";
import { formatDate, readingTime } from "@/lib/format";

async function BlogDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();

  return (
    <article className="space-y-8">
      <div className="space-y-4">
        <span className="inline-block rounded-full bg-purple-600 px-3 py-1 text-xs font-semibold text-white">
          {blog.category}
        </span>
        <h1 className="text-3xl font-bold leading-tight text-white md:text-4xl">{blog.title}</h1>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-400">
          <span className="flex items-center gap-1.5"><User size={13} /> {blog.author.name}</span>
          <span className="flex items-center gap-1.5"><CalendarDays size={13} /> {formatDate(blog.date)}</span>
          <span className="flex items-center gap-1.5"><Clock size={13} /> {readingTime(blog.content)} min read</span>
        </div>
      </div>

      {blog.image && (
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10">
          <Image src={blog.image} alt={blog.title} fill priority sizes="(max-width: 1024px) 100vw, 896px" className="object-cover" />
        </div>
      )}

      <BlogContent content={blog.content} />
    </article>
  );
}

export default function BlogDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] px-4 py-12 text-slate-100">
      <BlogBackground />
      <div className="relative z-30 mx-auto max-w-4xl space-y-6">
        <Link href="/blogs" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-violet-300">
          <ArrowLeft size={16} /> Back to Blogs
        </Link>
        <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
          <BlogDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}