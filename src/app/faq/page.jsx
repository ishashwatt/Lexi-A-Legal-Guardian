"use client";

import { useRouter } from 'next/navigation';
import Navbar from '../../components/intro/Navbar';
import Footer from '../../components/intro/Footer';
import FAQ from '../../components/faq/FAQ';

export default function FAQPage() {
  const router = useRouter();

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      <Navbar router={router} />

      <main className="max-w-5xl mx-auto px-5 sm:px-8 pt-32 pb-24">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#045A38]/70 hover:text-[#E34222] transition-colors"
        >
          <span>←</span> Back
        </button>

        <div className="pb-12 mb-12 border-b border-[#045A38]/15">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E34222] mb-4">
            Help &amp; Answers
          </p>
          <h1
            className="text-4xl sm:text-6xl text-[#045A38] leading-[1.0] tracking-[-0.02em] mb-4"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Frequently asked <span className="text-[#E34222]">questions.</span>
          </h1>
          <p className="text-base sm:text-lg text-[#045A38]/75 max-w-2xl">
            Everything you need to know about analyzing contracts, drafting agreements, and how Lexi works.
          </p>
        </div>

        <FAQ />
      </main>

      <Footer router={router} />
    </div>
  );
}
