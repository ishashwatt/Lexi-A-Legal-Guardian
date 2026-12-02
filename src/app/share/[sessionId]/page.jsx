"use client";

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getSharedSession } from '../../../lib/shareSession';
import SharedAnalysisView from '../../../components/share/SharedAnalysisView';

export default function SharedSessionPage() {
  const params = useParams();
  const router = useRouter();
  const [sessionData, setSessionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadSession = async () => {
      try {
        const sessionId = params.sessionId;
        
        if (!sessionId) {
          setError('Invalid session ID');
          setLoading(false);
          return;
        }

        const data = await getSharedSession(sessionId);
        
        if (!data) {
          setError('Session not found or expired');
          setLoading(false);
          return;
        }

        setSessionData(data);
        
        // ✅ NEW: Store detailedSummary in sessionStorage for /detailed-summary page
        if (data.detailedSummary) {
          sessionStorage.setItem('detailedSummary', data.detailedSummary);
          console.log('✅ Detailed summary loaded into sessionStorage');
        }
        
        // ✅ NEW: Also store analysis data for /detailed-summary page
        if (data) {
          const analysisForStorage = {
            metadata: data.metadata,
            analysisResults: data.analysisResults,
            summary: data.summary,
            flaggedClauses: data.flaggedClauses,
            riskScore: data.riskScore,
            documentType: data.documentType
          };
          sessionStorage.setItem('current_document_analysis', JSON.stringify(analysisForStorage));
          console.log('✅ Analysis data loaded into sessionStorage');
        }
        
        setLoading(false);
      } catch (err) {
        console.error('Error loading session:', err);
        setError('Failed to load session');
        setLoading(false);
      }
    };

    loadSession();
  }, [params.sessionId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#045A38]/20 border-t-[#045A38] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#045A38] text-sm font-semibold">Loading shared analysis...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] text-[#045A38] flex items-center justify-center px-4">
        <div className="text-center max-w-md p-8 rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">Unavailable</p>
          <h1
            className="text-3xl text-[#045A38] mb-3"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
          >
            {error}
          </h1>
          <p className="text-sm text-[#045A38]/75 mb-6">
            This shared link may be invalid or expired.
          </p>
          <button
            onClick={() => router.push('/intro')}
            className="px-6 py-3 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] font-semibold text-sm transition-colors"
          >
            Go to Home →
          </button>
        </div>
      </div>
    );
  }

  return <SharedAnalysisView sessionData={sessionData} />;
}