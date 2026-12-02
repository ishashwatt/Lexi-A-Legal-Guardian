"use client";

import { useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import Link from 'next/link';

export default function CTASection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (isInView) {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = '/auth';
      document.head.appendChild(link);
    }
  }, [isInView]);

  return (
    <section ref={ref} className="py-24 lg:py-32 px-5 sm:px-8 bg-[#F9EBD7]">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E34222] mb-5">
            Ready When You Are
          </p>

          <h2
            className="text-4xl sm:text-6xl lg:text-7xl text-[#045A38] mb-6 tracking-[-0.02em] leading-[1.02]"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Ready to protect your{' '}
            <span className="text-[#E34222]">interests?</span>
          </h2>

          <p className="text-base sm:text-xl text-[#045A38]/75 mb-10 max-w-2xl mx-auto leading-relaxed">
            Get instant AI-powered analysis and plain-English clarity for any contract in seconds.
          </p>

          <div className="flex flex-col items-center gap-4">
            <Link href="/auth" prefetch={true}>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="group flex items-center gap-4 pl-8 pr-3 py-3 bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] font-semibold text-base sm:text-lg rounded-full transition-all duration-200 shadow-xl shadow-[#045A38]/15"
              >
                <span>Start for Free</span>
                <span className="w-9 h-9 rounded-full bg-[#F9EBD7] text-[#045A38] group-hover:text-[#E34222] flex items-center justify-center transition-colors">
                  <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </span>
              </motion.button>
            </Link>

            <p className="text-xs uppercase tracking-[0.16em] text-[#045A38]/55 font-semibold">
              Free to start • No credit card required
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
