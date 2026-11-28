// src/app/contact/page.tsx
import ContactBackground from '@/components/ui/ContactBackground';
import React from 'react'

const ContactPage = () => {
  return (
    <main className="relative min-h-screen w-full overflow-hidden bg-[#02050a] text-slate-100 px-4">
      <ContactBackground offsetX={0.22} />

      <div className="relative z-30 max-w-xl ...">
        Contact Page
      </div>
    </main>
  )
}

export default ContactPage;
