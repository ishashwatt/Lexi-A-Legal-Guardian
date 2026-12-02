"use client";

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import Image from 'next/image';

export default function FeatureGrid() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  const features = [
    {
      tag: '01 • Q&A Assistant',
      title: 'AI Chatbot Assistant',
      description: 'Ask plain-English questions about any uploaded contract and get instant, context-aware answers.',
      photoPath: '/images/features/chatbot.png?v=2',
      pills: ['Context-aware Q&A', 'Clause lookup']
    },
    {
      tag: '02 • Audio Briefings',
      title: 'Voice Summary & Narration',
      description: 'Listen to empathetic audio briefings of your contract risks, plus hands-free voice input for drafting.',
      photoPath: '/images/features/audio.png?v=2',
      pills: ['Risk-tuned tone', 'Voice-to-text']
    },
    {
      tag: '03 • Global Drafting',
      title: 'Multi-Country Drafter',
      description: 'Generate jurisdiction-aware agreements with guided prompts, live PDF preview, and AI review.',
      photoPath: '/images/features/drafter.png?v=2',
      pills: ['50+ Jurisdictions', 'Instant PDF']
    },
    {
      tag: '04 • Everywhere',
      title: 'Cross-Platform Workspace',
      description: 'Built for desktop and mobile with saved history, shareable review links, and multi-language support.',
      photoPath: '/images/features/platform.png?v=2',
      pills: ['Shareable links', 'Responsive UI']
    }
  ];

  return (
    <section ref={ref} className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 pb-8 border-b border-[#045A38]/15"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-3">
              Capabilities
            </p>
            <h2
              className="text-4xl md:text-5xl lg:text-6xl text-[#045A38] tracking-[-0.02em]"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              <span className="text-[#E34222]">Thoughtful</span> tools for every contract.
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#045A38]/70 max-w-md">
            Everything you need to audit, understand, and draft legal documents in one calm workspace.
          </p>
        </motion.div>

        {/* Soft Borderless Tonal Cards with Clean Pills */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {features.map((feature, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 32 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="group rounded-3xl bg-[#F2E2C9]/55 hover:bg-[#F2E2C9]/80 p-6 sm:p-8 transition-colors duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E34222]">
                    {feature.tag}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {feature.pills.map((pill, pIdx) => (
                      <span
                        key={pIdx}
                        className="px-3 py-1 rounded-full text-[11px] font-semibold bg-[#045A38]/8 text-[#045A38]"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>

                <h3
                  className="text-2xl sm:text-3xl text-[#045A38] mb-3 tracking-tight group-hover:text-[#E34222] transition-colors"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                >
                  {feature.title}
                </h3>

                <p
                  className="text-sm sm:text-base text-[#045A38]/75 mb-6 leading-relaxed"
                  style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
                >
                  {feature.description}
                </p>
              </div>

              <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#F9EBD7] shadow-md shadow-[#045A38]/8">
                <Image
                  src={feature.photoPath}
                  alt={feature.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  priority={idx === 0 || idx === 1}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
