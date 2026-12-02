"use client";

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

export default function ShareBanner() {
  const router = useRouter();

  return (
    <motion.div
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 bg-[#045A38] text-[#F9EBD7] border-b border-[#F9EBD7]/15 shadow-md"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-[#E34222] flex-shrink-0" />
            <div>
              <h3 className="text-sm sm:text-base font-bold">
                Viewing a Shared Analysis
              </h3>
              <p className="text-xs text-[#F9EBD7]/75">
                Read-only snapshot of a legal document review.
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push('/home')}
            className="px-5 py-2 rounded-full bg-[#F9EBD7] text-[#045A38] hover:bg-[#E34222] hover:text-[#F9EBD7] text-xs sm:text-sm font-semibold transition-colors"
          >
            Start Your Own Analysis →
          </button>
        </div>
      </div>
    </motion.div>
  );
}
