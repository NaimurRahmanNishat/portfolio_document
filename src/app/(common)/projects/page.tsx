// src/app/projects/page.tsx
import ProjectsBackground from '@/components/ui/ProjectsBackground';

const ProjectPage = () => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] text-slate-100 px-4">
      <ProjectsBackground speed={0.5} />
      <div className="relative z-30 max-w-7xl mx-auto">
        Project Page
      </div>
    </main>
  )
}

export default ProjectPage;
