'use client';

import { motion, AnimatePresence } from 'framer-motion';

export default function SuccessModal({ isOpen, message }) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 flex items-center justify-center z-[200] bg-[#045A38]/30 backdrop-blur-sm pointer-events-none"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="bg-[#F9EBD7] border border-[#045A38]/15 rounded-3xl shadow-2xl p-8 max-w-sm w-full mx-4 text-center pointer-events-auto"
          >
            <div className="w-14 h-14 mx-auto mb-4 bg-[#045A38] rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-[#F9EBD7]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2
              className="text-3xl text-[#045A38] mb-1"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
            >
              {message || 'Success'}
            </h2>
            <p className="text-xs text-[#045A38]/65">Redirecting to your workspace...</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
