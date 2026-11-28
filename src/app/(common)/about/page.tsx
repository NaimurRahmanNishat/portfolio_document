// src/app/about/page.tsx
import AboutBackground from '@/components/ui/AboutBackground';
import React from 'react'

const AboutPage = () => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#020203] text-slate-100 px-4">
      <AboutBackground offsetX={0.2} />

      <div className="relative z-30 max-w-2xl ...">
        About Page
      </div>
    </main>
  )
}

export default AboutPage;
