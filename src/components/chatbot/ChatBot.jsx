'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAnalysis } from '../../context/AnalysisContext';

const INITIAL_MESSAGE = {
  id: 'welcome',
  type: 'bot',
  text: "Hello! I'm Lexi, your AI legal assistant. Upload a contract here or on the main page, and ask me anything about clauses, risks, or legal terms."
};

export default function ChatBot() {
  const { currentAnalysis, saveAnalysis } = useAnalysis();
  const [isOpen, setIsOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [speakingId, setSpeakingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [docContext, setDocContext] = useState(null);

  const chatEndRef = useRef(null);
  const fileInputRef = useRef(null);
  const recognitionRef = useRef(null);
  const lastLoadedDocRef = useRef(null);

  // Show welcome hint briefly on mount
  useEffect(() => {
    const showTimer = setTimeout(() => setShowWelcome(true), 1200);
    const hideTimer = setTimeout(() => setShowWelcome(false), 6200);
    return () => {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Sync document context from AnalysisContext or sessionStorage
  useEffect(() => {
    let resolved = null;

    if (currentAnalysis?.analysisResults) {
      resolved = currentAnalysis.analysisResults;
    } else if (typeof window !== 'undefined') {
      try {
        const raw = sessionStorage.getItem('documentAnalysis');
        if (raw) resolved = JSON.parse(raw);
      } catch {
        // Ignore malformed sessionStorage
      }
    }

    if (resolved) {
      const fileName = resolved.metadata?.fileName || currentAnalysis?.documentName || 'Uploaded Document';
      const normalized = {
        fileName,
        documentType: resolved.documentType || 'Legal Document',
        riskLevel: resolved.riskLevel || 'Medium',
        overallRiskScore: resolved.overallRiskScore ?? 50,
        summary: resolved.summary || '',
        parties: resolved.parties || [],
        mainConcerns: resolved.finalVerdict?.mainConcerns || []
      };

      setDocContext(normalized);

      if (lastLoadedDocRef.current !== fileName) {
        lastLoadedDocRef.current = fileName;
        setMessages((prev) => [
          ...prev,
          {
            id: `doc-${Date.now()}`,
            type: 'bot',
            text: `Document loaded: "${fileName}" (${normalized.documentType} • Risk: ${normalized.riskLevel} ${normalized.overallRiskScore}/100). Ask me anything about this contract!`
          }
        ]);
      }
    }
  }, [currentAnalysis]);

  // Auto-scroll to newest message
  useEffect(() => {
    if (isOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isSending]);

  // Cleanup speech on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  const handleSend = async (e) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isSending) return;

    const userMsg = { id: `u-${Date.now()}`, type: 'user', text: trimmed };
    const updatedHistory = [...messages, userMsg];
    setMessages(updatedHistory);
    setInput('');
    setIsSending(true);

    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          conversationHistory: updatedHistory.slice(-10).map((m) => ({
            type: m.type,
            text: m.text
          })),
          documentContext: docContext
        })
      });

      const data = await response.json();
      const replyText =
        data.response ||
        (data.success ? 'No response received.' : `Error: ${data.error || 'Could not reach Lexi AI.'}`);

      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, type: 'bot', text: replyText }
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          type: 'bot',
          text: 'Could not reach the chatbot service. Please check your connection and GEMINI_API_KEY.'
        }
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file || isUploading) return;
    e.target.value = '';

    setIsUploading(true);
    setMessages((prev) => [
      ...prev,
      { id: `up-${Date.now()}`, type: 'user', text: `Uploaded "${file.name}" for analysis` }
    ]);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/document-process', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();

      if (data.success && data.analysis) {
        if (typeof window !== 'undefined') {
          sessionStorage.setItem('documentAnalysis', JSON.stringify(data.analysis));
          sessionStorage.setItem(
            'uploadedDocument',
            JSON.stringify({ fileName: file.name, fileSize: file.size })
          );
        }

        lastLoadedDocRef.current = file.name;
        saveAnalysis({
          documentName: file.name,
          analysisResults: data.analysis,
          riskScore: data.analysis.overallRiskScore,
          summary: data.analysis.summary
        });

        setDocContext({
          fileName: file.name,
          documentType: data.analysis.documentType || 'Legal Document',
          riskLevel: data.analysis.riskLevel || 'Medium',
          overallRiskScore: data.analysis.overallRiskScore ?? 50,
          summary: data.analysis.summary || '',
          parties: data.analysis.parties || [],
          mainConcerns: data.analysis.finalVerdict?.mainConcerns || []
        });

        setMessages((prev) => [
          ...prev,
          {
            id: `b-${Date.now()}`,
            type: 'bot',
            text: `Analyzed "${file.name}" (${data.analysis.documentType || 'Document'} • Risk: ${data.analysis.riskLevel} ${data.analysis.overallRiskScore}/100).\n\n${data.analysis.summary || 'Ask me any questions about this document!'}`
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            type: 'bot',
            text: data.error || 'Failed to analyze this file. Make sure GEMINI_API_KEY is configured.'
          }
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          type: 'bot',
          text: 'Upload failed. Please try again.'
        }
      ]);
    } finally {
      setIsUploading(false);
    }
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice input is not supported in this browser.');
      return;
    }

    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const transcript = Array.from(event.results)
        .map((r) => r[0].transcript)
        .join('');
      setInput(transcript);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
  };

  const handleSpeak = (id, text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (speakingId === id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(id);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopy = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleClear = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeakingId(null);
    setMessages([
      {
        ...INITIAL_MESSAGE,
        text: docContext
          ? `Chat cleared. "${docContext.fileName}" is still loaded—ask me anything about it!`
          : INITIAL_MESSAGE.text
      }
    ]);
  };

  return (
    <div
      className="fixed bottom-6 right-6 z-[1100]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      {/* Welcome Hint */}
      <AnimatePresence>
        {showWelcome && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            onClick={() => {
              setShowWelcome(false);
              setIsOpen(true);
            }}
            className="cursor-pointer mb-3 mr-1 max-w-[260px] ml-auto rounded-2xl bg-[#045A38] text-[#F9EBD7] px-4 py-3 text-xs leading-relaxed shadow-xl"
          >
            Ask Lexi about any clause, risk, or legal term.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-4 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[78vh] rounded-3xl bg-[#F9EBD7] text-[#045A38] border border-[#045A38]/15 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-[#045A38] text-[#F9EBD7] px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E34222]" />
                <div>
                  <h2
                    className="text-xl leading-none"
                    style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                  >
                    Ask Lexi
                  </h2>
                  <p className="text-[11px] text-[#F9EBD7]/70 mt-0.5">AI Legal Assistant</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleClear}
                  title="Clear chat"
                  className="p-2 rounded-full hover:bg-[#F9EBD7]/12 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chatbot"
                  className="p-2 rounded-full hover:bg-[#E34222] transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Active Document Bar */}
            {docContext && (
              <div className="px-4 py-2 bg-[#F2E2C9] border-b border-[#045A38]/10 flex items-center justify-between text-xs">
                <span className="font-semibold truncate max-w-[240px]">
                  {docContext.fileName}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#045A38]/10 text-[#045A38] font-semibold text-[11px]">
                  {docContext.riskLevel} ({docContext.overallRiskScore}/100)
                </span>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.type === 'user'
                        ? 'bg-[#045A38] text-[#F9EBD7] rounded-br-sm'
                        : 'bg-[#F2E2C9] text-[#045A38] rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.type === 'bot' && (
                    <div className="flex items-center gap-2 mt-1.5 px-1">
                      <button
                        type="button"
                        onClick={() => handleSpeak(msg.id, msg.text)}
                        className={`text-[11px] font-semibold transition-colors ${
                          speakingId === msg.id ? 'text-[#E34222]' : 'text-[#045A38]/55 hover:text-[#045A38]'
                        }`}
                      >
                        {speakingId === msg.id ? 'Stop' : 'Listen'}
                      </button>
                      <span className="text-[#045A38]/25">•</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="text-[11px] font-semibold text-[#045A38]/55 hover:text-[#045A38] transition-colors"
                      >
                        {copiedId === msg.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {(isSending || isUploading) && (
                <div className="flex items-start">
                  <div className="bg-[#F2E2C9] text-[#045A38]/75 rounded-2xl rounded-bl-sm px-4 py-3 text-xs font-medium">
                    {isUploading ? 'Analyzing document...' : 'Thinking...'}
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form
              onSubmit={handleSend}
              className="p-3 bg-[#F2E2C9]/80 border-t border-[#045A38]/12 flex items-center gap-2"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileUpload}
                hidden
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload document"
                className="p-2.5 rounded-full text-[#045A38]/70 hover:text-[#E34222] hover:bg-[#045A38]/8 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                </svg>
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={docContext ? 'Ask about this contract...' : 'Ask a legal question...'}
                className="flex-1 bg-[#F9EBD7] border border-[#045A38]/15 rounded-full px-4 py-2 text-sm text-[#045A38] placeholder-[#045A38]/45 focus:outline-none focus:border-[#E34222]"
              />

              <button
                type="button"
                onClick={toggleVoiceInput}
                title="Voice input"
                className={`p-2.5 rounded-full transition-colors ${
                  isRecording
                    ? 'bg-[#E34222] text-[#F9EBD7]'
                    : 'text-[#045A38]/70 hover:text-[#E34222] hover:bg-[#045A38]/8'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              </button>

              <button
                type="submit"
                disabled={!input.trim() || isSending}
                className="p-2.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] disabled:opacity-40 transition-colors"
                aria-label="Send message"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => {
            setShowWelcome(false);
            setIsOpen((prev) => !prev);
          }}
          aria-label="Toggle Ask Lexi chatbot"
          className="w-14 h-14 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] shadow-xl shadow-[#045A38]/25 flex items-center justify-center transition-all duration-200 hover:scale-105"
        >
          {isOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
