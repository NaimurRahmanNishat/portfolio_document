// src/app/admin/projects/new/page.tsx
import ProjectForm from "@/components/admin/project-form/ProjectForm";
import { createProjectAction } from "../actions";

const AddNewProjectpage = () => (
  <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
    <h1 className="text-2xl font-semibold">Add New Project</h1>
    <ProjectForm action={createProjectAction} submitLabel="Create Project" />
  </div>
);

export default AddNewProjectpage;