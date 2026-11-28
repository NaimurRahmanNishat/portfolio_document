// src/app/page.tsx
"use client";
import HeroSection from "@/components/home/hero/HeroSection";
import SpaceBackground from "@/components/ui/SpaceBackground";

const Homepage = () => {
  return (
    <main className="relative min-h-screen w-full bg-[#050508] text-slate-100 overflow-hidden px-4 selection:bg-indigo-500 selection:text-white">
      <SpaceBackground />
      <div className="">
        <HeroSection />
      </div>
    </main>
  );
};

export default Homepage;
