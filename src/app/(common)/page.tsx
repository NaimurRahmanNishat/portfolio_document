// src/app/(common)/page.tsx
import { Suspense } from "react";
import HeroSection from "@/components/home/hero/HeroSection";
import SpaceBackground from "@/components/ui/SpaceBackground";
import { getHero } from "@/lib/hero";

async function Hero() {
  const hero = await getHero();
  return <HeroSection hero={hero} />;
}

const Homepage = () => {
  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-slate-100 overflow-hidden px-4 selection:bg-indigo-500 selection:text-white">
      <SpaceBackground />
      <Suspense fallback={<div className="min-h-[70vh]" />}>
        <Hero />
      </Suspense>
    </main>
  );
};

export default Homepage;