"use client";

import { useState } from 'react';

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  const faqItems = [
    {
      question: "What types of documents can Lexi analyze?",
      answer: "Lexi supports PDF, DOCX, and TXT legal documents up to 10MB—including NDAs, freelance contracts, employment offers, service agreements, vendor terms, and residential leases."
    },
    {
      question: "Do I need to sign in to use Lexi?",
      answer: "No. You can use both the Contract Analyzer (/home) and the Document Drafter (/drafter) immediately as a guest. Creating a free account is only needed if you want to save your history to a personal Dashboard."
    },
    {
      question: "How long does contract analysis take?",
      answer: "Most documents are analyzed in roughly 10–30 seconds depending on length, giving you an overall risk score, flagged clauses, plain-English explanations, and negotiation points."
    },
    {
      question: "Is Lexi a replacement for a lawyer?",
      answer: "No. Lexi is an AI-assisted educational and productivity tool designed to help you understand contracts faster. It does not provide formal legal advice—always consult a qualified attorney for binding or high-stakes agreements."
    },
    {
      question: "How does the Document Drafter work?",
      answer: "Describe the agreement you need in plain English (or pick a starter template), select your region or jurisdiction, and Lexi generates a formatted draft with live PDF preview, editing, AI review, and PDF download."
    },
    {
      question: "Can I ask follow-up questions about my contract?",
      answer: "Yes. The Ask Lexi assistant automatically loads your analyzed contract context so you can ask questions about specific clauses, obligations, or terms—or upload a file directly inside the chat."
    },
    {
      question: "Can I listen to an audio summary of my analysis?",
      answer: "Yes. Lexi generates a conversational, risk-tuned audio briefing of your contract analysis so you can listen to key takeaways hands-free."
    },
    {
      question: "Can I export or delete my saved data?",
      answer: "Yes. Signed-in users can export their analyses and drafts as JSON or delete individual documents and their entire account anytime from Settings."
    }
  ];

  const filteredFAQs = faqItems.filter((item) =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Search Bar */}
      <div className="relative mb-10">
        <svg
          className="w-4 h-4 text-[#045A38]/50 absolute left-5 top-1/2 -translate-y-1/2 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="8" strokeWidth="2" />
          <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
        </svg>

        <input
          type="text"
          placeholder="Search questions..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-12 py-3.5 rounded-full bg-[#F2E2C9]/75 border border-[#045A38]/15 text-sm sm:text-base text-[#045A38] placeholder-[#045A38]/45 focus:outline-none focus:border-[#E34222] transition-colors"
        />

        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#E34222] hover:underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Accordion List */}
      {filteredFAQs.length === 0 ? (
        <div className="p-10 rounded-3xl bg-[#F2E2C9]/50 text-center">
          <p className="text-base font-semibold text-[#045A38] mb-1">No matching questions</p>
          <p className="text-sm text-[#045A38]/65">Try a different keyword or clear your search.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFAQs.map((item, index) => {
            const isOpen = openIndex === index;
            return (
              <div
                key={item.question}
                className={`rounded-3xl transition-colors duration-200 ${
                  isOpen ? 'bg-[#F2E2C9]' : 'bg-[#F2E2C9]/55 hover:bg-[#F2E2C9]/80'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleFAQ(index)}
                  aria-expanded={isOpen}
                  className="w-full px-6 sm:px-8 py-5 flex items-center justify-between gap-4 text-left"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-xs font-bold tracking-widest text-[#E34222]">
                      0{index + 1}
                    </span>
                    <span
                      className="text-lg sm:text-xl text-[#045A38]"
                      style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                    >
                      {item.question}
                    </span>
                  </div>

                  <span
                    className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-200 ${
                      isOpen
                        ? 'bg-[#E34222] text-[#F9EBD7] rotate-45'
                        : 'bg-[#045A38]/10 text-[#045A38]'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>

                {isOpen && (
                  <div className="px-6 sm:px-8 pb-6 pl-14 sm:pl-16">
                    <p className="text-sm sm:text-base text-[#045A38]/80 leading-relaxed">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default FAQ;
