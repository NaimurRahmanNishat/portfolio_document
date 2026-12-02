// src/app/(common)/layout.tsx
import React, { Suspense } from 'react';
import Footer from '@/components/shared/Footer';
import Header from '@/components/shared/Header';

const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <div>
      <Suspense fallback={null}>
        <Header />
        {children}
        <Footer />
      </Suspense>
    </div>
  )
}

export default Layout;
