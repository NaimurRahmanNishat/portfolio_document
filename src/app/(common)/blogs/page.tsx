// src/app/(common)/blogs/page.tsx
import { Suspense } from "react";
import BlogBackground from "@/components/ui/BlogBackground";
import BlogsExplorer from "@/components/blogs/BlogsExplorer";
import { getBlogs } from "@/lib/blogs";

async function BlogsList() {
  const blogs = await getBlogs();
  return <BlogsExplorer blogs={blogs} />;
}

const BlogsPage = () => (
  <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] px-4 py-12 text-slate-100">
    <BlogBackground />
    <div className="relative z-30 mx-auto max-w-6xl">
      <div className="mb-10 text-center">
        <h1 className="bg-linear-to-r from-fuchsia-500 to-indigo-500 bg-clip-text text-4xl font-bold text-transparent">
          All Blogs
        </h1>
        <p className="mt-3 text-sm text-slate-300">
          Explore my thoughts, tutorials, and insights on various topics.
        </p>
      </div>

      <Suspense fallback={<p className="text-center text-slate-400">Loading blogs...</p>}>
        <BlogsList />
      </Suspense>
    </div>
  </main>
);

export default BlogsPage;
