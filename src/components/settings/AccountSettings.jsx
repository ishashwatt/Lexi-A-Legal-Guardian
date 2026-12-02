'use client';

import { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { auth } from '../../lib/firebase';
import ChangePasswordModal from './modals/ChangePasswordModal';
import DeleteAccountModal from './modals/DeleteAccountModal';

export default function AccountSettings({ userData, onUpdate }) {
  const { t } = useLanguage();
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  return (
    <>
      {/* Modals */}
      <ChangePasswordModal
        isOpen={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onUpdate={onUpdate}
      />

      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
      />

      <div className="space-y-6">
        
        {/* Header */}
        <div>
          <h2 className="text-2xl font-bold text-[#F9EBD7] mb-1">
            {t('settings.account.title') || 'Account Settings'}
          </h2>
          <p className="text-[#F9EBD7]/70 text-sm">
            Manage your account security and preferences.
          </p>
        </div>

        {/* Change Password */}
        <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-[#F9EBD7] font-semibold mb-1">
                {t('settings.account.changePassword.title') || 'Change Password'}
              </h3>
              <p className="text-[#F9EBD7]/70 text-sm">
                Update your password to keep your account secure.
              </p>
            </div>
            <button
              onClick={() => setShowPasswordModal(true)}
              className="px-5 py-2.5 bg-[#F9EBD7] text-[#045A38] hover:bg-[#F2E2C9] rounded-full transition-colors font-semibold text-xs sm:text-sm whitespace-nowrap shadow-sm"
            >
              {t('settings.account.changePassword.button') || 'Change Password'}
            </button>
          </div>
        </div>

        {/* Email Verification Status */}
        <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-[#F9EBD7] font-semibold mb-1">Email Verification</h3>
              <p className="text-[#F9EBD7]/75 text-sm mb-3">
                Your email: <span className="text-[#F9EBD7] font-medium">{userData?.email || 'Not signed in'}</span>
              </p>
              <div className="flex items-center gap-2">
                {userData?.email ? (
                  <span className="px-3 py-1 bg-[#F9EBD7]/15 text-[#F9EBD7] rounded-full text-xs font-semibold">
                    Verified
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-[#F9EBD7]/10 text-[#F9EBD7]/75 rounded-full text-xs font-semibold">
                    Guest Mode
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Account Created Date */}
        <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-[#F9EBD7] font-semibold mb-1">Account Created</h3>
              <p className="text-[#F9EBD7]/75 text-sm">
                {(() => {
                  const raw = userData?.createdAt;
                  if (!raw) return 'Not available';
                  const parsed = typeof raw?.toDate === 'function'
                    ? raw.toDate()
                    : raw?.seconds
                      ? new Date(raw.seconds * 1000)
                      : new Date(raw);
                  return Number.isNaN(parsed.getTime())
                    ? 'Not available'
                    : parsed.toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      });
                })()}
              </p>
            </div>
          </div>
        </div>

        {/* Delete Account (Danger Zone) */}
        <div className="bg-[#E34222]/15 border border-[#E34222]/40 rounded-2xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
              <h3 className="text-[#F9EBD7] font-semibold mb-1">
                {t('settings.account.deleteAccount.title') || 'Delete Account'}
              </h3>
              <p className="text-[#F9EBD7]/80 text-sm">
                {t('settings.account.deleteAccount.description') || 'Permanently delete your account and all data. This action cannot be undone.'}
              </p>
            </div>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="px-5 py-2.5 bg-[#E34222] hover:bg-[#c93518] text-[#F9EBD7] rounded-full transition-colors font-semibold text-xs sm:text-sm whitespace-nowrap"
            >
              {t('settings.account.deleteAccount.button') || 'Delete Account'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}