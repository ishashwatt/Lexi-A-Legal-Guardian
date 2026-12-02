'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { getDraftById } from '../../lib/draftService';
import { generatePDFWithTemplate, downloadPDF } from '../../lib/pdfGenerator';
import RegionSelector from './RegionSelector';
import SideNav from '../../components/sidenav/SideNav';

const ChatBot = dynamic(() => import('../../components/chatbot/ChatBot'), {
  ssr: false,
  loading: () => null
});

const STARTER_TEMPLATES = [
  {
    label: 'Mutual NDA',
    prompt: 'Draft a mutual non-disclosure agreement between two companies exploring a software partnership, with a 2-year confidentiality term and standard exclusions.'
  },
  {
    label: 'Freelance Contract',
    prompt: 'Draft a freelance web development agreement with milestone-based payments, 14-day invoice terms, IP transfer upon full payment, and a 14-day termination notice.'
  },
  {
    label: 'Employment Offer',
    prompt: 'Draft a full-time employment offer letter for a Senior Product Engineer including salary, equity vesting, confidentiality, and at-will employment terms.'
  },
  {
    label: 'Rental Lease',
    prompt: 'Draft a 12-month residential apartment lease agreement covering monthly rent, security deposit, maintenance responsibilities, and 30-day renewal notice.'
  }
];

function extractDocumentTitle(text) {
  if (!text) return 'Legal Document';
  const firstLine = text.split('\n').find((line) => line.trim().length > 0);
  return firstLine ? firstLine.trim().substring(0, 80) : 'Legal Document';
}

export default function DrafterPage() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');
  const [jurisdiction, setJurisdiction] = useState(null);
  const [draft, setDraft] = useState('');
  const [documentTitle, setDocumentTitle] = useState('');
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState(null);
  const [pdfBytes, setPdfBytes] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  // AI Review states
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewData, setReviewData] = useState(null);

  // View mode & auth
  const [viewMode, setViewMode] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);

  const recognitionRef = useRef(null);
  const iframeRef = useRef(null);

  // Optional Guest-First Auth listener
  useEffect(() => {
    if (!auth) {
      setCurrentUser(null);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user || null);
    });
    return () => unsubscribe();
  }, []);

  // Load saved draft if ?view=<draftId> is present
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewDraftId = params.get('view');
    if (!viewDraftId) return;

    setViewMode(true);
    setLoading(true);
    setLoadingPreview(true);

    getDraftById(viewDraftId)
      .then(async (draftData) => {
        setDraft(draftData.content || '');
        setDocumentTitle(draftData.title || 'Legal Document');

        if (draftData.pdfBase64) {
          const binaryString = atob(draftData.pdfBase64);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          setPdfBytes(bytes);
          const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
          setPdfPreviewUrl(url);
        } else if (draftData.content) {
          const bytes = await generatePDFWithTemplate(
            draftData.content,
            draftData.title || 'Legal Document',
            'Legal Document'
          );
          setPdfBytes(bytes);
          setPdfPreviewUrl(URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' })));
        }
      })
      .catch((err) => {
        setErrorMsg(err.message || 'Failed to load saved draft.');
      })
      .finally(() => {
        setLoading(false);
        setLoadingPreview(false);
      });
  }, []);

  // Cleanup blob URLs on unmount or change
  useEffect(() => {
    return () => {
      if (pdfPreviewUrl && pdfPreviewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(pdfPreviewUrl);
      }
    };
  }, [pdfPreviewUrl]);

  const buildPdfPreview = async (textToRender, titleToRender) => {
    setLoadingPreview(true);
    try {
      const bytes = await generatePDFWithTemplate(
        textToRender,
        titleToRender || 'Legal Document',
        'Legal Document'
      );
      setPdfBytes(bytes);
      setPdfPreviewUrl((prev) => {
        if (prev && prev.startsWith('blob:')) URL.revokeObjectURL(prev);
        return URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      });
    } catch (err) {
      setErrorMsg('Could not render PDF preview: ' + err.message);
    } finally {
      setLoadingPreview(false);
    }
  };

  const handleGenerate = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setReviewData(null);

    if (!prompt.trim()) {
      setErrorMsg('Please describe the document you want to draft, or pick a template below.');
      return;
    }

    if (!jurisdiction) {
      setErrorMsg('Please select a country or jurisdiction before generating.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    }

    setLoading(true);
    setLoadingPreview(true);

    try {
      const response = await fetch('/api/draft-generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'plain-language',
          formData: {
            prompt: prompt.trim(),
            jurisdiction
          },
          userId: currentUser?.uid || null
        })
      });

      const data = await response.json();

      if (data.success && data.draft) {
        const title = extractDocumentTitle(data.draft);
        setDraft(data.draft);
        setDocumentTitle(title);
        await buildPdfPreview(data.draft, title);
        setStatusMsg(
          data.isGuest
            ? 'Draft ready. Sign in anytime if you want to save drafts to your Dashboard.'
            : 'Draft generated and saved to your Dashboard.'
        );
      } else {
        setErrorMsg(data.error || 'Failed to generate draft. Check GEMINI_API_KEY in .env.local.');
        setLoadingPreview(false);
      }
    } catch {
      setErrorMsg('Network error while generating draft. Please try again.');
      setLoadingPreview(false);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewDraft = async () => {
    if (!draft.trim() || reviewLoading) return;
    setReviewLoading(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/draft-review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          draft,
          documentType: documentTitle,
          jurisdiction: jurisdiction || 'US Federal'
        })
      });
      const data = await res.json();
      if (data.success && data.review) {
        setReviewData(data.review);
      } else {
        setErrorMsg(data.error || 'Could not review draft.');
      }
    } catch {
      setErrorMsg('Failed to run AI draft review.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPDF(true);
    try {
      let bytes = pdfBytes;
      if (!bytes) {
        bytes = await generatePDFWithTemplate(draft, documentTitle || 'Legal Document', 'Legal Document');
        setPdfBytes(bytes);
      }
      const filename = `${(documentTitle || 'Lexi_Draft').replace(/[^a-z0-9]/gi, '_')}.pdf`;
      downloadPDF(bytes, filename);
    } catch (err) {
      setErrorMsg('Failed to download PDF: ' + err.message);
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const handlePrint = () => {
    if (pdfPreviewUrl && iframeRef.current) {
      try {
        iframeRef.current.contentWindow.print();
      } catch {
        window.open(pdfPreviewUrl);
      }
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setErrorMsg('Voice input is not supported in this browser.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join(' ');
      setPrompt(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const handleReset = () => {
    setDraft('');
    setDocumentTitle('');
    setReviewData(null);
    setStatusMsg('');
    setErrorMsg('');
    setViewMode(false);
    if (pdfPreviewUrl && pdfPreviewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(pdfPreviewUrl);
    }
    setPdfPreviewUrl(null);
    setPdfBytes(null);
  };

  return (
    <>
      <SideNav />

      <main
        className="min-h-screen bg-[#F9EBD7] text-[#045A38] selection:bg-[#E34222] selection:text-[#F9EBD7]"
        style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-10 pb-24">
          <div className="mb-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#045A38]/70 hover:text-[#E34222] transition-colors"
            >
              <span>←</span> Back
            </button>
          </div>

          {/* Compact Editorial Header */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl text-[#045A38] leading-[1.02] tracking-[-0.02em] mb-4"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Draft any legal agreement,{' '}
              <span className="text-[#E34222]">tailored to your region.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#045A38]/75">
              Describe what you need in plain English, pick a jurisdiction, and export a formatted PDF in seconds.
            </p>
          </div>

          {/* Alerts */}
          {errorMsg && (
            <div className="max-w-4xl mx-auto mb-6 px-5 py-3.5 rounded-2xl bg-[#E34222]/12 text-[#E34222] text-sm font-semibold flex items-center justify-between gap-4">
              <span>{errorMsg}</span>
              <button onClick={() => setErrorMsg('')} className="text-xs underline">
                Dismiss
              </button>
            </div>
          )}

          {statusMsg && (
            <div className="max-w-4xl mx-auto mb-6 px-5 py-3.5 rounded-2xl bg-[#045A38]/10 text-[#045A38] text-sm font-medium flex items-center justify-between gap-4">
              <span>{statusMsg}</span>
              <button onClick={() => setStatusMsg('')} className="text-xs underline">
                Dismiss
              </button>
            </div>
          )}

          {/* Prompt Studio (shown when no draft is active) */}
          {!draft && (
            <div className="max-w-4xl mx-auto">
              <div className="rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15 p-6 sm:p-8 shadow-xl shadow-[#045A38]/8">
                {/* Quick Starter Templates */}
                <div className="mb-5">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#045A38]/65 mb-3">
                    Quick Templates
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {STARTER_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() => setPrompt(tpl.prompt)}
                        className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#F9EBD7] text-[#045A38] hover:bg-[#045A38] hover:text-[#F9EBD7] transition-colors border border-[#045A38]/12"
                      >
                        {tpl.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Prompt Textarea */}
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleGenerate();
                  }}
                  rows={5}
                  placeholder="Example: Draft a freelance software development agreement between Acme Corp and Jane Doe for $5,000, with 50% upfront payment and IP transfer upon final payment..."
                  className="w-full rounded-2xl bg-[#F9EBD7] border border-[#045A38]/15 p-4 sm:p-5 text-sm sm:text-base text-[#045A38] placeholder-[#045A38]/40 focus:outline-none focus:border-[#E34222] resize-y mb-5"
                />

                {/* Controls Row */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <RegionSelector value={jurisdiction} onSelect={setJurisdiction} />

                    <button
                      type="button"
                      onClick={toggleVoiceInput}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors ${
                        isListening
                          ? 'bg-[#E34222] text-[#F9EBD7]'
                          : 'bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/20 hover:border-[#E34222]'
                      }`}
                    >
                      <span>{isListening ? 'Stop Mic' : 'Voice Input'}</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleGenerate}
                    disabled={loading}
                    className="inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] disabled:opacity-50 font-semibold text-sm transition-colors shadow-md"
                  >
                    <span>{loading ? 'Drafting Document...' : 'Generate Draft'}</span>
                    <span className="w-7 h-7 rounded-full bg-[#F9EBD7] text-[#045A38] flex items-center justify-center">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Split Workspace (shown once draft is generated or loaded) */}
          {draft && (
            <div className="space-y-6">
              {/* Top Action Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 sm:p-5 rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E34222]">
                    {viewMode ? 'Saved Draft' : 'Generated Draft'} {jurisdiction ? `• ${jurisdiction}` : ''}
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl text-[#045A38]"
                    style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                  >
                    {documentTitle}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleReviewDraft}
                    disabled={reviewLoading}
                    className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/20 hover:border-[#E34222] transition-colors"
                  >
                    {reviewLoading ? 'Reviewing...' : 'AI Review Draft'}
                  </button>

                  <button
                    type="button"
                    onClick={() => buildPdfPreview(draft, documentTitle)}
                    disabled={loadingPreview}
                    className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/20 hover:border-[#E34222] transition-colors"
                  >
                    {loadingPreview ? 'Updating...' : 'Update PDF'}
                  </button>

                  <button
                    type="button"
                    onClick={handlePrint}
                    className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/20 hover:border-[#E34222] transition-colors"
                  >
                    Print
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadPDF}
                    disabled={isGeneratingPDF || loadingPreview}
                    className="px-5 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] transition-colors"
                  >
                    {isGeneratingPDF ? 'Preparing...' : 'Download PDF ↓'}
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-[#E34222] hover:bg-[#E34222]/10 transition-colors"
                  >
                    New Draft
                  </button>
                </div>
              </div>

              {/* AI Review Card (if triggered) */}
              {reviewData && (
                <div className="rounded-3xl bg-[#045A38] text-[#F9EBD7] p-6 sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-5 pb-4 border-b border-[#F9EBD7]/15">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222]">
                        AI Draft Review
                      </p>
                      <h3
                        className="text-2xl sm:text-3xl"
                        style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                      >
                        {reviewData.status || 'Review Complete'} — {reviewData.overallScore ?? 80}/100
                      </h3>
                    </div>
                    <div className="flex flex-wrap gap-2 text-xs">
                      <span className="px-3 py-1 rounded-full bg-[#F9EBD7]/12">
                        Completeness: {reviewData.completeness ?? 80}%
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F9EBD7]/12">
                        Clarity: {reviewData.clarity ?? 80}%
                      </span>
                      <span className="px-3 py-1 rounded-full bg-[#F9EBD7]/12">
                        Soundness: {reviewData.legalSoundness ?? 80}%
                      </span>
                    </div>
                  </div>

                  {reviewData.summary && (
                    <p className="text-sm text-[#F9EBD7]/85 mb-4 leading-relaxed">{reviewData.summary}</p>
                  )}

                  {Array.isArray(reviewData.issues) && reviewData.issues.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {reviewData.issues.slice(0, 4).map((iss, i) => (
                        <div key={i} className="p-4 rounded-2xl bg-[#F9EBD7]/8 text-xs space-y-1">
                          <span className="font-bold uppercase text-[#E34222]">
                            {iss.severity || 'note'} • {iss.location || 'Draft'}
                          </span>
                          <p className="font-semibold text-[#F9EBD7]">{iss.issue}</p>
                          <p className="text-[#F9EBD7]/75">{iss.recommendation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Split Editor + Live PDF */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15 p-5 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#045A38]/70">
                      Editable Draft Text
                    </span>
                    <span className="text-xs text-[#045A38]/55">
                      {draft.split(/\s+/).filter(Boolean).length} words
                    </span>
                  </div>
                  <textarea
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="w-full flex-1 min-h-[560px] rounded-2xl bg-[#F9EBD7] border border-[#045A38]/12 p-5 text-sm text-[#045A38] leading-relaxed font-mono focus:outline-none focus:border-[#E34222] resize-none"
                  />
                </div>

                <div className="rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15 p-5 flex flex-col">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#045A38]/70">
                      PDF Preview
                    </span>
                    <span className="text-xs text-[#045A38]/55">Formatted A4/Letter</span>
                  </div>

                  {loadingPreview ? (
                    <div className="flex-1 min-h-[560px] rounded-2xl bg-[#F9EBD7] flex items-center justify-center">
                      <div className="w-8 h-8 border-4 border-[#045A38]/20 border-t-[#045A38] rounded-full animate-spin" />
                    </div>
                  ) : pdfPreviewUrl ? (
                    <iframe
                      ref={iframeRef}
                      src={`${pdfPreviewUrl}#toolbar=0&navpanes=0&scrollbar=1`}
                      className="w-full flex-1 min-h-[560px] rounded-2xl border border-[#045A38]/12 bg-white"
                      title="Draft PDF Preview"
                    />
                  ) : (
                    <div className="flex-1 min-h-[560px] rounded-2xl bg-[#F9EBD7] flex items-center justify-center text-sm text-[#045A38]/60">
                      Click &ldquo;Update PDF&rdquo; to render preview.
                    </div>
                  )}
                </div>
              </div>

              <p className="text-center text-xs text-[#045A38]/60 pt-2">
                Legal Review Notice: This AI-generated document is a starting draft and should be reviewed by a qualified attorney before signing.
              </p>
            </div>
          )}
        </div>
      </main>

      <ChatBot />
    </>
  );
}
