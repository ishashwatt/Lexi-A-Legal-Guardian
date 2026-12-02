'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AnimatePresence } from 'framer-motion';
import { deleteAccount } from '../../../lib/settingsService';
import { auth } from '../../../lib/firebase';
import { useLanguage } from '../../../context/LanguageContext';

export default function DeleteAccountModal({ isOpen, onClose }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentUser = auth?.currentUser;
  const requiresPassword = currentUser?.providerData?.some(p => p.providerId === 'password') ?? true;

  const handleDelete = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await deleteAccount(password);
      alert(t('settings.account.deleteAccount.success') || 'Account deleted successfully');
      router.push('/intro');
    } catch (err) {
      setError(err.message || (t('settings.account.deleteAccount.error') || 'Failed to delete account'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            onClick={onClose}
            className="fixed inset-0 bg-[#045A38]/45 backdrop-blur-sm z-[100]"
          />

          {/* Modal */}
          <div className="fixed inset-0 flex items-center justify-center z-[101] p-4">
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/20 rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl"
            >
              {/* Title */}
              <div className="mb-4">
                <span className="inline-block px-3 py-1 rounded-full bg-[#E34222]/15 text-[#E34222] text-xs font-semibold mb-2">
                  Permanent Action
                </span>
                <h2 className="text-2xl font-bold text-[#E34222] mb-1">
                  {t('settings.account.deleteAccount.confirmTitle') || 'Delete Account?'}
                </h2>
                <p className="text-[#045A38]/75 text-sm">
                  {t('settings.account.deleteAccount.confirmMessage') || 'This action is permanent and cannot be undone. All your data will be deleted.'}
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleDelete} className="space-y-4">
                {/* Password Confirmation (for email/password accounts) */}
                {requiresPassword ? (
                  <div>
                    <label className="block text-[#045A38]/85 text-sm font-semibold mb-1.5">
                      {t('settings.account.deleteAccount.enterPassword') || 'Enter your password to confirm'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 pr-12 bg-[#F2E2C9]/70 border border-[#045A38]/20 rounded-xl text-[#045A38] placeholder-[#045A38]/45 focus:outline-none focus:ring-2 focus:ring-[#E34222]/40 transition-all"
                        placeholder="Enter your password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#045A38]/60 hover:text-[#045A38] transition-colors"
                      >
                        {showPassword ? (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.542 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                          </svg>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#045A38]/80 bg-[#F2E2C9]/70 border border-[#045A38]/15 rounded-xl p-3">
                    You will be asked to re-authenticate with Google before your account is permanently deleted.
                  </p>
                )}

                {/* What will be deleted */}
                <div className="bg-[#E34222]/10 border border-[#E34222]/25 rounded-xl p-4">
                  <h3 className="text-[#E34222] font-semibold text-sm mb-2">What will be deleted:</h3>
                  <ul className="space-y-1 text-[#045A38]/80 text-xs">
                    <li>- Your profile and account data</li>
                    <li>- All saved analyses and drafts</li>
                    <li>- Saved preferences and settings</li>
                  </ul>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="p-3 bg-[#E34222]/15 border border-[#E34222]/30 rounded-xl text-[#E34222] text-sm">
                    {error}
                  </div>
                )}

                {/* Buttons */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 bg-[#045A38]/10 hover:bg-[#045A38]/15 rounded-full text-[#045A38] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t('common.buttons.cancel') || 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 px-4 py-2.5 bg-[#E34222] hover:bg-[#c93518] rounded-full text-[#F9EBD7] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Deleting...' : (t('settings.account.deleteAccount.confirmButton') || 'Delete Forever')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
