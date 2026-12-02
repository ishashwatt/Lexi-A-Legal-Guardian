"use client";

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { logout } from '../../lib/auth';

export default function Navbar({ router }) {
  const [scrolled, setScrolled] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    router.prefetch('/intro');
    router.prefetch('/home');
    router.prefetch('/drafter');
    router.prefetch('/auth');
    router.prefetch('/dashboard');
    router.prefetch('/FooterComponents/about');
  }, [router]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!auth) {
      setIsLoggedIn(false);
      setUser(null);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser && currentUser.emailVerified) {
        setIsLoggedIn(true);
        setUser({
          name: currentUser.displayName || 'User',
          email: currentUser.email,
          photoURL: currentUser.photoURL
        });
      } else {
        setIsLoggedIn(false);
        setUser(null);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      setIsLoggedIn(false);
      setUser(null);
      setActiveDropdown(null);
      router.push('/intro');
    } catch (error) {
      console.error('Logout error:', error);
      alert('Failed to logout. Please try again.');
    }
  };

  const handleDashboard = () => {
    router.push('/dashboard');
    setActiveDropdown(null);
  };

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[#F2E2C9]/95 backdrop-blur-xl border-[#045A38]/15 shadow-sm'
          : 'bg-[#F2E2C9]/80 backdrop-blur-md border-[#045A38]/10'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5">
        <div className="flex items-center justify-between">
          {/* Left: Wordmark */}
          <div
            className="flex items-center gap-2.5 cursor-pointer group"
            onClick={() => router.push('/intro')}
          >
            <div className="w-8 h-8 relative group-hover:scale-105 transition-transform duration-200">
              <img src="/logo.png" alt="Lexi Logo" className="w-full h-full object-contain" />
            </div>
            <span
              className="text-[#045A38] text-2xl tracking-tight group-hover:text-[#E34222] transition-colors"
              style={{ fontFamily: 'var(--font-serif), serif' }}
            >
              Lexi
            </span>
          </div>

          {/* Center: Clean Editorial Nav */}
          <div className="hidden md:flex items-center gap-9">
            <div
              className="relative"
              onMouseEnter={() => setActiveDropdown('features')}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button className="text-[#045A38]/75 hover:text-[#045A38] transition-colors text-[12px] font-semibold uppercase tracking-[0.16em] flex items-center gap-1.5">
                Features
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeDropdown === 'features' ? 'rotate-180' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              <AnimatePresence>
                {activeDropdown === 'features' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute top-full left-0 mt-3 w-64 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl p-2 shadow-xl"
                  >
                    {[
                      { name: 'Contract Analyzer', href: '/home', desc: 'AI-powered risk & clause scan' },
                      { name: 'Document Drafter', href: '/drafter', desc: 'Create legal documents' },
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        onClick={() => {
                          router.push(item.href);
                          setActiveDropdown(null);
                        }}
                        className="p-3 rounded-xl hover:bg-[#045A38]/5 cursor-pointer transition-colors group"
                      >
                        <div className="font-semibold text-[#045A38] group-hover:text-[#E34222] transition-colors text-sm">
                          {item.name}
                        </div>
                        <div className="text-xs text-[#045A38]/60 mt-0.5">{item.desc}</div>
                      </div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => {
                document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="text-[#045A38]/75 hover:text-[#045A38] transition-colors text-[12px] font-semibold uppercase tracking-[0.16em]"
            >
              How It Works
            </button>

            <button
              onClick={() => router.push('/FooterComponents/about')}
              className="text-[#045A38]/75 hover:text-[#045A38] transition-colors text-[12px] font-semibold uppercase tracking-[0.16em]"
            >
              About
            </button>
          </div>

          {/* Right: Auth / CTA */}
          <div className="flex items-center gap-3">
            {!isLoggedIn ? (
              <>
                <button
                  onClick={() => router.push('/auth')}
                  className="text-[#045A38]/80 hover:text-[#045A38] transition-colors text-xs sm:text-sm font-semibold px-2"
                >
                  Sign In
                </button>

                <button
                  onClick={() => router.push('/auth')}
                  className="group flex items-center gap-2 pl-4 pr-2 py-1.5 bg-[#045A38] text-[#F9EBD7] font-semibold rounded-full hover:bg-[#E34222] transition-all duration-200 text-xs sm:text-sm"
                >
                  <span>Start for Free</span>
                  <span className="w-6 h-6 rounded-full bg-[#F9EBD7] text-[#045A38] group-hover:text-[#E34222] flex items-center justify-center transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                    </svg>
                  </span>
                </button>
              </>
            ) : (
              <div
                className="relative"
                onMouseEnter={() => setActiveDropdown('profile')}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button className="flex items-center gap-2 px-3.5 py-1.5 bg-[#045A38]/8 hover:bg-[#045A38]/12 rounded-full transition-colors border border-[#045A38]/15">
                  <svg className="w-4 h-4 text-[#045A38]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span className="text-[#045A38] text-xs sm:text-sm font-semibold hidden sm:block">
                    {user?.name || 'Profile'}
                  </span>
                  <svg
                    className={`w-3.5 h-3.5 text-[#045A38]/70 transition-transform duration-200 ${
                      activeDropdown === 'profile' ? 'rotate-180' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                <AnimatePresence>
                  {activeDropdown === 'profile' && (
                    <motion.div
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 8 }}
                      transition={{ duration: 0.18 }}
                      className="absolute top-full right-0 mt-2 w-48 bg-[#F9EBD7] border border-[#045A38]/15 rounded-2xl p-2 shadow-xl"
                    >
                      <div
                        onClick={handleDashboard}
                        className="p-3 rounded-xl hover:bg-[#045A38]/5 cursor-pointer transition-colors group flex items-center gap-3"
                      >
                        <span className="font-semibold text-[#045A38] group-hover:text-[#E34222] text-sm">Dashboard</span>
                      </div>
                      <div className="border-t border-[#045A38]/10 my-1" />
                      <div
                        onClick={handleLogout}
                        className="p-3 rounded-xl hover:bg-[#E34222]/10 cursor-pointer transition-colors group flex items-center gap-3"
                      >
                        <span className="font-semibold text-[#045A38] group-hover:text-[#E34222] text-sm">Logout</span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.nav>
  );
}
