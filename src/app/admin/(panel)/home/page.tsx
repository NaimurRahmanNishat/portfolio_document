// src/app/admin/(panel)/home/page.tsx
import { Suspense } from "react";
import { getHero } from "@/lib/hero";
import HeroForm from "@/components/admin/hero-form/HeroForm";

async function HeroEditor() {
  const hero = await getHero();
  return <HeroForm initial={hero} />;
}

const AdminHomePage = () => (
  <div className="mx-auto max-w-4xl space-y-6 p-6 text-slate-100">
    <h1 className="text-2xl font-semibold">Hero Section</h1>
    <Suspense fallback={<p className="text-slate-400">Loading...</p>}>
      <HeroEditor />
    </Suspense>
  </div>
);

export default AdminHomePage;