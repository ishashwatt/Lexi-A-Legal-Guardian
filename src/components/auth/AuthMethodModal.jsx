'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AuthMethodModal({ isOpen, onClose, onSelectMethod, email }) {
  const [selectedMethod, setSelectedMethod] = useState('email');

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-[#045A38]/40 backdrop-blur-sm z-[150]"
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[151] flex items-center justify-center p-4"
          >
            <div
              className="bg-[#F9EBD7] border border-[#045A38]/15 rounded-3xl shadow-2xl max-w-md w-full p-7 sm:p-8 text-[#045A38]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#045A38] text-[#F9EBD7] flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>

              <h2
                className="text-3xl text-center text-[#045A38] mb-2"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
              >
                Verify your account
              </h2>

              <p className="text-center text-[#045A38]/75 text-sm mb-6">
                Complete registration for{' '}
                <span className="font-semibold text-[#E34222] break-all">{email}</span>
              </p>

              <button
                type="button"
                onClick={() => setSelectedMethod('email')}
                className="w-full p-4 rounded-2xl border border-[#045A38] bg-[#F2E2C9] text-left mb-6 flex items-start gap-3"
              >
                <div className="w-4 h-4 rounded-full border-2 border-[#045A38] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <div className="w-2 h-2 bg-[#E34222] rounded-full" />
                </div>
                <div>
                  <p className="font-semibold text-sm text-[#045A38]">Email Verification Link</p>
                  <p className="text-xs text-[#045A38]/70 mt-0.5">
                    We&apos;ll confirm your email address before activating your dashboard.
                  </p>
                </div>
              </button>

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-3 rounded-full border border-[#045A38]/20 text-[#045A38] text-sm font-semibold hover:bg-[#F2E2C9] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => onSelectMethod?.(selectedMethod)}
                  className="flex-1 py-3 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] text-sm font-semibold transition-colors"
                >
                  Continue →
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
