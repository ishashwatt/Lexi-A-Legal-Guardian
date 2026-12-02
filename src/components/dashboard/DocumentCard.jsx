'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { deleteDocument } from '../../lib/dashboardService';
import { deleteDraft, getDraftById } from '../../lib/draftService';
import { createShareableSession } from '../../lib/shareSession';
import { useLanguage } from '../../context/LanguageContext';

export default function DocumentCard({ document: doc, onDelete }) {
  const { t } = useLanguage();
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDraft = doc.type === 'draft';
  const isAnalysis = doc.type === 'analysis';

  const getRiskBadge = (level) => {
    switch (level?.toLowerCase()) {
      case 'high':
        return { label: 'High Risk', cls: 'bg-[#E34222]/15 text-[#E34222] border-[#E34222]/30' };
      case 'medium':
        return { label: 'Medium Risk', cls: 'bg-amber-600/15 text-amber-800 border-amber-600/30' };
      case 'low':
        return { label: 'Low Risk', cls: 'bg-[#045A38]/12 text-[#045A38] border-[#045A38]/25' };
      default:
        return { label: level || 'Reviewed', cls: 'bg-[#045A38]/10 text-[#045A38]/80 border-[#045A38]/20' };
    }
  };

  const handleViewReport = async () => {
    setLoading(true);
    try {
      if (isDraft) {
        router.push(`/drafter?view=${doc.id}`);
      } else if (isAnalysis) {
        const { doc: firestoreDoc, getDoc } = await import('firebase/firestore');
        const { db } = await import('../../lib/firebase');

        const docRef = firestoreDoc(db, 'analyses', doc.id);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) {
          throw new Error('Analysis document not found');
        }

        const fullData = docSnap.data();
        const analysisData = {
          documentName: doc.fileName,
          analysisResults: fullData.analysisResults || fullData.analysis || {},
          riskScore: doc.riskScore || 0,
          summary: doc.summary || '',
          voiceSummaryUrl: fullData.voiceSummaryUrl || null,
          chatHistory: fullData.chatHistory || [],
          actionItems: fullData.actionItems || [],
          obligations: fullData.obligations || [],
          clauses: fullData.clauses || [],
          risks: fullData.risks || [],
          positives: fullData.positives || [],
          userId: fullData.userId || 'anonymous',
          userEmail: fullData.userEmail || null,
        };

        const shareUrl = await createShareableSession(analysisData);
        const sessionId = shareUrl.split('/share/')[1];
        router.push(`/share/${sessionId}`);
      }
    } catch (error) {
      console.error('Error opening report:', error);
      alert('Failed to open report. Please try again.\n\nError: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmMessage = isDraft
      ? 'Are you sure you want to delete this draft? This action cannot be undone.'
      : (t('dashboard.documents.deleteConfirm') || 'Are you sure you want to delete this document? This action cannot be undone.');

    if (!window.confirm(confirmMessage)) return;

    setDeleting(true);
    try {
      if (isDraft) {
        await deleteDraft(doc.id);
      } else if (isAnalysis) {
        await deleteDocument(doc.id);
      }

      alert(isDraft ? 'Draft deleted successfully!' : (t('dashboard.documents.deleteSuccess') || 'Document deleted successfully!'));
      if (typeof onDelete === 'function') {
        onDelete(doc.id);
      } else {
        window.location.reload();
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert(`Failed to delete document.\n\nError: ${error.message}`);
    } finally {
      setDeleting(false);
    }
  };

  const handleDownload = async () => {
    try {
      if (isDraft) {
        const draftData = await getDraftById(doc.id);
        if (draftData.pdfBase64) {
          const byteCharacters = atob(draftData.pdfBase64);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const blob = new Blob([byteArray], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);

          const link = document.createElement('a');
          link.href = url;
          link.download = `${doc.fileName.replace(/[^a-z0-9]/gi, '_')}.pdf`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        } else {
          throw new Error('PDF not found for this draft');
        }
      } else if (isAnalysis) {
        const { doc: firestoreDoc, getDoc } = await import('firebase/firestore');
        const { db } = await import('../../lib/firebase');

        const docRef = firestoreDoc(db, 'analyses', doc.id);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          const data = docSnap.data();
          const analysisData = {
            fileName: doc.fileName,
            analyzedAt: doc.uploadDate,
            riskScore: doc.riskScore,
            riskLevel: doc.riskLevel,
            summary: doc.summary,
            fullAnalysis: data.fullAnalysis || data.analysis || data.analysisResults || data,
            exportedAt: new Date().toISOString()
          };

          const dataStr = JSON.stringify(analysisData, null, 2);
          const blob = new Blob([dataStr], { type: 'application/json' });
          const url = URL.createObjectURL(blob);

          const link = document.createElement('a');
          link.href = url;
          link.download = `${doc.fileName.replace(/\.[^/.]+$/, '')}_analysis.json`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }
      }
    } catch (error) {
      console.error('Download error:', error);
      alert('Failed to download. Please try again.\n\nError: ' + error.message);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    try {
      const date = new Date(dateString);
      return `${date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })} at ${date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      })}`;
    } catch {
      return 'Invalid date';
    }
  };

  const riskBadge = getRiskBadge(doc.riskLevel);

  return (
    <div className="bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl p-4 sm:p-5 transition-colors hover:border-[#045A38]/30">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Left: Document Info */}
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#045A38] text-[#F9EBD7]">
              {isDraft ? 'Draft' : 'Analysis'}
            </span>
            <h3 className="text-[#045A38] font-bold text-sm sm:text-base truncate">
              {doc.fileName}
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAnalysis && (
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${riskBadge.cls}`}>
                {riskBadge.label}
              </span>
            )}
            {isDraft && doc.jurisdiction && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2E2C9] text-[#045A38] border border-[#045A38]/15">
                {doc.jurisdiction}
              </span>
            )}
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2E2C9] text-[#045A38]/80">
              {isDraft ? 'Drafted' : 'Analyzed'}
            </span>
            <span className="text-[#045A38]/65 text-xs">
              {isDraft ? 'Created' : 'Uploaded'} on {formatDate(doc.uploadDate)}
            </span>
          </div>
        </div>

        {/* Right: Visible Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            onClick={handleViewReport}
            disabled={loading || deleting}
            className="px-4 py-1.5 rounded-full bg-[#045A38] hover:bg-[#E34222] text-[#F9EBD7] text-xs font-semibold transition-colors disabled:opacity-50"
          >
            {loading ? 'Opening...' : isDraft ? 'View / Edit' : 'View Report'}
          </button>

          <button
            onClick={handleDownload}
            disabled={loading || deleting}
            className="px-4 py-1.5 rounded-full bg-[#F2E2C9] hover:bg-[#045A38] text-[#045A38] hover:text-[#F9EBD7] border border-[#045A38]/20 text-xs font-semibold transition-colors disabled:opacity-50"
          >
            Download
          </button>

          <button
            onClick={handleDelete}
            disabled={loading || deleting}
            className="px-4 py-1.5 rounded-full bg-[#E34222]/15 hover:bg-[#E34222] text-[#E34222] hover:text-[#F9EBD7] text-xs font-semibold transition-colors disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
