"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LoadingSpinner from "./ui/LoadingSpinner";

export default function UploadForm({ onDocumentUpload, loading, uploadProgress, analyzing, analysisData }) {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (analysisData && analysisData.analysis) {
      try {
        sessionStorage.setItem('documentAnalysis', JSON.stringify(analysisData.analysis));
        sessionStorage.setItem('uploadedDocument', JSON.stringify({
          fileName: analysisData.analysis.metadata?.fileName || 'document',
          fileSize: analysisData.analysis.metadata?.fileSize || 0,
          uploadedAt: analysisData.analysis.metadata?.analyzedAt || new Date().toISOString()
        }));
      } catch (err) {
        console.error('Error saving to session storage:', err);
      }
    }
  }, [analysisData]);

  const handleSelect = (fileList) => {
    if (!fileList || fileList.length === 0) return;

    const file = fileList[0];
    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain"
    ];

    const hasValidExt = /\.(pdf|docx|txt)$/i.test(file.name);
    if (!validTypes.includes(file.type) && !hasValidExt) {
      setError("Please upload PDF, DOCX, or TXT files only.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size too large. Please upload files under 10MB.");
      return;
    }

    setError(null);
    setFiles([file]);

    sessionStorage.removeItem('documentAnalysis');
    sessionStorage.removeItem('uploadedDocument');

    onDocumentUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    handleSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  if (loading || analyzing) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-3xl bg-[#F2E2C9] border border-[#045A38]/15 p-10 sm:p-14 text-center flex flex-col items-center gap-5 shadow-xl shadow-[#045A38]/8"
      >
        <LoadingSpinner progress={uploadProgress} />

        {uploadProgress < 100 && (
          <div className="flex flex-col items-center gap-2">
            <div className="bg-[#045A38] text-[#F9EBD7] rounded-full px-5 py-2">
              <p className="text-xs font-semibold tracking-wide text-center">
                {uploadProgress < 30 && "Uploading your contract..."}
                {uploadProgress >= 30 && uploadProgress < 60 && "Reading document structure..."}
                {uploadProgress >= 60 && uploadProgress < 90 && "AI analyzing clauses & risks..."}
                {uploadProgress >= 90 && uploadProgress < 100 && "Finalizing your report..."}
              </p>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-[#045A38]/65">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>
                {uploadProgress < 30 && "~20 seconds remaining"}
                {uploadProgress >= 30 && uploadProgress < 60 && "~15 seconds remaining"}
                {uploadProgress >= 60 && uploadProgress < 90 && "~10 seconds remaining"}
                {uploadProgress >= 90 && uploadProgress < 100 && "Almost done"}
              </span>
            </div>
          </div>
        )}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      onClick={() => inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      className={`group cursor-pointer rounded-3xl overflow-hidden border transition-all duration-300 shadow-xl shadow-[#045A38]/10 ${
        isDragging
          ? 'bg-[#045A38] text-[#F9EBD7] border-[#045A38] scale-[1.01]'
          : 'bg-[#F2E2C9] text-[#045A38] border-[#045A38]/15 hover:border-[#E34222]/50'
      }`}
    >
      {/* Main Clean Intake Surface */}
      <div className="px-6 sm:px-12 py-12 sm:py-16 text-center">
        <div
          className={`w-14 h-14 mx-auto mb-6 rounded-2xl flex items-center justify-center transition-all duration-300 ${
            isDragging
              ? 'bg-[#E34222] text-[#F9EBD7] scale-110'
              : 'bg-[#045A38] text-[#F9EBD7] group-hover:bg-[#E34222]'
          }`}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
            />
          </svg>
        </div>

        <h2
          className="text-3xl sm:text-4xl lg:text-5xl mb-3 tracking-tight"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
        >
          {isDragging ? (
            <>Release to <span className="text-[#E34222]">analyze</span></>
          ) : (
            <>Drop your agreement <span className="text-[#E34222]">anywhere here</span></>
          )}
        </h2>

        <p
          className={`text-sm sm:text-base max-w-md mx-auto mb-8 ${
            isDragging ? 'text-[#F9EBD7]/80' : 'text-[#045A38]/70'
          }`}
        >
          Instant risk scoring, plain-English clause explanations, and AI Q&amp;A.
        </p>

        <button
          type="button"
          className={`inline-flex items-center gap-3 pl-6 pr-2.5 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 shadow-md ${
            isDragging
              ? 'bg-[#F9EBD7] text-[#045A38]'
              : 'bg-[#045A38] text-[#F9EBD7] group-hover:bg-[#E34222]'
          }`}
        >
          <span>Upload Contract</span>
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center transition-colors ${
              isDragging
                ? 'bg-[#045A38] text-[#F9EBD7]'
                : 'bg-[#F9EBD7] text-[#045A38] group-hover:text-[#E34222]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
            </svg>
          </span>
        </button>

        <p
          className={`mt-4 text-xs font-medium tracking-wide ${
            isDragging ? 'text-[#F9EBD7]/75' : 'text-[#045A38]/60'
          }`}
        >
          Supports PDF, DOCX, TXT • Max 10MB
        </p>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx,.txt"
          onChange={(e) => handleSelect(e.target.files)}
          hidden
        />

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="mt-5 inline-block px-4 py-2 rounded-full bg-[#E34222]/15 text-[#E34222] text-sm font-semibold"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
