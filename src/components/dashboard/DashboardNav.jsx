'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { logout } from '../../lib/auth';

export default function DashboardNav({ userName, isGuest = false }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      sessionStorage.clear();
      router.push('/intro');
    } catch (error) {
      console.error('Logout error:', error);
      setLoggingOut(false);
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[#F2E2C9]/95 backdrop-blur-xl border-b border-[#045A38]/12">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5">
        <div className="flex items-center justify-between gap-4">
          {/* Left: Brand */}
          <div className="flex items-center gap-6">
            <div
              onClick={() => router.push('/intro')}
              className="flex items-center gap-2.5 cursor-pointer group"
            >
              <img src="/logo.png" alt="Lexi Logo" className="w-8 h-8 object-contain" />
              <span
                className="text-2xl text-[#045A38] group-hover:text-[#E34222] transition-colors"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
              >
                Lexi
              </span>
            </div>

            <div className="hidden md:flex items-center gap-6 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#045A38]/75">
              <button onClick={() => router.push('/intro')} className="hover:text-[#E34222] transition-colors">
                Intro
              </button>
              <button onClick={() => router.push('/home')} className="hover:text-[#E34222] transition-colors">
                Analyzer
              </button>
              <button onClick={() => router.push('/drafter')} className="hover:text-[#E34222] transition-colors">
                Drafter
              </button>
              <button onClick={() => router.push('/settings')} className="hover:text-[#E34222] transition-colors">
                Settings
              </button>
            </div>
          </div>

          {/* Right: User / Auth */}
          <div className="flex items-center gap-3">
            {isGuest ? (
              <button
                onClick={() => router.push('/auth')}
                className="px-5 py-2 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] text-xs sm:text-sm font-semibold transition-colors"
              >
                Sign In →
              </button>
            ) : (
              <>
                <span className="hidden sm:inline text-xs font-semibold text-[#045A38]/80">
                  {userName || 'Account'}
                </span>
                <button
                  onClick={() => router.push('/settings')}
                  className="md:hidden px-3.5 py-1.5 rounded-full border border-[#045A38]/20 text-xs font-semibold text-[#045A38]"
                >
                  Settings
                </button>
                <button
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="px-4 py-1.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] text-xs font-semibold transition-colors disabled:opacity-50"
                >
                  {loggingOut ? 'Signing out...' : 'Logout'}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
