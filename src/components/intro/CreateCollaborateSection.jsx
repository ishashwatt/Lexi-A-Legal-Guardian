"use client";

import { useState, useRef, useEffect } from 'react';
import { motion, useInView } from 'framer-motion';
import Image from 'next/image';

export default function CreateCollaborateSection() {
  const [activeItem, setActiveItem] = useState(0);
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: "-100px" });

  const items = [
    {
      num: '01',
      title: 'AI Ingestion',
      description: 'Upload PDF, DOCX, or TXT contracts. Lexi parses every clause and structure in seconds.',
      photoPath: '/images/ai-analysis.png?v=2'
    },
    {
      num: '02',
      title: 'Deep Risk Analysis',
      description: 'Automatically scores financial, legal, compliance, and operational exposure across every section.',
      photoPath: '/images/analyze-dashboard.png?v=2'
    },
    {
      num: '03',
      title: 'Plain-English Clarity',
      description: 'Complex legal jargon translated into clear explanations and real-world impact.',
      photoPath: '/images/understand-view.png?v=2'
    },
    {
      num: '04',
      title: 'Negotiate & Protect',
      description: 'Spots one-sided terms, missing protections, and gives actionable counter-points before you sign.',
      photoPath: '/images/protect-system.png?v=2'
    }
  ];

  useEffect(() => {
    const options = {
      root: null,
      rootMargin: '-40% 0px -40% 0px',
      threshold: [0, 0.25, 0.5, 0.75, 1]
    };

    const callback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const index = parseInt(entry.target.getAttribute('data-index'));
          if (!isNaN(index)) {
            setActiveItem(index);
          }
        }
      });
    };

    const observer = new IntersectionObserver(callback, options);
    const photoElements = document.querySelectorAll('.photo-item');
    photoElements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const handleTitleClick = (index) => {
    const photoItem = document.querySelector(`#photo-item-${index}`);
    if (photoItem) {
      const yOffset = window.innerHeight / 2 - 270;
      const y = photoItem.getBoundingClientRect().top + window.pageYOffset - yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <section id="how-it-works" ref={sectionRef} className="py-20 lg:py-28 px-4 sm:px-6 lg:px-8 border-b border-[#045A38]/15">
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
              Workflow
            </p>
            <h2
              className="text-4xl md:text-5xl lg:text-6xl text-[#045A38] tracking-[-0.02em]"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Analyze, <span className="text-[#E34222]">understand</span>, and protect.
            </h2>
          </div>
          <p className="text-sm md:text-base text-[#045A38]/70 max-w-md">
            Four focused steps from raw legal PDF to confident signature.
          </p>
        </motion.div>

        {/* Desktop Sticky Layout */}
        <div className="hidden md:grid md:grid-cols-12 gap-10 lg:gap-12 min-h-[600px]">
          <div className="md:col-span-4 sticky top-28 h-fit py-4">
            {items.map((item, idx) => {
              const isActive = activeItem === idx;

              return (
                <div
                  key={idx}
                  className="cursor-pointer mb-6"
                  onClick={() => handleTitleClick(idx)}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <span
                      className={`text-xs font-bold tracking-widest transition-colors duration-300 ${
                        isActive ? 'text-[#E34222]' : 'text-[#045A38]/35'
                      }`}
                    >
                      {item.num}
                    </span>
                    <h3
                      className={`text-2xl lg:text-3xl font-bold transition-colors duration-300 ${
                        isActive ? 'text-[#045A38]' : 'text-[#045A38]/35'
                      }`}
                      style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
                    >
                      {item.title}
                    </h3>
                  </div>

                  <div
                    className="overflow-hidden transition-all duration-500 pl-7"
                    style={{
                      maxHeight: isActive ? '160px' : '0px',
                      opacity: isActive ? 1 : 0,
                      marginBottom: isActive ? '16px' : '0px'
                    }}
                  >
                    <p
                      className="text-sm lg:text-base leading-relaxed text-[#045A38]/75"
                      style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
                    >
                      {item.description}
                    </p>
                  </div>

                  {idx < items.length - 1 && (
                    <div
                      className={`border-t transition-colors duration-300 ${
                        isActive ? 'border-[#E34222]' : 'border-[#045A38]/15'
                      }`}
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="md:col-span-8 space-y-24 min-w-0">
            {items.map((item, idx) => {
              const isActive = activeItem === idx;

              return (
                <div
                  key={idx}
                  id={`photo-item-${idx}`}
                  data-index={idx}
                  className="photo-item flex items-center justify-center"
                >
                  <div
                    className={`w-full transition-all duration-500 ${
                      isActive ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-60'
                    }`}
                  >
                    <div className="relative w-full aspect-video rounded-3xl overflow-hidden border border-[#045A38]/15 bg-[#EFE7DA] shadow-xl">
                      <Image
                        src={item.photoPath}
                        alt={item.title}
                        fill
                        className="object-cover"
                        priority={idx === 0}
                      />
                      <div className="absolute top-4 left-4 bg-[#045A38] text-[#EFE7DA] px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wider">
                        {item.num} — {item.title}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile Layout */}
        <div className="md:hidden space-y-12">
          {items.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 24 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="space-y-4"
            >
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#E34222]">{item.num}</span>
                <h3 className="text-2xl font-bold text-[#045A38]">{item.title}</h3>
              </div>
              <p className="text-sm text-[#045A38]/75 leading-relaxed">{item.description}</p>
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-[#045A38]/15 bg-[#EFE7DA] shadow-md">
                <Image
                  src={item.photoPath}
                  alt={item.title}
                  fill
                  className="object-cover"
                  priority={idx === 0}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
