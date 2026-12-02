"use client";

import { useState, useEffect } from 'react';
import ShareBanner from './ShareBanner';
import RiskMeter from '../features/RiskMeter';
import DetailedSummary from '../features/DetailedSummary';
import ActionItems from '../features/ActionItems';
import ClauseSeverityCards from '../features/ClauseSeverityCards';
import ObligationsTimeline from '../features/ObligationsTimeline';
import VoiceSummary from '../features/VoiceSummary';

export default function SharedAnalysisView({ sessionData }) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 300);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#045A38]/20 border-t-[#045A38] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#045A38] text-sm font-semibold">Loading shared analysis...</p>
        </div>
      </div>
    );
  }

  const analysis = sessionData.analysisResults || {};
  const detailedInput = {
    ...analysis,
    summary: analysis.summary || sessionData.summary,
    metadata: analysis.metadata || { fileName: sessionData.documentName }
  };

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] pb-16"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      <ShareBanner />

      <div className="pt-28 pb-12 px-5 sm:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-10 pb-6 border-b border-[#045A38]/15">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">
              Shared Report
            </p>
            <h1
              className="text-3xl sm:text-5xl text-[#045A38] mb-2"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              {sessionData.documentName}
            </h1>
            <p className="text-sm text-[#045A38]/65">
              Shared on {new Date(sessionData.timestamp).toLocaleDateString()}
            </p>
          </div>

          <div className="space-y-10">
            {/* Voice Summary */}
            {analysis && Object.keys(analysis).length > 0 && (
              <VoiceSummary analysis={analysis} />
            )}

            {/* Risk Meter */}
            {sessionData.riskScore !== undefined && (
              <div className="bg-[#F2E2C9]/60 border border-[#045A38]/15 rounded-3xl p-6">
                <RiskMeter score={sessionData.riskScore} riskLevel={analysis?.riskLevel} />
              </div>
            )}

            {/* Detailed Summary */}
            {(sessionData.summary || analysis?.summary) && (
              <DetailedSummary analysis={detailedInput} />
            )}

            {/* Action Items */}
            {sessionData.actionItems && sessionData.actionItems.length > 0 && (
              <div className="bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8">
                <h2
                  className="text-2xl sm:text-3xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Action Items
                </h2>
                <ActionItems actionItems={sessionData.actionItems} />
              </div>
            )}

            {/* Flagged Clauses */}
            {sessionData.clauses && sessionData.clauses.length > 0 && (
              <div className="bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8">
                <h2
                  className="text-2xl sm:text-3xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Flagged Clauses
                </h2>
                <ClauseSeverityCards clauses={sessionData.clauses} />
              </div>
            )}

            {/* Obligations Timeline */}
            {sessionData.obligations && sessionData.obligations.length > 0 && (
              <div className="bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8">
                <h2
                  className="text-2xl sm:text-3xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Obligations Timeline
                </h2>
                <ObligationsTimeline obligations={sessionData.obligations} keyDates={analysis?.keyDates || []} />
              </div>
            )}

            {/* Chat History */}
            {sessionData.chatHistory && sessionData.chatHistory.length > 0 && (
              <div className="bg-[#F2E2C9] border border-[#045A38]/15 rounded-3xl p-6 sm:p-8">
                <h2
                  className="text-2xl sm:text-3xl text-[#045A38] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Conversation History
                </h2>
                <div className="space-y-3">
                  {sessionData.chatHistory.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-4 rounded-2xl border ${
                        msg.role === 'user'
                          ? 'bg-[#045A38] text-[#F9EBD7] border-[#045A38] sm:ml-12'
                          : 'bg-[#F9EBD7] text-[#045A38] border-[#045A38]/15 sm:mr-12'
                      }`}
                    >
                      <p className="text-xs font-bold uppercase tracking-wider opacity-70 mb-1">
                        {msg.role === 'user' ? 'You' : 'Lexi AI'}
                      </p>
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer Note */}
            <div className="p-6 bg-[#F2E2C9] border border-[#045A38]/15 rounded-2xl text-center">
              <p className="text-[#045A38] text-sm font-semibold mb-1">
                Shared Analysis • Read-Only View
              </p>
              <p className="text-[#045A38]/70 text-xs">
                This analysis is AI-generated and provided for informational purposes only.
                It does not constitute legal advice. Consult with a qualified legal professional for important documents.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
