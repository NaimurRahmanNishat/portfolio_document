// src/app/(common)/contact/page.tsx
import { Suspense } from "react";
import ContactBackground from "@/components/ui/ContactBackground";
import ContactView from "@/components/contact/ContactView";
import { getContact } from "@/lib/contact";

async function Contact() {
  const contact = await getContact();
  return <ContactView contact={contact} />;
}

const ContactPage = () => (
  <main className="relative min-h-screen w-full overflow-hidden bg-[#05030d] px-4 py-12 text-slate-100">
    <ContactBackground />
    <div className="relative z-30 mx-auto max-w-6xl">
      <Suspense fallback={<p className="text-center text-slate-400">Loading...</p>}>
        <Contact />
      </Suspense>
    </div>
  </main>
);

export default ContactPage;
