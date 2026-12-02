// src/app/admin/(panel)/layout.tsx
import React, { Suspense } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col md:flex-row selection:bg-indigo-500 selection:text-white">
      <Suspense fallback={<div className="hidden md:block w-64 shrink-0 bg-slate-900/95" />}>
        <AdminSidebar />
      </Suspense>
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}

export default Layout;
