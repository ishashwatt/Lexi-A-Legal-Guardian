"use client";

import { useState, useEffect } from "react";
import { setDocumentAnalysis } from '../lib/documentContext';
import { exportOfficialReportPDF } from '../lib/exportReportPdf';
import { useAnalysis } from '../context/AnalysisContext';
import { motion, AnimatePresence } from "framer-motion";
import VoiceSummary from "./features/VoiceSummary";
import DetailedSummary from "./features/DetailedSummary";
import AnalysisNav from "./ui/AnalysisNav";
import RiskMeter from "./features/RiskMeter";
import ClauseSeverityCards from "./features/ClauseSeverityCards";
import ObligationsTimeline from "./features/ObligationsTimeline";
import DocumentHeatmap from "./features/DocumentHeatmap";
import ComparativeCharts from "./features/ComparativeCharts";
import RiskRadarChart from "./features/RiskRadarChart";
import PositiveClausesCarousel from "./features/PositiveClausesCarousel";
import ActionItems from "./features/ActionItems";
import FinalVerdictBar from "./features/FinalVerdictBar";

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -60 },
  transition: { duration: 0.6, ease: [0.6, -0.05, 0.01, 0.99] }
};

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1
    }
  }
};

export default function AnalysisResults({ analysisResult, onExportAnalysis, onAnalyzeAnother, uploadSectionRef }) {
  const [expandedClauses, setExpandedClauses] = useState({});
  const { saveAnalysis } = useAnalysis();
  const [showChatbotHint, setShowChatbotHint] = useState(true);
  const [activeSection, setActiveSection] = useState('overview');
  const [exportProgress, setExportProgress] = useState({
    isExporting: false,
    progress: 0,
    total: 5,
    message: ''
  });

  const analysis = analysisResult;
  
  // ✅ STORE ANALYSIS IN CONTEXT AND SESSIONSTORAGE
  useEffect(() => {
    if (analysis && analysis.metadata) {
      // Store in both context and sessionStorage
      setDocumentAnalysis(analysis, analysis.metadata.fileName);
      console.log('✅ Analysis stored in context and sessionStorage:', analysis);
      
      // SAVE TO ANALYSIS CONTEXT FOR SHARING
      saveAnalysis({
        documentName: analysis.metadata?.fileName || 'Document',
        analysisResults: analysis,
        riskScore: analysis.overallRiskScore,
        summary: analysis.executiveSummary || analysis.summary,
        chatHistory: [],
        actionItems: analysis.actionItems,
        obligations: analysis.obligations,
        clauses: analysis.flaggedClauses,
        risks: analysis.riskCategories,
        positives: analysis.positiveProvisions,
        userId: localStorage.getItem('username') || 'anonymous',
        userEmail: localStorage.getItem('userEmail') || null
      });
      console.log('✅ Analysis saved to AnalysisContext for sharing');
    }
  }, [analysis, saveAnalysis]);

  // ✅ LOCK BODY SCROLL WHEN PDF MODAL IS OPEN
  useEffect(() => {
    if (exportProgress.isExporting) {
      const scrollY = window.scrollY;
      
      // Lock body scroll
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
      
      return () => {
        // Restore scroll when modal closes
        document.body.style.overflow = '';
        document.body.style.position = '';
        document.body.style.top = '';
        document.body.style.width = '';
        window.scrollTo(0, scrollY);
      };
    }
  }, [exportProgress.isExporting]);

  const handleExportPDF = async () => {
    try {
      setExportProgress({
        isExporting: true,
        progress: 1,
        total: 2,
        message: 'Formatting official A4 report...'
      });

      await exportOfficialReportPDF(analysisResult);

      setExportProgress({
        isExporting: true,
        progress: 2,
        total: 2,
        message: 'Downloading PDF...'
      });

      await new Promise(resolve => setTimeout(resolve, 350));
    } catch (error) {
      console.error('PDF Export Error:', error);
      alert(`Failed to export PDF: ${error.message}\n\nPlease try refreshing the page.`);
    } finally {
      setExportProgress({
        isExporting: false,
        progress: 0,
        total: 2,
        message: ''
      });
    }
  };
  
  if (!analysis) return null;

  const criticalCount = analysis.flaggedClauses?.filter(c => c.severity === 'critical').length || 0;
  const warningCount = analysis.flaggedClauses?.filter(c => c.severity === 'warning').length || 0;
  const positiveCount = analysis.positiveProvisions?.length || 0;
  const actionCount = analysis.actionItems?.length || 0;

  return (
    <motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="relative w-full min-h-screen px-4 sm:px-6 md:pl-24 lg:pr-10 py-14 lg:py-20 overflow-x-hidden bg-[#F9EBD7] text-[#045A38] border-t border-[#045A38]/12"
      data-results-section
    >
      {/* PDF GENERATION OVERLAY */}
      <AnimatePresence>
        {exportProgress.isExporting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#045A38]/45 backdrop-blur-sm p-4"
          >
            <div className="relative bg-[#F9EBD7] text-[#045A38] rounded-3xl p-8 sm:p-10 border border-[#045A38]/20 shadow-2xl max-w-md w-full">
              <div className="w-12 h-12 mx-auto mb-5 rounded-2xl bg-[#045A38] text-[#F9EBD7] flex items-center justify-center font-bold text-sm tracking-wider">
                PDF
              </div>

              <h3
                className="text-2xl text-[#045A38] text-center mb-2"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
              >
                Generating PDF Report
              </h3>

              <p className="text-[#045A38]/75 text-center mb-6 text-sm">
                {exportProgress.message}
              </p>

              <div className="w-full bg-[#F2E2C9] rounded-full h-2.5 mb-3 overflow-hidden">
                <motion.div
                  className="h-full bg-[#045A38] rounded-full"
                  initial={{ width: '0%' }}
                  animate={{
                    width: `${(exportProgress.progress / exportProgress.total) * 100}%`
                  }}
                  transition={{ duration: 0.4 }}
                />
              </div>

              <p className="text-center text-[#045A38]/75 text-xs font-medium">
                {exportProgress.progress} of {exportProgress.total} sections completed
              </p>
              <p className="text-center text-[#045A38]/55 text-xs mt-2">
                Please wait... This may take 20-30 seconds
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Hero Header */}
        <motion.div
          variants={fadeInUp}
          initial="initial"
          animate="animate"
          className="text-center mb-10"
        >
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#045A38]/10 text-[#045A38] text-xs font-bold uppercase tracking-[0.18em] mb-4">
            Analysis Complete
          </span>
          <h2
            className="text-4xl sm:text-5xl lg:text-6xl text-[#045A38] leading-[1.04] tracking-[-0.02em] mb-4"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Contract <span className="text-[#E34222]">Breakdown</span>
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-[#045A38]/80">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#F2E2C9] border border-[#045A38]/15 rounded-full font-medium">
              <span className="w-2 h-2 bg-[#045A38] rounded-full" />
              {analysis.documentType}
            </span>
            {onAnalyzeAnother && (
              <button
                onClick={onAnalyzeAnother}
                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#E34222]/12 hover:bg-[#E34222] text-[#E34222] hover:text-[#F9EBD7] border border-[#E34222]/25 text-xs font-semibold transition-colors"
                title="Close and clear this analysis"
              >
                <span>Clear Analysis</span>
                <span>×</span>
              </button>
            )}
          </div>
        </motion.div>

        {/* AI Voice Summary */}
        <VoiceSummary analysis={analysis} />

        {/* Detailed Summary */}
        <DetailedSummary analysis={analysis} />

        {/* Section Heading */}
        <motion.div
          variants={fadeInUp}
          className="text-center mt-16 mb-10"
        >
          <h2
            className="text-3xl sm:text-4xl lg:text-5xl text-[#045A38] mb-3 tracking-tight"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            In-Depth Analysis <span className="text-[#E34222]">Dashboard</span>
          </h2>
          <p className="text-[#045A38]/70 text-sm sm:text-base font-medium">
            Detailed risk assessment, clause breakdown, and actionable insights
          </p>
        </motion.div>

        {/* Navigation Bar */}
        <AnalysisNav
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onExport={handleExportPDF}
          exportProgress={exportProgress}
        />

        {/* Dashboard Content */}
        <div data-export-content className="export-wrapper">

        {/* AI Chatbot Hint */}
        <AnimatePresence>
          {showChatbotHint && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              className="mb-8"
            >
              <div className="bg-[#045A38] text-[#F9EBD7] rounded-2xl p-5 shadow-md">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1">
                    <h4 className="text-sm sm:text-base font-semibold text-[#F9EBD7] mb-0.5">
                      Ask AI About This Analysis
                    </h4>
                    <p className="text-[#F9EBD7]/80 text-xs sm:text-sm">
                      Click the chat button below or in the bottom-right corner for detailed explanations.
                    </p>
                  </div>
                  <button
                    onClick={() => setShowChatbotHint(false)}
                    aria-label="Dismiss hint"
                    className="text-[#F9EBD7]/70 hover:text-[#F9EBD7] transition-colors p-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Content */}
        <motion.div
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="space-y-8"
        >
          {/* OVERVIEW Section */}
          {activeSection === 'overview' && (
            <>
              <motion.div variants={fadeInUp}>
                <div className="flex items-center justify-between mb-6">
                  <h3
                    className="text-2xl text-[#045A38]"
                    style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                  >
                    Risk Assessment
                  </h3>
                </div>
                <RiskMeter score={analysis.overallRiskScore} riskLevel={analysis.riskLevel} />
                <div className="mt-6 p-4 bg-[#F2E2C9] border border-[#045A38]/15 rounded-2xl">
                  <p className="text-[#045A38] text-sm font-medium leading-relaxed">
                    {analysis.riskLevel === 'High' && 'High Risk: This contract requires immediate attention and legal review.'}
                    {analysis.riskLevel === 'Medium' && 'Medium Risk: Review carefully and consider negotiating key terms.'}
                    {analysis.riskLevel === 'Low' && 'Low Risk: This contract appears generally favorable.'}
                  </p>
                </div>
              </motion.div>

              <motion.div variants={fadeInUp}>
                <FinalVerdictBar finalVerdict={analysis.finalVerdict} flaggedClauses={analysis.flaggedClauses} />
              </motion.div>
            </>
          )}

          {/* RISKS Section */}
          {activeSection === 'risks' && (
            <div className="space-y-8 bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8 shadow-sm">
              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Risk Distribution Analysis
                </h3>
                <RiskRadarChart riskCategories={analysis.riskCategories} />
              </motion.div>

              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Document Risk Heatmap
                </h3>
                <DocumentHeatmap
                  clauses={analysis.flaggedClauses}
                  totalPages={analysis.metadata?.pageCount || 10}
                />
              </motion.div>

              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Industry Benchmark
                </h3>
                <ComparativeCharts
                  industryComparison={analysis.industryComparison}
                  metadata={analysis.metadata}
                />
              </motion.div>
            </div>
          )}

          {/* CLAUSES Section */}
          {activeSection === 'clauses' && (
            <div className="space-y-8 bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8 shadow-sm">
              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Flagged Clauses
                </h3>
                <ClauseSeverityCards clauses={analysis.flaggedClauses} />
              </motion.div>

              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Protective Provisions
                </h3>
                <PositiveClausesCarousel positiveProvisions={analysis.positiveProvisions} />
              </motion.div>
            </div>
          )}

          {/* ACTIONS Section */}
          {activeSection === 'actions' && (
            <div className="space-y-8 bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8 shadow-sm">
              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Recommended Actions
                </h3>
                <ActionItems
                  actionItems={analysis.actionItems}
                  negotiationPoints={analysis.negotiationPoints}
                />
              </motion.div>

              {analysis.missingClauses && analysis.missingClauses.length > 0 && (
                <motion.div variants={fadeInUp}>
                  <h3
                    className="text-2xl text-[#F9EBD7] mb-5"
                    style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                  >
                    Missing Critical Clauses
                  </h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {analysis.missingClauses.map((missing, index) => (
                      <div
                        key={index}
                        className="bg-[#F9EBD7] text-[#045A38] rounded-2xl p-5 border border-[#E34222]/30"
                      >
                        <h4 className="font-semibold text-[#E34222] text-sm mb-2">{missing.clause}</h4>
                        <p className="text-[#045A38]/80 text-xs mb-3">{missing.importance}</p>
                        <div className="bg-[#F2E2C9] rounded-xl p-3">
                          <p className="text-[#045A38] text-xs">{missing.suggestion}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          )}

          {/* TIMELINE Section */}
          {activeSection === 'timeline' && (
            <div className="bg-[#045A38] text-[#F9EBD7] rounded-3xl p-6 sm:p-8 shadow-sm">
              <motion.div variants={fadeInUp}>
                <h3
                  className="text-2xl text-[#F9EBD7] mb-5"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Timeline &amp; Obligations
                </h3>
                <ObligationsTimeline
                  obligations={analysis.obligations}
                  keyDates={analysis.keyDates}
                />
              </motion.div>
            </div>
          )}

          {/* Legal Disclaimer */}
          <motion.div variants={fadeInUp}>
            <div className="bg-[#F2E2C9] border border-[#045A38]/15 rounded-2xl p-6 text-center">
              <p className="text-[#045A38] text-sm font-semibold mb-1">
                AI-Powered Analysis • Professional Review Recommended
              </p>
              <p className="text-[#045A38]/70 text-xs">
                This analysis is provided for informational purposes only and does not constitute legal advice.
                Always consult with a qualified legal professional for important documents.
              </p>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div
            variants={fadeInUp}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-6"
          >
            <button
              onClick={() => {
                document.body.classList.add("show-chatbot");
                setShowChatbotHint(false);
              }}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#045A38] hover:bg-[#E34222] rounded-full font-semibold text-[#F9EBD7] text-sm transition-colors flex items-center justify-center gap-2.5 shadow-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Ask AI Questions
            </button>

            <button
              onClick={onAnalyzeAnother}
              className="w-full sm:w-auto px-8 py-3.5 bg-[#F2E2C9] hover:bg-[#045A38] text-[#045A38] hover:text-[#F9EBD7] border border-[#045A38]/20 rounded-full font-semibold text-sm transition-colors flex items-center justify-center gap-2.5"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Analyze Another Document
            </button>
          </motion.div>
        </motion.div>
        </div>
      </div>

      {/* Global Styles */}
      <style jsx global>{`
        .export-wrapper {
          position: relative;
        }
        
        @media print {
          .export-wrapper * {
            visibility: visible !important;
            opacity: 1 !important;
          }
        }
        
        @keyframes shimmer {
          0% { background-position: -1000px 0; }
          100% { background-position: 1000px 0; }
        }
        
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-20px); }
        }
        
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(168, 85, 247, 0.3); }
          50% { box-shadow: 0 0 40px rgba(168, 85, 247, 0.6); }
        }
        
        .shimmer-effect {
          background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.1) 50%, transparent 100%);
          background-size: 1000px 100%;
          animation: shimmer 3s infinite;
        }

        body::-webkit-scrollbar { display: none; }
        body { -ms-overflow-style: none; scrollbar-width: none; }

        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }

        html { scroll-behavior: smooth; }
      `}</style>
    </motion.section>
  );
}