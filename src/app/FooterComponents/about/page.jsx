"use client";

import { useRouter } from 'next/navigation';
import Navbar from '../../../components/intro/Navbar';
import Footer from '../../../components/intro/Footer';

export default function AboutPage() {
  const router = useRouter();

  const pillars = [
    {
      num: '01',
      title: 'Instant Risk Scoring',
      desc: 'Scans uploaded PDF, DOCX, and TXT agreements to surface one-sided clauses, liability traps, and missing protections.'
    },
    {
      num: '02',
      title: 'Plain-English Clarity',
      desc: 'Translates dense legal terminology into clear, everyday language—with both line-by-line summaries and audio briefings.'
    },
    {
      num: '03',
      title: 'Context-Aware Chatbot',
      desc: 'Lets you ask follow-up questions about specific sections, obligations, or negotiation points in your document.'
    },
    {
      num: '04',
      title: 'Multi-Country Drafting',
      desc: 'Generates structured legal drafts tailored to your prompt and jurisdiction, complete with AI review and PDF export.'
    }
  ];

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      <Navbar router={router} />

      <main className="max-w-5xl mx-auto px-5 sm:px-8 pt-32 pb-24">
        <button
          onClick={() => router.push('/intro')}
          className="mb-10 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#045A38]/70 hover:text-[#E34222] transition-colors"
        >
          <span>←</span> Back to Home
        </button>

        {/* Editorial Header */}
        <div className="pb-12 mb-14 border-b border-[#045A38]/15">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#E34222] mb-4">
            About the Project
          </p>
          <h1
            className="text-4xl sm:text-6xl lg:text-7xl text-[#045A38] leading-[0.98] tracking-[-0.02em] mb-6"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Making legal documents{' '}
            <span className="text-[#E34222]">readable</span> for everyone.
          </h1>
          <p className="text-base sm:text-xl text-[#045A38]/75 max-w-3xl leading-relaxed">
            Lexi is an AI-powered legal document analyzer and drafter built to help individuals,
            freelancers, and founders understand what they are signing—before they commit.
          </p>
        </div>

        {/* Mission & Vision */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <div className="p-8 rounded-3xl bg-[#F2E2C9]/60">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E34222] mb-3">
              Our Mission
            </p>
            <h2
              className="text-2xl sm:text-3xl text-[#045A38] mb-3"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Clarity without the legal bill.
            </h2>
            <p className="text-sm sm:text-base text-[#045A38]/75 leading-relaxed">
              Contracts are written in dense jargon that most people skip reading. Lexi breaks down
              every clause, highlights hidden obligations, and gives practical negotiation points in seconds.
            </p>
          </div>

          <div className="p-8 rounded-3xl bg-[#F2E2C9]/60">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E34222] mb-3">
              Our Vision
            </p>
            <h2
              className="text-2xl sm:text-3xl text-[#045A38] mb-3"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Confident decisions before every signature.
            </h2>
            <p className="text-sm sm:text-base text-[#045A38]/75 leading-relaxed">
              Whether you are reviewing an NDA, a freelance agreement, or drafting a new document,
              Lexi acts as a calm, plain-English first-pass guardian.
            </p>
          </div>
        </div>

        {/* Core Pillars */}
        <div className="mb-16">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-6">
            What Lexi Does
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {pillars.map((item) => (
              <div
                key={item.num}
                className="p-7 rounded-3xl bg-[#F2E2C9]/45 border border-[#045A38]/10"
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
                <p className="text-sm text-[#045A38]/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Closing CTA Banner */}
        <div className="p-8 rounded-3xl bg-[#045A38] text-[#F9EBD7] flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">
              Get Started
            </p>
            <h3
              className="text-2xl sm:text-3xl"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Built for speed, clarity, and accessibility.
            </h3>
          </div>

          <button
            onClick={() => router.push('/auth')}
            className="flex-shrink-0 px-6 py-3 rounded-full bg-[#F9EBD7] text-[#045A38] hover:bg-[#E34222] hover:text-[#F9EBD7] font-semibold text-sm transition-colors"
          >
            Try Lexi →
          </button>
        </div>
      </main>

      <Footer router={router} />
    </div>
  );
}
