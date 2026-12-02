"use client";

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { useAuth } from '../../context/AuthContext';

export default function Hero({ router }) {
  const { user } = useAuth();

  useEffect(() => {
    router.prefetch('/home');
    router.prefetch('/drafter');
    router.prefetch('/auth');
  }, [router]);

  return (
    <section className="relative pt-32 pb-20 lg:pt-40 lg:pb-28 px-5 sm:px-8 border-b border-[#045A38]/12">
      <div className="max-w-6xl mx-auto text-center">
        {/* Expressive Editorial Serif Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
          className="text-[clamp(3.25rem,8vw,6.75rem)] text-[#045A38] leading-[0.96] tracking-[-0.02em] mb-7"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
        >
          Understand every{' '}
          <span className="text-[#E34222]">clause</span>
          <br />
          before you sign.
        </motion.h1>

        {/* Calm, Soothing Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="text-base sm:text-xl text-[#045A38]/75 max-w-2xl mx-auto leading-relaxed mb-10 font-normal"
        >
          Upload any contract for instant risk scoring, plain-English explanations,
          voice briefings, and multi-country legal drafting—without the legal jargon.
        </motion.p>

        {/* Clean Pill CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35 }}
          className="flex flex-wrap justify-center items-center gap-4 mb-16"
        >
          <button
            onClick={() => router.push('/home')}
            className="group flex items-center gap-3 pl-7 pr-2.5 py-2.5 bg-[#045A38] text-[#F9EBD7] font-semibold rounded-full hover:bg-[#E34222] transition-all duration-200 text-sm sm:text-base shadow-lg shadow-[#045A38]/15"
          >
            <span>Analyze Contract</span>
            <span className="w-8 h-8 rounded-full bg-[#F9EBD7] text-[#045A38] group-hover:text-[#E34222] flex items-center justify-center transition-colors">
              <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </span>
          </button>

          <button
            onClick={() => router.push('/drafter')}
            className="px-7 py-3.5 bg-transparent border border-[#045A38]/25 text-[#045A38] font-semibold rounded-full hover:bg-[#045A38]/5 hover:border-[#045A38] transition-all duration-200 text-sm sm:text-base"
          >
            Draft Document
          </button>
        </motion.div>

        {/* Calm, Framed Product Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="max-w-5xl mx-auto"
        >
          <div className="relative rounded-3xl overflow-hidden border border-[#045A38]/15 bg-[#F2E2C9] p-2 sm:p-3 shadow-2xl shadow-[#045A38]/10">
            <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-[#045A38]/5">
              <Image
                src="/images/analyze-dashboard.png?v=2"
                alt="Lexi Contract Analysis Workspace"
                fill
                className="object-cover"
                priority
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-10 mt-8 text-xs font-semibold uppercase tracking-[0.16em] text-[#045A38]/60">
            <span>01 • 10-Second Risk Scan</span>
            <span className="hidden sm:inline text-[#E34222]">•</span>
            <span>02 • Plain-English Breakdown</span>
            <span className="hidden sm:inline text-[#E34222]">•</span>
            <span>03 • 50+ Jurisdictions</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
