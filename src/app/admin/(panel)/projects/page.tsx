// src/app/admin/(panel)/projects/page.tsx
import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import ProjectList from "@/components/projects/ProjectList";


const AdminProjectpage = () => (
  <div className="mx-auto max-w-5xl space-y-6 p-6 text-slate-100">
    <div className="flex justify-end">
      <Link
        href="/admin/projects/new"
        className="inline-flex items-center gap-2 rounded-lg bg-linear-to-r from-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-medium text-white"
      >
        <Plus size={16} /> Add Project
      </Link>
    </div>
    <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
      <ProjectList />
    </Suspense>
  </div>
);

export default AdminProjectpage;
