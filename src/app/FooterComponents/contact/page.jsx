"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '../../../components/intro/Navbar';
import Footer from '../../../components/intro/Footer';

export default function ContactPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const contactEmail = 'asklexiofficial@gmail.com';

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(formData.subject || `Message from ${formData.name}`);
    const body = encodeURIComponent(
      `Name: ${formData.name}\nEmail: ${formData.email}\n\n${formData.message}`
    );
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 4000);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API is unavailable
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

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
            Get in Touch
          </p>
          <h1
            className="text-4xl sm:text-6xl lg:text-7xl text-[#045A38] leading-[0.98] tracking-[-0.02em] mb-5"
            style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
          >
            Let&apos;s <span className="text-[#E34222]">connect.</span>
          </h1>
          <p className="text-base sm:text-xl text-[#045A38]/75 max-w-2xl leading-relaxed">
            Have feedback, a bug report, or a question about Lexi? Reach out directly by email or GitHub.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left: Direct Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-7 rounded-3xl bg-[#F2E2C9]/65">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E34222] mb-2">
                Email
              </p>
              <a
                href={`mailto:${contactEmail}`}
                className="text-lg sm:text-xl font-semibold text-[#045A38] hover:text-[#E34222] transition-colors break-all"
              >
                {contactEmail}
              </a>
              <p className="text-xs text-[#045A38]/65 mt-2 mb-4">
                For project feedback, questions, or collaboration.
              </p>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="px-4 py-2 rounded-full text-xs font-semibold bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] transition-colors"
              >
                {copied ? 'Copied!' : 'Copy Email'}
              </button>
            </div>

            <div className="p-7 rounded-3xl bg-[#F2E2C9]/65">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E34222] mb-2">
                Source Code
              </p>
              <p className="text-base font-semibold text-[#045A38] mb-1">
                GitHub Repository
              </p>
              <p className="text-xs text-[#045A38]/65 mb-4">
                Explore the codebase or open an issue on GitHub.
              </p>
              <a
                href="https://github.com/ishashwatt/Lexi-A-Legal-Guardian"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border border-[#045A38]/25 text-[#045A38] hover:bg-[#045A38] hover:text-[#F9EBD7] transition-colors"
              >
                View on GitHub →
              </a>
            </div>
          </div>

          {/* Right: Mailto Message Composer */}
          <div className="lg:col-span-7 p-7 sm:p-9 rounded-3xl bg-[#F2E2C9]/55">
            <h2
              className="text-2xl sm:text-3xl text-[#045A38] mb-2"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              Send a message
            </h2>
            <p className="text-xs sm:text-sm text-[#045A38]/65 mb-6">
              This will open your default email app with your message pre-filled.
            </p>

            {submitted && (
              <div className="mb-6 p-4 rounded-2xl bg-[#045A38]/10 text-[#045A38] text-sm font-medium">
                ✓ Opening your email client to send your message to {contactEmail}.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/75 mb-2">
                    Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] placeholder-[#045A38]/40 focus:border-[#E34222] focus:outline-none transition-colors text-sm"
                    placeholder="Your name"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/75 mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] placeholder-[#045A38]/40 focus:border-[#E34222] focus:outline-none transition-colors text-sm"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/75 mb-2">
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] placeholder-[#045A38]/40 focus:border-[#E34222] focus:outline-none transition-colors text-sm"
                  placeholder="How can we help?"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/75 mb-2">
                  Message
                </label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  required
                  rows={5}
                  className="w-full px-4 py-3 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl text-[#045A38] placeholder-[#045A38]/40 focus:border-[#E34222] focus:outline-none transition-colors resize-none text-sm"
                  placeholder="Write your message here..."
                />
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] font-semibold text-sm transition-colors shadow-md"
              >
                Send Message →
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer router={router} />
    </div>
  );
}
