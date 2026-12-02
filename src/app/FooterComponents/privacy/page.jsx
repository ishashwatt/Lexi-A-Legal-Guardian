"use client";

import { useRouter } from 'next/navigation';
import Navbar from '../../../components/intro/Navbar';
import Footer from '../../../components/intro/Footer';

export default function PrivacyPage() {
  const router = useRouter();

  const sections = [
    {
      num: '01',
      title: 'Information We Handle',
      items: [
        'Account Details: Your name, email address, and profile preferences managed through Firebase Authentication and Firestore.',
        'Uploaded Documents: Contracts you upload are sent to the AI analysis endpoint to generate risk scores, summaries, and Q&A responses.',
        'Saved Work: Analyses and generated drafts are stored in your account only so you can revisit or export them from your Dashboard.'
      ]
    },
    {
      num: '02',
      title: 'How Your Data Is Used',
      items: [
        'To analyze uploaded contracts, highlight potential risk clauses, and answer your document questions.',
        'To generate and preview custom legal document drafts based on your prompts.',
        'To let you export your saved data or delete your documents and account anytime from Settings.'
      ]
    },
    {
      num: '03',
      title: 'Your Control & Choices',
      items: [
        'Export Data: Download a JSON copy of your profile, analyses, and drafts from Settings → Privacy.',
        'Delete Documents: Remove individual analyses/drafts or clear all stored documents at any time.',
        'Delete Account: Permanently remove your account and associated records directly from Settings.'
      ]
    }
  ];

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      <Navbar router={router} />

      <main className="max-w-4xl mx-auto px-5 sm:px-8 pt-32 pb-24">
        <button
          onClick={() => router.push('/intro')}
          className="mb-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#045A38]/70 hover:text-[#E34222] transition-colors"
        >
          <span>←</span> Back to Home
        </button>

        {/* Editorial Header */}
        <div className="pb-10 mb-12 border-b border-[#045A38]/15">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E34222] mb-4">
            Privacy &amp; AI Disclaimer
          </p>
          <h1
            className="text-4xl sm:text-6xl text-[#045A38] leading-[1.0] tracking-[-0.02em] mb-4"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Transparency &amp; <span className="text-[#E34222]">Disclaimer.</span>
          </h1>
          <p className="text-sm text-[#045A38]/65">
            Clear terms on how Lexi works and what it is (and isn&apos;t) meant for.
          </p>
        </div>

        {/* Important AI Legal Disclaimer */}
        <div className="p-7 sm:p-8 rounded-3xl bg-[#045A38] text-[#F9EBD7] mb-12">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">
            Important Notice
          </p>
          <h2
            className="text-2xl sm:text-3xl mb-3"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Not a substitute for a licensed attorney.
          </h2>
          <p className="text-sm sm:text-base text-[#F9EBD7]/85 leading-relaxed">
            Lexi is an AI-assisted educational and productivity tool. All risk scores, clause
            explanations, summaries, and drafted templates are provided for informational purposes
            only and do not constitute formal legal advice or create an attorney–client relationship.
            Always consult a qualified lawyer before signing high-stakes or binding agreements.
          </p>
        </div>

        {/* Privacy Sections */}
        <div className="space-y-8">
          {sections.map((section) => (
            <section
              key={section.num}
              className="p-7 sm:p-8 rounded-3xl bg-[#F2E2C9]/60"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="text-xs font-bold tracking-widest text-[#E34222]">
                  {section.num}
                </span>
                <h2
                  className="text-2xl sm:text-3xl text-[#045A38]"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                >
                  {section.title}
                </h2>
              </div>

              <ul className="space-y-3">
                {section.items.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-base text-[#045A38]/80 leading-relaxed"
                  >
                    <span className="text-[#E34222] mt-1 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <Footer router={router} />
    </div>
  );
}
