"use client";

import { lazy, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../components/intro/Navbar';
import Hero from '../../components/intro/Hero';

if (typeof window !== 'undefined') {
  import('../../components/intro/CreateCollaborateSection');
}

const CreateCollaborateSection = lazy(() => import('../../components/intro/CreateCollaborateSection'));
const FeatureGrid = lazy(() => import('../../components/intro/FeatureGrid'));
const UseCasesSection = lazy(() => import('../../components/intro/UseCasesSection'));
const CTASection = lazy(() => import('../../components/intro/CTASection'));
const Footer = lazy(() => import('../../components/intro/Footer'));

function SectionLoader() {
  return <div className="h-24 bg-[#F9EBD7]" />;
}

export default function IntroPage() {
  const router = useRouter();

  return (
    <div
      className="relative bg-[#F9EBD7] text-[#045A38] min-h-screen selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      {/* Very subtle warm radial & paper-grain feel */}
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(circle at 15% 10%, rgba(4, 90, 56, 0.04) 0%, transparent 45%),
            radial-gradient(circle at 85% 25%, rgba(227, 66, 34, 0.04) 0%, transparent 45%)
          `
        }}
      />

      <div className="relative z-10">
        <Navbar router={router} />
        <Hero router={router} />

        <Suspense fallback={<SectionLoader />}>
          <CreateCollaborateSection />
        </Suspense>

        <Suspense fallback={<SectionLoader />}>
          <FeatureGrid />
        </Suspense>

        <Suspense fallback={<SectionLoader />}>
          <UseCasesSection />
        </Suspense>

        <Suspense fallback={<SectionLoader />}>
          <CTASection router={router} />
        </Suspense>

        <Suspense fallback={<SectionLoader />}>
          <Footer router={router} />
        </Suspense>
      </div>
    </div>
  );
}
