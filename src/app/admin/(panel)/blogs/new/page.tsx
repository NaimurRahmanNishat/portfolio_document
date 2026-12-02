// src/app/admin/(panel)/blogs/new/page.tsx
import BlogForm from "@/components/admin/blog-form/BlogForm";
import { createBlogAction } from "../actions";

const NewBlogPage = () => (
  <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
    <h1 className="text-2xl font-semibold">Add New Blog</h1>
    <BlogForm action={createBlogAction} submitLabel="Publish Blog" />
  </div>
);

export default NewBlogPage;
