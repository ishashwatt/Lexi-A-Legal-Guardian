"use client";

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

export default function UseCasesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const useCases = [
    {
      num: '01',
      title: 'Founders & Startups',
      description: 'Audit investor term sheets, SAFE notes, and vendor contracts without burning runway on hourly legal fees.'
    },
    {
      num: '02',
      title: 'Freelancers',
      description: 'Spot hidden IP grabs, late-payment traps, and unlimited liability clauses in client agreements in seconds.'
    },
    {
      num: '03',
      title: 'Legal Teams',
      description: 'Accelerate first-pass contract triage, surface missing clauses, and focus counsel time on high-stakes negotiation.'
    },
    {
      num: '04',
      title: 'Small Businesses',
      description: 'Review leases, employment offers, and partner agreements with plain-English clarity before signing.'
    }
  ];

  return (
    <section ref={ref} className="py-20 lg:py-28 px-5 sm:px-8 border-t border-b border-[#045A38]/12 bg-[#F2E2C9]/45">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14 pb-8 border-b border-[#045A38]/12"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-3">
              Built For
            </p>
            <h2
              className="text-4xl md:text-5xl lg:text-6xl text-[#045A38] tracking-[-0.02em]"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Who uses <span className="text-[#E34222]">Lexi</span>?
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#045A38]/70 max-w-md">
            Designed for clarity, calm, and confidence across every stage of an agreement.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {useCases.map((useCase, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="group p-7 rounded-3xl bg-[#F9EBD7] border border-[#045A38]/12 hover:border-[#E34222]/50 transition-all duration-300 flex flex-col justify-between shadow-sm hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between mb-7">
                  <span className="text-xs font-bold tracking-widest text-[#E34222]">
                    {useCase.num}
                  </span>
                  <div className="w-8 h-8 rounded-full border border-[#045A38]/15 group-hover:bg-[#E34222] group-hover:border-[#E34222] flex items-center justify-center transition-colors">
                    <svg className="w-3.5 h-3.5 text-[#045A38] group-hover:text-[#F9EBD7] transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </div>
                </div>

                <h3
                  className="text-2xl text-[#045A38] mb-3 group-hover:text-[#E34222] transition-colors"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                >
                  {useCase.title}
                </h3>
                <p className="text-sm text-[#045A38]/75 leading-relaxed">
                  {useCase.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
