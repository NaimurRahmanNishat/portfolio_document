/* eslint-disable @typescript-eslint/no-unused-vars */
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getProject } from "@/lib/projects";
import { updateProjectAction } from "../actions";
import ProjectForm from "@/components/admin/project-form/ProjectForm";

async function EditContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();

  const { slug: _slug, ...data } = project;

  return (
    <>
      <h1 className="text-2xl font-semibold">Edit: {project.title}</h1>
      <ProjectForm initial={data} action={updateProjectAction.bind(null, slug)} submitLabel="Update Project" />
    </>
  );
}

export default function EditProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
      <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
        <EditContent params={params} />
      </Suspense>
    </div>
  );
}
