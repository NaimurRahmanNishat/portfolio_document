// src/app/admin/(panel)/blogs/[slug]/page.tsx
/* eslint-disable @typescript-eslint/no-unused-vars */
import { Suspense } from "react";
import { notFound } from "next/navigation";
import BlogForm from "@/components/admin/blog-form/BlogForm";
import { getBlog } from "@/lib/blogs";
import { updateBlogAction } from "../actions";

async function EditContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();

  const { slug: _slug, ...data } = blog;
  return (
    <>
      <h1 className="text-2xl font-semibold">Edit: {blog.title}</h1>
      <BlogForm initial={data} action={updateBlogAction.bind(null, slug)} submitLabel="Update Blog" />
    </>
  );
}

export default function EditBlogPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
      <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
        <EditContent params={params} />
      </Suspense>
    </div>
  );
}