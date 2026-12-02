// src/app/(common)/projects/page.tsx
import { Suspense } from "react";
import ProjectsBackground from "@/components/ui/ProjectsBackground";
import ProjectsExplorer from "@/components/projects/ProjectsExplorer";
import { getProjects } from "@/lib/projects";

async function ProjectsGrid() {
  const projects = await getProjects();
  return <ProjectsExplorer projects={projects} />;
}

const ProjectPage = () => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] px-4 py-12 text-slate-100">
      <ProjectsBackground speed={0.5} />
      <div className="relative z-30 mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h1 className="bg-linear-to-r from-violet-400 to-fuchsia-400 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
            My Projects
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-slate-400">
            Some frontend, backend, and full-stack projects I have built.
          </p>
        </div>

        <Suspense fallback={<p className="text-center text-slate-400">Loading projects...</p>}>
          <ProjectsGrid />
        </Suspense>
      </div>
    </main>
  );
};

export default ProjectPage;
