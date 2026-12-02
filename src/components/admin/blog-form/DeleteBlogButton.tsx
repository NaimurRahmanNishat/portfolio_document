// src/components/admin/blog-form/DeleteBlogButton.tsx
"use client";
import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteBlogAction } from "@/app/admin/(panel)/blogs/actions";

export default function DeleteBlogButton({ slug, title }: { slug: string; title: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      disabled={pending}
      onClick={() => {
        if (confirm(`"${title}" ডিলিট করবেন?`)) start(() => deleteBlogAction(slug));
      }}
      className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
    >
      <Trash2 size={14} /> {pending ? "Deleting..." : "Delete"}
    </button>
  );
}