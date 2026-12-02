// src/app/admin/(panel)/blogs/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { Pencil, Plus } from "lucide-react";
import { getBlogs } from "@/lib/blogs";
import { formatDate } from "@/lib/format";
import DeleteBlogButton from "@/components/admin/blog-form/DeleteBlogButton";

async function BlogList() {
  const blogs = await getBlogs();
  return (
    <>
      <h1 className="text-2xl font-semibold">Blogs ({blogs.length})</h1>
      {blogs.length === 0 && (
        <p className="rounded-xl border border-dashed border-white/15 p-8 text-center text-slate-400">
          এখনো কোনো ব্লগ নেই। এখানে চেপে প্রথমটি লিখুন।
        </p>
      )}
      <div className="space-y-3">
        {blogs.map((b) => (
          <div
            key={b.slug}
            className="flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-white/4 p-3"
          >
            <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-lg bg-slate-800">
              {b.image && <Image src={b.image} alt={b.title} fill sizes="96px" className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{b.title}</p>
              <p className="text-xs text-slate-400">
                {b.category} · {formatDate(b.date)}
              </p>
            </div>
            <Link
              href={`/admin/blogs/${b.slug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-sm hover:bg-white/10"
            >
              <Pencil size={14} /> Edit
            </Link>
            <DeleteBlogButton slug={b.slug} title={b.title} />
          </div>
        ))}
      </div>
    </>
  );
}

const AdminBlogsPage = () => (
  <div className="mx-auto max-w-5xl space-y-6 p-6 text-slate-100">
    <div className="flex justify-end">
      <Link
        href="/admin/blogs/new"
        className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white"
      >
        <Plus size={16} /> Add Blog
      </Link>
    </div>
    <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
      <BlogList />
    </Suspense>
  </div>
);

export default AdminBlogsPage;
