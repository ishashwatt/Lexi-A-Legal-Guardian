"use client";

import { useState, useEffect, useRef, useCallback, memo, Suspense } from "react";
import { useRouter } from 'next/navigation';
import { auth } from '../../lib/firebase';
import { saveAnalysisToFirebase } from '../../lib/saveAnalysis';
import { motion, AnimatePresence } from "framer-motion";
import dynamic from 'next/dynamic';
import { createPortal } from 'react-dom';
import UploadForm from "../../components/UploadForm";
import AnalysisResults from "../../components/AnalysisResults";
import { setDocumentAnalysis, clearDocumentAnalysis } from '../../lib/documentContext';
import { useAnalysis } from '../../context/AnalysisContext';
import SideNav from '../../components/sidenav/SideNav';

const Chatbot = dynamic(() => import('../../components/chatbot/ChatBot'), {
  ssr: false,
  loading: () => null
});

const SuccessNotification = memo(({ onClose }) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!mounted) return null;

  const notificationContent = (
    <motion.div
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -40, opacity: 0 }}
      transition={{ duration: 0.3 }}
      style={{
        position: 'fixed',
        top: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 999999
      }}
    >
      <div className="bg-[#045A38] text-[#F9EBD7] border border-[#045A38]/20 rounded-full px-6 py-3 shadow-xl flex items-center gap-4">
        <span className="w-2.5 h-2.5 rounded-full bg-[#E34222]" />
        <span className="font-semibold text-sm">Analysis Complete</span>
        <button
          onClick={() => {
            const resultsSection = document.querySelector('[data-results-section]');
            if (resultsSection) {
              resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            onClose();
          }}
          className="text-[#F9EBD7]/90 hover:text-[#E34222] transition-colors text-xs font-bold uppercase tracking-wider"
        >
          View Results ↓
        </button>
      </div>
    </motion.div>
  );

  return createPortal(notificationContent, document.body);
});

SuccessNotification.displayName = 'SuccessNotification';

export default function Home() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const { saveAnalysis, clearAnalysis } = useAnalysis();

  const [uploadedFile, setUploadedFile] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [showSuccessNotification, setShowSuccessNotification] = useState(false);

  const uploadSectionRef = useRef(null);
  const progressIntervalRef = useRef(null);

  const highlights = [
    {
      num: '01',
      title: 'Instant Risk Score',
      description: 'Automatically flags one-sided clauses, liability traps, and missing protections.'
    },
    {
      num: '02',
      title: 'Plain-English Summary',
      description: 'Reads every line and explains legal jargon in simple, everyday language with audio playback.'
    },
    {
      num: '03',
      title: 'Ask Lexi Chatbot',
      description: 'Chat directly with your uploaded document to clarify terms or prepare negotiation points.'
    }
  ];

  const handleDocumentUpload = useCallback(async (file) => {
    setUploadedFile(file);
    setLoading(true);
    setAnalysisResult(null);
    setUploadProgress(0);
    setAnalyzing(true);

    clearAnalysis();
    sessionStorage.removeItem('voiceSummaryUrl');
    sessionStorage.removeItem('voiceSummaryMetadata');

    if (progressIntervalRef.current) {
      clearInterval(progressIntervalRef.current);
    }

    progressIntervalRef.current = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          if (progressIntervalRef.current) {
            clearInterval(progressIntervalRef.current);
            progressIntervalRef.current = null;
          }
          return 90;
        }
        return prev + 10;
      });
    }, 200);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetch('/api/document-process', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setUploadProgress(100);

      await new Promise(resolve => setTimeout(resolve, 600));

      if (data.success && data.analysis) {
        setAnalysisResult(data);

        if (data.analysis && data.analysis.metadata) {
          setDocumentAnalysis(data.analysis, data.analysis.metadata.fileName);

          saveAnalysis({
            documentName: data.analysis.metadata?.fileName || file.name,
            analysisResults: data.analysis,
            riskScore: data.analysis.overallRiskScore,
            summary: data.analysis.executiveSummary || data.analysis.summary,
            voiceSummaryUrl: data.analysis.voiceSummaryUrl || null,
            chatHistory: [],
            actionItems: data.analysis.actionItems,
            obligations: data.analysis.obligations,
            clauses: data.analysis.flaggedClauses,
            risks: data.analysis.riskCategories,
            positives: data.analysis.positiveProvisions,
            userId: localStorage.getItem('username') || 'anonymous',
            userEmail: localStorage.getItem('userEmail') || null
          });

          const currentUser = auth?.currentUser;
          if (currentUser) {
            await saveAnalysisToFirebase(
              data.analysis,
              currentUser.uid,
              currentUser.email
            );
          }
        }

        sessionStorage.setItem('uploadedDocument', JSON.stringify({
          fileName: file.name,
          uploadTime: new Date().toISOString()
        }));

        setShowSuccessNotification(true);
      } else {
        console.error('Analysis failed:', data.error);
        alert(data.error || 'Analysis failed. Please try again.');
        setAnalysisResult(null);
      }
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload document. Please try again.');
      setAnalysisResult(null);
    } finally {
      setLoading(false);
      setAnalyzing(false);
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
        progressIntervalRef.current = null;
      }
      setUploadProgress(0);
    }
  }, [clearAnalysis, saveAnalysis]);

  const exportAnalysis = useCallback(() => {
    console.log("Exporting analysis...");
  }, []);

  useEffect(() => {
    setAuthChecked(true);
    router.prefetch('/drafter');
    router.prefetch('/intro');
    router.prefetch('/dashboard');

    if (typeof window !== 'undefined') {
      const storedAnalysis = sessionStorage.getItem('current_document_analysis');
      if (storedAnalysis) {
        try {
          const parsed = JSON.parse(storedAnalysis);
          if (parsed && typeof parsed === 'object') {
            setAnalysisResult({ analysis: parsed });
            if (sessionStorage.getItem('returning_from_detail') === 'true') {
              sessionStorage.removeItem('returning_from_detail');
              setTimeout(() => {
                const el = document.querySelector('[data-results-section]');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }, 200);
            }
          }
        } catch (err) {
          console.warn('Could not restore stored analysis:', err);
        }
      }
    }
  }, [router]);

  useEffect(() => {
    return () => {
      if (progressIntervalRef.current) {
        clearInterval(progressIntervalRef.current);
      }
    };
  }, []);

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-[#045A38]/20 border-t-[#045A38] rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <SideNav />

      <AnimatePresence>
        {showSuccessNotification && (
          <SuccessNotification onClose={() => setShowSuccessNotification(false)} />
        )}
      </AnimatePresence>

      <main
        className="relative min-h-screen bg-[#F9EBD7] text-[#045A38] overflow-x-hidden selection:bg-[#E34222] selection:text-[#F9EBD7]"
        style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
      >
        {/* Subtle Warm Editorial Glow */}
        <div
          className="fixed inset-0 z-0 pointer-events-none"
          style={{
            backgroundImage: `
              radial-gradient(circle at 15% 10%, rgba(4, 90, 56, 0.04) 0%, transparent 45%),
              radial-gradient(circle at 85% 25%, rgba(227, 66, 34, 0.04) 0%, transparent 45%)
            `
          }}
        />

        <div className="relative z-10">
          {/* Quick Top Bar */}
          <header className="sticky top-0 z-30 bg-[#F9EBD7]/90 backdrop-blur-md border-b border-[#045A38]/12">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5 flex items-center justify-between gap-4">
              <a
                href="/intro"
                className="flex items-center gap-2.5 group"
              >
                <img src="/logo.png" alt="Lexi Logo" className="w-8 h-8 object-contain" />
                <span
                  className="text-2xl text-[#045A38] group-hover:text-[#E34222] transition-colors"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                >
                  Lexi
                </span>
              </a>

              <nav className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                <a
                  href="/intro"
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#045A38]/80 hover:text-[#045A38] hover:bg-[#F2E2C9] transition-colors"
                >
                  Intro
                </a>
                <a
                  href="/dashboard"
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#045A38]/80 hover:text-[#045A38] hover:bg-[#F2E2C9] transition-colors"
                >
                  Dashboard
                </a>
                <a
                  href="/drafter"
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#045A38]/80 hover:text-[#045A38] hover:bg-[#F2E2C9] transition-colors"
                >
                  Drafter
                </a>
                <a
                  href="/settings"
                  className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] transition-colors"
                >
                  Settings
                </a>
              </nav>
            </div>
          </header>

          {/* Compact Workspace Header */}
          <section className="pt-12 pb-10 px-5 sm:px-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="max-w-4xl mx-auto"
            >
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl text-[#045A38] leading-[1.02] tracking-[-0.02em] mb-4"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
              >
                Upload any contract, understand{' '}
                <span className="text-[#E34222]">every risk.</span>
              </h1>

              <p className="text-sm sm:text-lg text-[#045A38]/75 max-w-2xl mx-auto leading-relaxed">
                Get instant clause breakdowns, risk scoring, plain-English summaries, and AI Q&amp;A in seconds.
              </p>
            </motion.div>
          </section>

          {/* Prominent Dropzone */}
          <section ref={uploadSectionRef} className="pb-16 px-5 sm:px-8">
            <div className="max-w-3xl mx-auto">
              <UploadForm
                onDocumentUpload={handleDocumentUpload}
                loading={loading}
                uploadProgress={uploadProgress}
                analyzing={analyzing}
                analysisData={analysisResult}
              />
            </div>
          </section>

          {/* Analysis Results (appears right below dropzone when ready) */}
          {analysisResult && !loading && (
            <div className="relative bg-[#F9EBD7] text-[#045A38]">
              <AnalysisResults
                analysisResult={analysisResult.analysis}
                onExportAnalysis={exportAnalysis}
                onAnalyzeAnother={() => {
                  setAnalysisResult(null);
                  setUploadedFile(null);
                  clearDocumentAnalysis();
                  window.scrollTo({ top: uploadSectionRef.current.offsetTop - 80, behavior: 'smooth' });
                }}
                uploadSectionRef={uploadSectionRef}
              />
            </div>
          )}

          {/* Calm 3-Step Strip (hidden while viewing results so focus stays on the report) */}
          {!analysisResult && (
            <section className="py-12 px-5 sm:px-8 border-t border-[#045A38]/12">
              <div className="max-w-5xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                  {highlights.map((item) => (
                    <div
                      key={item.num}
                      className="p-7 rounded-3xl bg-[#F2E2C9]/55"
                    >
                      <span className="text-xs font-bold tracking-widest text-[#E34222] block mb-3">
                        {item.num}
                      </span>
                      <h3
                        className="text-2xl text-[#045A38] mb-2"
                        style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                      >
                        {item.title}
                      </h3>
                      <p className="text-sm text-[#045A38]/75 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Secondary Drafter CTA */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-7 rounded-3xl bg-[#045A38] text-[#F9EBD7]">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-1">
                      Need a New Contract?
                    </p>
                    <p
                      className="text-2xl"
                      style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                    >
                      Generate a custom agreement in the AI Drafter.
                    </p>
                  </div>
                  <button
                    onClick={() => router.push('/drafter')}
                    className="flex-shrink-0 px-6 py-3 rounded-full bg-[#F9EBD7] text-[#045A38] hover:bg-[#E34222] hover:text-[#F9EBD7] font-semibold text-sm transition-colors"
                  >
                    Open Drafter →
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Minimal Disclaimer Footer */}
          <footer className="py-8 px-5 sm:px-8 border-t border-[#045A38]/12 text-center text-xs text-[#045A38]/60">
            <p>© {new Date().getFullYear()} Lexi. AI-generated insights are for informational purposes only and do not constitute legal advice.</p>
          </footer>
        </div>
      </main>

      <Suspense fallback={null}>
        <Chatbot />
      </Suspense>
    </>
  );
}
