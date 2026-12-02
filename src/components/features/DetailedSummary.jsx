"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { exportDetailedSummaryPDF } from "../../lib/exportReportPdf";

const fadeInUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 }
};

export default function DetailedSummary({ analysis }) {
  const router = useRouter();
  const [originalText, setOriginalText] = useState('');
  const [detailedSummary, setDetailedSummary] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const summaryRef = useRef(null);

  // Extract original text from analysis
  useEffect(() => {
    console.log('🔍 DetailedSummary - Extracting text...');
    
    let extractedText = '';
    
    if (analysis?.metadata?.documentText) {
      extractedText = analysis.metadata.documentText;
    } else if (analysis?.documentText) {
      extractedText = analysis.documentText;
    } else if (analysis?.rawText) {
      extractedText = analysis.rawText;
    } else if (analysis?.flaggedClauses && analysis.flaggedClauses.length > 0) {
      extractedText = analysis.flaggedClauses
        .map(clause => clause.fullText || clause.description || '')
        .join('\n\n');
    } else if (analysis?.summary) {
      extractedText = analysis.summary;
    }

    if (extractedText && extractedText.trim().length > 50) {
      setOriginalText(extractedText.trim());
      console.log('✅ Original text extracted:', extractedText.length, 'chars');
    } else {
      console.error('❌ No valid text found');
      setError('Could not extract document text');
    }
  }, [analysis]);

  // Auto-generate detailed summary when text is available
  useEffect(() => {
    if (originalText && originalText.length > 50 && !detailedSummary) {
      // Check if summary already exists in sessionStorage
      const storedSummary = sessionStorage.getItem('detailedSummary');
      if (storedSummary) {
        setDetailedSummary(storedSummary);
        console.log('✅ Summary loaded from sessionStorage');
      } else {
        generateDetailedSummary();
      }
    }
  }, [originalText]);

  const generateDetailedSummary = async () => {
    setIsGenerating(true);
    setProgress(0);
    setError(null);

    try {
      console.log('🚀 Generating detailed summary...');
      
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 3, 90));
      }, 500);

      const response = await fetch('/api/detailed-summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: originalText,
          documentType: analysis?.documentType || 'legal document'
        })
      });

      clearInterval(progressInterval);
      setProgress(95);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Summary generation failed');
      }

      const data = await response.json();
      setProgress(100);

      if (data.success && data.detailedSummary) {
        setDetailedSummary(data.detailedSummary);
        console.log('✅ Summary generated:', data.detailedSummary.length, 'chars');
        
        // STORE IN SESSIONSTORAGE
        sessionStorage.setItem('detailedSummary', data.detailedSummary);
      } else {
        throw new Error('No summary received');
      }
      
    } catch (err) {
      console.error('❌ Summary generation error:', err);
      setError(err.message);
      setDetailedSummary('Summary generation failed. Please try again.');
    } finally {
      setTimeout(() => setIsGenerating(false), 500);
    }
  };

  const downloadAsPDF = async () => {
    if (!detailedSummary || detailedSummary.length < 100) {
      alert('Summary is still being generated. Please wait...');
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
      const isBullet = /^[•\-\*]/.test(trimmed);
      
      return {
        id: index,
        text: trimmed,
        isHeading,
        isBullet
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
          <span key={index} className="block ml-4 my-1.5">
            <span className="text-blue-600 font-bold">•</span>
            <span className="ml-2">{part.replace('•', '').trim()}</span>
          </span>
        );
      }
      return <span key={index}>{part}</span>;
    });
  };

  const formattedContent = formatSummary(detailedSummary);

  const handleViewFullSummary = () => {
    // Mark that we're navigating to detail page
    sessionStorage.setItem('returning_from_detail', 'true');
    router.push('/detailed-summary');
  };

  return (
    <motion.div
      variants={fadeInUp}
      initial="initial"
      animate="animate"
      className="relative w-full mb-10"
    >
      {/* Header - Centered */}
      <div className="text-center mb-5">
        <h3
          className="text-2xl sm:text-3xl text-[#045A38]"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
        >
          Detailed Summary
        </h3>
      </div>

      {/* COMPACT PREVIEW CARD */}
      <div className="relative mx-auto max-w-6xl">
        <div className="relative bg-white rounded-3xl shadow-sm border border-[#045A38]/15 overflow-hidden">
          <div className="bg-[#F2E2C9] px-5 py-3 border-b border-[#045A38]/12">
            <div className="flex items-center justify-between gap-3">
              <h4 className="text-sm sm:text-base font-bold text-[#045A38] truncate">
                {analysis?.metadata?.fileName?.replace(/\.[^/.]+$/, '') || 'Legal Document'}
              </h4>

              {!isGenerating && detailedSummary && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleViewFullSummary}
                    className="px-4 py-1.5 bg-[#045A38] hover:bg-[#E34222] text-[#F9EBD7] text-xs font-semibold rounded-full transition-colors"
                  >
                    Read Full
                  </button>

                  <button
                    onClick={downloadAsPDF}
                    disabled={isDownloading}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-full transition-colors ${
                      isDownloading
                        ? 'bg-[#045A38]/40 text-[#F9EBD7] cursor-not-allowed'
                        : 'bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/20 hover:bg-[#045A38] hover:text-[#F9EBD7]'
                    }`}
                  >
                    {isDownloading ? 'Preparing...' : 'Download PDF'}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* COMPACT PREVIEW */}
          <div ref={summaryRef} className="p-6">
            {isGenerating ? (
              <div className="flex flex-col items-center justify-center py-10">
                <h4 className="text-base font-semibold text-[#045A38] mb-2">
                  Generating Summary...
                </h4>
                <p className="text-xs text-[#045A38]/70 mb-4 max-w-xs text-center">
                  Converting legal jargon into simple language
                </p>
                <div className="w-64">
                  <div className="bg-[#F2E2C9] rounded-full h-2 overflow-hidden">
                    <motion.div
                      className="h-full bg-[#045A38]"
                      animate={{ width: `${progress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                  <p className="text-center text-[#045A38]/70 text-xs mt-1.5">{progress}%</p>
                </div>
              </div>
            ) : detailedSummary ? (
              <div className="prose prose-sm max-w-none">
                <div className="text-sm text-[#045A38]/85 leading-relaxed">
                  {formattedContent.slice(0, 3).map((item) => (
                    <div key={item.id} className="mb-2">
                      {item.isHeading ? (
                        <h3 className="font-bold text-[#045A38] text-sm">
                          {renderFormattedText(item.text)}
                        </h3>
                      ) : (
                        <p className="text-sm leading-relaxed line-clamp-2">
                          {renderFormattedText(item.text)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>

                <div className="text-center pt-4 mt-2">
                  <button
                    onClick={handleViewFullSummary}
                    className="text-sm font-semibold text-[#E34222] hover:text-[#045A38] inline-flex items-center gap-2 transition-colors"
                  >
                    <span>Continue reading full summary</span>
                    <span>→</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <p className="text-sm font-semibold text-[#E34222] mb-1">Unable to Generate</p>
                <p className="text-xs text-[#045A38]/70 mb-4">{error || 'Please try again'}</p>
                <button
                  onClick={generateDetailedSummary}
                  className="px-5 py-2 bg-[#045A38] text-[#F9EBD7] text-xs font-semibold rounded-full hover:bg-[#E34222] transition-colors"
                >
                  Retry
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <style jsx>{`
        .elegant-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .elegant-scrollbar::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 10px;
        }
        .elegant-scrollbar::-webkit-scrollbar-thumb {
          background: linear-gradient(to bottom, #3b82f6, #8b5cf6);
          border-radius: 10px;
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </motion.div>
  );
}