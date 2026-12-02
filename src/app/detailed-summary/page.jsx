"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { exportDetailedSummaryPDF } from "../../lib/exportReportPdf";

export default function DetailedSummaryPage() {
  const router = useRouter();
  const [analysis, setAnalysis] = useState(null);
  const [detailedSummary, setDetailedSummary] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedAnalysis = sessionStorage.getItem('current_document_analysis');

    if (!storedAnalysis) {
      setIsLoading(false);
      return;
    }

    try {
      const parsedAnalysis = JSON.parse(storedAnalysis);
      setAnalysis(parsedAnalysis);
    } catch (error) {
      console.error('Error parsing analysis:', error);
      setIsLoading(false);
      return;
    }

    const storedSummary = sessionStorage.getItem('detailedSummary');
    if (storedSummary) {
      setDetailedSummary(storedSummary);
    }
    setIsLoading(false);
  }, []);

  const downloadAsPDF = async () => {
    if (!detailedSummary || detailedSummary.length < 100) {
      alert('Summary is not available. Please go back and generate it first.');
      return;
    }

    setIsDownloading(true);
    try {
      await exportDetailedSummaryPDF({
        detailedSummary,
        fileName: analysis?.metadata?.fileName || 'Legal Document'
      });
    } catch (err) {
      console.error('❌ PDF Error:', err);
      alert('PDF generation failed: ' + err.message);
    } finally {
      setIsDownloading(false);
    }
  };

  const formatSummary = (text) => {
    if (!text) return [];
    
    const paragraphs = text.split(/\n\n+/).filter(p => p.trim());
    
    return paragraphs.map((para, index) => {
      const trimmed = para.trim();
      const isHeading = /^[A-Z\s]+:?$/.test(trimmed) || 
                       /^\d+\./.test(trimmed) || 
                       trimmed.startsWith('SECTION') || 
                       trimmed.startsWith('WHAT THIS') || 
                       trimmed.startsWith('THE PEOPLE') || 
                       trimmed.startsWith('IMPORTANT DATES') || 
                       trimmed.startsWith('MONEY') || 
                       trimmed.startsWith('YOUR RIGHTS') || 
                       trimmed.startsWith('KEY THINGS') || 
                       trimmed.startsWith('LEGAL JARGON');
      
      return {
        id: index,
        text: trimmed,
        isHeading
      };
    });
  };

  const renderFormattedText = (text) => {
    if (!text) return text;
    
    let cleanText = text
      .replace(/\*\*/g, '')
      .replace(/\s\*(?=\w)/g, ' ')
      .replace(/^\*\s/gm, '• ')
      .replace(/\*/g, '');
    
    const parts = cleanText.split(/(•\s[^\n]+)/g);
    
    return parts.map((part, index) => {
      if (part.trim().startsWith('•')) {
        return (
          <span key={index} className="block ml-4 my-2">
            <span className="text-[#E34222] font-bold">•</span>
            <span className="ml-2">{part.replace('•', '').trim()}</span>
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const extractLegalTerms = (text) => {
    if (!text) return [];
    
    const foundTerms = new Map();
    
    const commonLegalWords = [
      'abstain', 'pursuant', 'indemnify', 'notwithstanding', 'hereinafter',
      'whereas', 'thereof', 'aforementioned', 'henceforth', 'covenant',
      'consideration', 'force majeure', 'perpetuity', 'liable', 'null and void',
      'remuneration', 'rescind', 'severability', 'waive', 'jurisdiction',
      'breach', 'termination', 'arbitration', 'confidentiality', 'proprietary'
    ];
    
    commonLegalWords.forEach(legalWord => {
      const regex = new RegExp(`\\b${legalWord}\\b[^.]{0,200}(means?|which means|is when|refers to)[^.]{10,200}\\.`, 'gi');
      const matches = text.match(regex);
      
      if (matches && matches.length > 0 && !foundTerms.has(legalWord)) {
        let explanation = matches[0]
          .replace(new RegExp(`\\b${legalWord}\\b`, 'gi'), '')
          .replace(/(means?|which means|is when|refers to)/gi, '')
          .replace(/[\(\)]/g, '')
          .trim()
          .replace(/^[,:\s]+/, '')
          .replace(/\.$/, '');
        
        if (explanation.length > 15 && explanation.length < 250) {
          foundTerms.set(legalWord, {
            word: legalWord.charAt(0).toUpperCase() + legalWord.slice(1),
            meaning: explanation
          });
        }
      }
    });
    
    return Array.from(foundTerms.values()).slice(0, 10);
  };

  const formattedContent = formatSummary(detailedSummary);
  const legalTermsFound = extractLegalTerms(detailedSummary);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#045A38]/20 border-t-[#045A38] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-[#045A38] text-sm font-semibold">Loading summary...</p>
        </div>
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] text-[#045A38] flex items-center justify-center px-4">
        <div className="text-center max-w-md mx-auto p-8 rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">No Document</p>
          <h2
            className="text-3xl text-[#045A38] mb-2"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
          >
            No Analysis Found
          </h2>
          <p className="text-sm text-[#045A38]/75 mb-6">
            Upload and analyze a contract first to view its line-by-line summary.
          </p>
          <button
            onClick={() => router.push('/home')}
            className="px-6 py-3 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] font-semibold text-sm transition-colors"
          >
            Open Analyzer →
          </button>
        </div>
      </div>
    );
  }

  if (!detailedSummary) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] text-[#045A38] flex items-center justify-center px-4">
        <div className="text-center max-w-md mx-auto p-8 rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">Pending</p>
          <h2
            className="text-3xl text-[#045A38] mb-2"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
          >
            Summary Not Generated Yet
          </h2>
          <p className="text-sm text-[#045A38]/75 mb-6">
            Go back to your analysis report and wait for the detailed summary to finish generating.
          </p>
          <button
            onClick={() => router.back()}
            className="px-6 py-3 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] font-semibold text-sm transition-colors"
          >
            ← Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      {/* Sticky Header */}
      <div className="bg-[#F2E2C9]/90 backdrop-blur-xl border-b border-[#045A38]/12 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#045A38]/75 hover:text-[#E34222] transition-colors"
            >
              <span>←</span> Back
            </button>

            <h1 className="text-sm sm:text-base font-semibold text-[#045A38] truncate mx-4 flex-1 text-center">
              {analysis?.metadata?.fileName?.replace(/\.[^/.]+$/, '') || 'Detailed Summary'}
            </h1>

            <button
              onClick={downloadAsPDF}
              disabled={isDownloading}
              className="px-4 py-2 rounded-full text-xs sm:text-sm font-semibold bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] disabled:opacity-50 transition-colors"
            >
              {isDownloading ? 'Generating...' : 'Download PDF ↓'}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <div className="bg-[#F2E2C9]/70 border border-[#045A38]/15 rounded-3xl overflow-hidden shadow-xl shadow-[#045A38]/8">
          <div className="bg-[#045A38] text-[#F9EBD7] px-6 sm:px-10 py-8 sm:py-10 text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E34222] mb-2">
              Plain-English Breakdown
            </p>
            <h1
              className="text-3xl sm:text-4xl md:text-5xl mb-3"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Simplified Legal Summary
            </h1>
            <p className="text-sm text-[#F9EBD7]/75">
              Generated on{' '}
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
                year: 'numeric'
              })}
            </p>
          </div>

          <div className="px-6 sm:px-10 md:px-14 py-8 sm:py-12 bg-[#F9EBD7]">
            <div className="max-w-none">
              {formattedContent.map((item) => (
                <div key={item.id} className="mb-4 sm:mb-6">
                  {item.isHeading ? (
                    <h2
                      className="text-xl sm:text-2xl text-[#045A38] mt-8 mb-4 pb-2.5 border-b border-[#045A38]/15"
                      style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                    >
                      {renderFormattedText(item.text)}
                    </h2>
                  ) : (
                    <p className="text-sm sm:text-base text-[#045A38]/85 leading-relaxed">
                      {renderFormattedText(item.text)}
                    </p>
                  )}
                </div>
              ))}

              {legalTermsFound.length > 0 && (
                <div className="mt-12 pt-8 border-t border-[#045A38]/15">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">
                    Glossary
                  </p>
                  <h2
                    className="text-2xl sm:text-3xl text-[#045A38] mb-6"
                    style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                  >
                    Legal Terms Explained
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {legalTermsFound.map((term, index) => (
                      <div
                        key={index}
                        className="bg-[#F2E2C9]/70 rounded-2xl p-5 border border-[#045A38]/12"
                      >
                        <p className="font-semibold text-[#045A38] mb-1.5 text-sm sm:text-base">
                          {term.word}
                        </p>
                        <p className="text-xs sm:text-sm text-[#045A38]/75 leading-relaxed">
                          {term.meaning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-12 pt-6 border-t border-[#045A38]/15 text-center">
                <p className="text-xs text-[#045A38]/60">
                  This summary was generated using AI for informational purposes only. For formal legal advice, consult a licensed attorney.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}