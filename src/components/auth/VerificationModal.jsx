"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VerificationModal({
  isOpen,
  onClose,
  type,
  email,
  onResend
}) {
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(60);
      setCanResend(false);
      return;
    }

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          setCanResend(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen]);

  const handleResend = () => {
    if (canResend) {
      onResend?.();
      setCountdown(60);
      setCanResend(false);
    }
  };

  if (!isOpen) return null;

  const content = {
    'forgot-password': {
      title: 'Check your email',
      message: 'We sent a password reset link to',
      instruction: 'Click the link in your email to reset your password. Check your spam folder if you do not see it.'
    },
    'email-verification': {
      title: 'Verify your email',
      message: 'We sent a verification link to',
      instruction: 'Click the link in your email to verify your account and complete signup.'
    }
  };

  const current = content[type] || content['email-verification'];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#045A38]/40 backdrop-blur-sm z-[100]"
          />

          <div className="fixed inset-0 flex items-center justify-center z-[101] p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#F9EBD7] border border-[#045A38]/15 rounded-3xl shadow-2xl max-w-md w-full p-8 text-center text-[#045A38]"
            >
              <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-[#045A38] text-[#F9EBD7] flex items-center justify-center">
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>

              <h2
                className="text-3xl text-[#045A38] mb-2"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
              >
                {current.title}
              </h2>

              <p className="text-sm text-[#045A38]/75 mb-1">{current.message}</p>
              <p className="text-sm font-bold text-[#E34222] break-all mb-4">{email}</p>
              <p className="text-xs text-[#045A38]/70 leading-relaxed mb-6">{current.instruction}</p>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] font-semibold text-sm transition-colors"
                >
                  Done
                </button>

                {type === 'email-verification' && (
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={!canResend}
                    className="w-full py-2.5 rounded-full text-xs font-semibold text-[#045A38]/75 hover:text-[#E34222] disabled:opacity-50 transition-colors"
                  >
                    {canResend ? 'Resend verification email' : `Resend available in ${countdown}s`}
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
