// src/app/admin/(panel)/about/page.tsx
import { Suspense } from "react";
import { getAbout } from "@/lib/about";
import AboutForm from "@/components/admin/about-form/AboutForm";

async function AboutEditor() {
  const about = await getAbout();
  return <AboutForm initial={about} />;
}

const AdminAboutPage = () => (
  <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
    <h1 className="text-2xl font-semibold">About Page</h1>
    <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
      <AboutEditor />
    </Suspense>
  </div>
);

export default AdminAboutPage;
