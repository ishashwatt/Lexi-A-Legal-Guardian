'use client';

import { useState } from 'react';
import { exportUserData } from '../../lib/settingsService';
import { auth } from '../../lib/firebase';
import { useLanguage } from '../../context/LanguageContext';

export default function PrivacySettings() {
  const { t } = useLanguage();
  const [exporting, setExporting] = useState(false);

  const handleExportData = async () => {
    const uid = auth?.currentUser?.uid;
    if (!uid) {
      alert('Please sign in to export your account data.');
      return;
    }
    setExporting(true);
    try {
      await exportUserData(uid);
      alert(t('settings.privacy.downloadData.success') || 'Data exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      alert(t('settings.privacy.downloadData.error') || 'Failed to export data');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#F9EBD7] mb-1">
          {t('settings.privacy.title') || 'Privacy & Data'}
        </h2>
        <p className="text-[#F9EBD7]/70 text-sm">
          Export your saved data and review how your documents are handled.
        </p>
      </div>

      {/* Download Data */}
      <div className="bg-[#F9EBD7]/10 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-[#F9EBD7] font-semibold mb-1">
              {t('settings.privacy.downloadData.title') || 'Download Your Data'}
            </h3>
            <p className="text-[#F9EBD7]/70 text-sm">
              {t('settings.privacy.downloadData.description') || 'Export your profile, analyses, and drafts as a JSON file.'}
            </p>
          </div>
          <button
            onClick={handleExportData}
            disabled={exporting}
            className="px-5 py-2.5 bg-[#F9EBD7] text-[#045A38] hover:bg-[#E34222] hover:text-[#F9EBD7] rounded-full transition-colors font-semibold text-xs sm:text-sm disabled:opacity-50 whitespace-nowrap"
          >
            {exporting ? 'Exporting...' : (t('settings.privacy.downloadData.button') || 'Export Data')}
          </button>
        </div>
      </div>

      {/* Privacy Policy Link */}
      <div className="bg-[#F9EBD7]/10 rounded-2xl p-6">
        <h3 className="text-[#F9EBD7] font-semibold mb-1">Your Privacy Matters</h3>
        <p className="text-[#F9EBD7]/75 text-sm leading-relaxed">
          Your saved analyses and drafts belong to you and can be exported or deleted anytime. Read our{' '}
          <a href="/FooterComponents/privacy" className="text-[#E34222] font-semibold hover:underline">
            Privacy &amp; AI Disclaimer
          </a>{' '}
          for full details.
        </p>
      </div>
    </div>
  );
}
