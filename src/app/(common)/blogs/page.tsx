// src/app/blogs/page.tsx
import BlogBackground from '@/components/ui/BlogBackground';
import React from 'react'

const BlogPage = () => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#07040b] text-slate-100 px-4">
      <BlogBackground />
      <div className="relative z-30 max-w-7xl mx-auto ">
        Blog Page
      </div>
    </main>
  )
}

export default BlogPage;
