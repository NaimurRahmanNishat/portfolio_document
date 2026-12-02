// src/app/(common)/about/page.tsx
import { Suspense } from "react";
import AboutBackground from "@/components/ui/AboutBackground";
import AboutView from "@/components/about/AboutView";
import { getAbout } from "@/lib/about";

async function About() {
  const about = await getAbout();
  return <AboutView about={about} />;
}

const AboutPage = () => (
  <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] px-4 py-12 text-slate-100">
    <AboutBackground />
    <div className="relative z-30 mx-auto max-w-6xl">
      <Suspense fallback={<p className="text-center text-slate-400">Loading...</p>}>
        <About />
      </Suspense>
    </div>
  </main>
);

export default AboutPage;