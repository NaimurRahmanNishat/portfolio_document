// src/components/admin/DeleteProjectButton.tsx
"use client";
import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteProjectAction } from "@/app/admin/(panel)/projects/actions";

const DeleteProjectButton = ({ slug, title }: { slug: string; title: string }) => {
    const [pending, start] = useTransition();
  return (
    <div>
        <button
        disabled={pending}
        onClick={() => {
            if (confirm(`"${title}" Delete?`)) start(() => deleteProjectAction(slug));
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-50"
        >
        <Trash2 size={14} /> {pending ? "Deleting..." : "Delete"}
        </button>
    </div>
  )
}

export default DeleteProjectButton;
