'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { getUserDocument } from '../../lib/userService';
import { getUserStats } from '../../lib/dashboardService';
import DashboardNav from '../../components/dashboard/DashboardNav';
import StatsCards from '../../components/dashboard/StatsCards';
import RecentDocuments from '../../components/dashboard/RecentDocuments';

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#F9EBD7]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-12 space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-[#F2E2C9] rounded-3xl animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-[#F2E2C9] rounded-3xl animate-pulse" />
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }) {
  return (
    <div className="min-h-screen bg-[#F9EBD7] text-[#045A38] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#F2E2C9] border border-[#045A38]/15 rounded-3xl p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">Error</p>
        <h3
          className="text-3xl text-[#045A38] mb-2"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
        >
          Failed to Load Dashboard
        </h3>
        <p className="text-[#045A38]/75 text-sm mb-6">{error}</p>
        <button
          onClick={onRetry}
          className="px-6 py-3 bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] rounded-full text-sm font-semibold transition-colors"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const [userData, setUserData] = useState(null);
  const [stats, setStats] = useState({ totalUploaded: 0, totalAnalyzed: 0, totalDrafted: 0 });
  const [isGuest, setIsGuest] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const displayName = useMemo(() => {
    return userData?.displayName || userData?.name || 'Guest';
  }, [userData]);

  const handleDataUpdate = useCallback(async () => {
    const user = auth?.currentUser;
    if (!user) return;
    try {
      const [userDoc, userStats] = await Promise.all([
        getUserDocument(user.uid),
        getUserStats(user.uid)
      ]);
      setUserData({
        ...userDoc,
        email: user.email,
        displayName: user.displayName || userDoc?.displayName || 'User'
      });
      setStats(userStats);
    } catch (err) {
      console.error('Error refreshing dashboard:', err);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    router.prefetch('/home');
    router.prefetch('/drafter');
    router.prefetch('/auth');

    if (!auth) {
      setIsGuest(true);
      setLoading(false);
      return () => { mounted = false; };
    }

    // Render shell immediately if Firebase Auth already has user in memory
    if (auth.currentUser && auth.currentUser.emailVerified) {
      setIsGuest(false);
      setUserData({
        email: auth.currentUser.email,
        displayName: auth.currentUser.displayName || 'User'
      });
    }
    setLoading(false);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;

      if (user && user.emailVerified) {
        setIsGuest(false);
        setUserData(prev => ({
          ...prev,
          email: user.email,
          displayName: user.displayName || prev?.displayName || 'User'
        }));
        try {
          const [userDoc, userStats] = await Promise.all([
            getUserDocument(user.uid),
            getUserStats(user.uid)
          ]);
          if (!mounted) return;

          setUserData({
            ...userDoc,
            email: user.email,
            displayName: user.displayName || userDoc?.displayName || 'User'
          });
          setStats(userStats);
        } catch (err) {
          if (!mounted) return;
          setError(err.message || 'Failed to load dashboard data');
        }
      } else {
        setIsGuest(true);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [router]);

  const handleRetry = useCallback(() => {
    setError(null);
    setLoading(true);
    window.location.reload();
  }, []);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={handleRetry} />;

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      <DashboardNav userName={displayName} isGuest={isGuest} />

      <main className="max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-20">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#045A38]/12">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">
              Workspace
            </p>
            <h1
              className="text-4xl sm:text-5xl text-[#045A38] tracking-[-0.02em]"
              style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
            >
              {isGuest ? 'Dashboard Preview' : `Welcome back, ${displayName}`}
            </h1>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => router.push('/home')}
              className="px-5 py-2.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] text-xs sm:text-sm font-semibold transition-colors"
            >
              Analyze Contract →
            </button>
            <button
              onClick={() => router.push('/drafter')}
              className="px-5 py-2.5 rounded-full border border-[#045A38]/25 text-[#045A38] hover:border-[#E34222] text-xs sm:text-sm font-semibold transition-colors"
            >
              New Draft
            </button>
          </div>
        </div>

        {/* Guest Preview Notice */}
        {isGuest && (
          <div className="mb-8 p-6 rounded-3xl bg-[#045A38] text-[#F9EBD7] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E34222] mb-1">
                Guest Preview
              </p>
              <p className="text-sm text-[#F9EBD7]/85">
                Sign in with your account to save analyzed contracts, drafts, and history here.
              </p>
            </div>
            <button
              onClick={() => router.push('/auth')}
              className="flex-shrink-0 px-5 py-2.5 rounded-full bg-[#F9EBD7] text-[#045A38] hover:bg-[#E34222] hover:text-[#F9EBD7] text-xs sm:text-sm font-semibold transition-colors"
            >
              Sign In →
            </button>
          </div>
        )}

        {/* Stats */}
        <StatsCards stats={stats} />

        {/* Saved Documents */}
        <RecentDocuments onUpdate={handleDataUpdate} />
      </main>
    </div>
  );
}
