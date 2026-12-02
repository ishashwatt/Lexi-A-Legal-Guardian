'use client';

import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { getStorageUsage, clearCache, deleteAllDocuments } from '../../lib/settingsService';
import { auth } from '../../lib/firebase';
import { useLanguage } from '../../context/LanguageContext';

export default function StorageSettings() {
  const { t } = useLanguage();
  const [storage, setStorage] = useState({
    documentCount: 0,
    sizeInMB: 0,
    analysesCount: 0,
    draftsCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadStorageInfo = useCallback(async (uid) => {
    setLoading(true);
    try {
      if (!uid) {
        setStorage({ documentCount: 0, sizeInMB: 0, analysesCount: 0, draftsCount: 0 });
        return;
      }
      const info = await getStorageUsage(uid);
      setStorage(info);
    } catch (error) {
      console.error('Error loading storage:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      loadStorageInfo(user?.uid || null);
    });

    return () => unsubscribe();
  }, [loadStorageInfo]);

  const handleClearCache = async () => {
    if (!confirm('Clear all cached data? This will not delete your saved documents.')) return;

    setClearing(true);
    try {
      await clearCache();
      alert(t('settings.storage.cacheCleared') || 'Cache cleared successfully!');
    } catch (error) {
      console.error('Clear cache error:', error);
      alert('Failed to clear cache');
    } finally {
      setClearing(false);
    }
  };

  const handleDeleteAll = async () => {
    const uid = auth?.currentUser?.uid;
    if (!uid) {
      alert('Please sign in first to delete saved cloud documents.');
      return;
    }
    if (!confirm(t('settings.storage.confirmDeleteAll') || 'Delete all documents? This cannot be undone!')) return;
    if (!confirm('Are you ABSOLUTELY sure? This will delete ALL analyses AND drafts! This CANNOT be undone!')) return;

    setDeleting(true);
    try {
      await deleteAllDocuments(uid);
      alert(t('settings.storage.documentsDeleted') || 'All documents deleted successfully');
      await loadStorageInfo(uid);
    } catch (error) {
      console.error('Delete all error:', error);
      alert('Failed to delete documents');
    } finally {
      setDeleting(false);
    }
  };

  const storagePercentage = Math.min((storage.sizeInMB / 1000) * 100, 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-[#F9EBD7] mb-1">
          {t('settings.storage.title') || 'Storage & History'}
        </h2>
        <p className="text-[#F9EBD7]/70 text-sm">
          Manage your cached data, document history, and storage usage.
        </p>
      </div>

      {/* Storage Usage */}
      <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
        <h3 className="text-[#F9EBD7] font-semibold mb-4">
          {t('settings.storage.storageUsed') || 'Storage Used'}
        </h3>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-[#F9EBD7]/30 border-t-[#F9EBD7]" />
          </div>
        ) : (
          <>
            {/* Storage Bar */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[#F9EBD7]/75 text-sm">
                  {storage.sizeInMB} MB {t('settings.storage.of') || 'of'} 1 GB
                </span>
                <span className="text-[#F9EBD7]/75 text-sm">{storagePercentage.toFixed(1)}%</span>
              </div>
              <div className="w-full h-2.5 bg-[#F9EBD7]/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F9EBD7] transition-all duration-500 rounded-full"
                  style={{ width: `${storagePercentage}%` }}
                />
              </div>
            </div>

            {/* Document Count Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 bg-[#F9EBD7]/10 rounded-xl border border-[#F9EBD7]/15">
                <p className="text-[#F9EBD7]/70 text-xs mb-1">Total Documents</p>
                <p className="text-[#F9EBD7] font-bold text-2xl">{storage.documentCount}</p>
              </div>

              <div className="p-4 bg-[#F9EBD7]/10 rounded-xl border border-[#F9EBD7]/15">
                <p className="text-[#F9EBD7]/70 text-xs mb-1">Analyses</p>
                <p className="text-[#F9EBD7] font-bold text-2xl">{storage.analysesCount || 0}</p>
              </div>

              <div className="p-4 bg-[#F9EBD7]/10 rounded-xl border border-[#F9EBD7]/15">
                <p className="text-[#F9EBD7]/70 text-xs mb-1">Drafts</p>
                <p className="text-[#F9EBD7] font-bold text-2xl">{storage.draftsCount || 0}</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Clear Cache */}
      <div className="bg-[#F9EBD7]/10 border border-[#F9EBD7]/15 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-[#F9EBD7] font-semibold mb-1">
              {t('settings.storage.clearCache') || 'Clear Cache'}
            </h3>
            <p className="text-[#F9EBD7]/70 text-sm">
              Remove temporary session files and cached browser data without deleting saved documents.
            </p>
          </div>
          <button
            onClick={handleClearCache}
            disabled={clearing}
            className="px-5 py-2.5 bg-[#F9EBD7] text-[#045A38] hover:bg-[#F2E2C9] rounded-full transition-colors font-semibold text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {clearing ? 'Clearing...' : (t('settings.storage.clearCache') || 'Clear Cache')}
          </button>
        </div>
      </div>

      {/* Delete All Documents */}
      <div className="bg-[#E34222]/15 rounded-2xl p-6 border border-[#E34222]/40">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex-1">
            <h3 className="text-[#F9EBD7] font-semibold mb-1">
              {t('settings.storage.deleteAllDocuments') || 'Delete All Documents'}
            </h3>
            <p className="text-[#F9EBD7]/80 text-sm">
              Permanently delete <strong>all saved analyses and drafts</strong> from your history. This action cannot be undone.
            </p>
          </div>
          <button
            onClick={handleDeleteAll}
            disabled={deleting}
            className="px-5 py-2.5 bg-[#E34222] hover:bg-[#c93518] text-[#F9EBD7] rounded-full transition-colors font-semibold text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
          >
            {deleting ? 'Deleting...' : (t('settings.storage.deleteAllDocuments') || 'Delete All Documents')}
          </button>
        </div>
      </div>
    </div>
  );
}
