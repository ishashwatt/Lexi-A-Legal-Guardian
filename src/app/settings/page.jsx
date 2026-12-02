'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import { getUserDocument } from '../../lib/userService';
import { getUserPreferences } from '../../lib/settingsService';
import { useLanguage } from '../../context/LanguageContext';
import SettingsSidebar from '../../components/settings/SettingsSidebar';
import AccountSettings from '../../components/settings/AccountSettings';
import PrivacySettings from '../../components/settings/PrivacySettings';
import LanguageSettings from '../../components/settings/LanguageSettings';
import StorageSettings from '../../components/settings/StorageSettings';

function SettingsSkeleton() {
  return (
    <div className="min-h-screen bg-[#F9EBD7]">
      <div className="flex max-w-6xl mx-auto px-5 sm:px-8 pt-28 pb-12 gap-8">
        <div className="w-64 h-80 bg-[#F2E2C9] rounded-3xl animate-pulse hidden lg:block" />
        <div className="flex-1 space-y-6">
          <div className="h-12 bg-[#F2E2C9] rounded-3xl animate-pulse" />
          <div className="h-64 bg-[#F2E2C9] rounded-3xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}

function SettingsError({ error, onRetry }) {
  return (
    <div className="min-h-screen bg-[#F9EBD7] text-[#045A38] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[#F2E2C9] border border-[#045A38]/15 rounded-3xl p-8 text-center">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E34222] mb-2">Error</p>
        <h3
          className="text-3xl text-[#045A38] mb-2"
          style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
        >
          Failed to Load Settings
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

// ===== MAIN SETTINGS PAGE (OPTIMIZED) =====
export default function SettingsPage() {
  const router = useRouter();
  const { t } = useLanguage();
  const [authChecked, setAuthChecked] = useState(false);
  const [activeSection, setActiveSection] = useState('account');
  const [userData, setUserData] = useState(null);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ OPTIMIZATION: Memoized load function to prevent re-creation
  const loadUserData = useCallback(async (user) => {
    try {
      console.log('📊 Loading user data...');
      
      // ✅ OPTIMIZATION: Parallel fetch (already good!)
      const [userDoc, prefs] = await Promise.all([
        getUserDocument(user.uid),
        getUserPreferences(user.uid)
      ]);
      
      console.log('📄 User document:', userDoc);
      console.log('⚙️ User preferences:', prefs);
      
      setUserData({
        ...userDoc,
        email: user.email
      });
      setPreferences(prefs);
      
      return true;
    } catch (error) {
      console.error('❌ Error loading settings:', error);
      setError(error.message || 'Failed to load settings data');
      return false;
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    router.prefetch('/dashboard');
    router.prefetch('/auth');

    if (!auth) {
      setAuthChecked(true);
      setLoading(false);
      return () => { mounted = false; };
    }

    // Render shell immediately without blocking on Firestore
    if (auth.currentUser && auth.currentUser.emailVerified) {
      setUserData({
        email: auth.currentUser.email,
        createdAt: auth.currentUser.metadata?.creationTime
      });
    }
    setAuthChecked(true);
    setLoading(false);

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;

      if (user && user.emailVerified) {
        setUserData(prev => ({
          ...prev,
          email: user.email,
          createdAt: prev?.createdAt || user.metadata?.creationTime
        }));
        await loadUserData(user);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [router, loadUserData]);

  // ✅ OPTIMIZATION: Memoized update function
  const handleUpdate = useCallback(async () => {
    try {
      const user = auth.currentUser;
      if (!user) return;
      
      console.log('🔄 Refreshing settings data...');
      await loadUserData(user);
      console.log('✅ Settings data refreshed');
    } catch (error) {
      console.error('❌ Error updating data:', error);
    }
  }, [loadUserData]);

  // ✅ OPTIMIZATION: Retry function
  const handleRetry = useCallback(() => {
    setError(null);
    setLoading(true);
    const user = auth.currentUser;
    if (user) {
      loadUserData(user).then((success) => {
        if (success) {
          setAuthChecked(true);
          setLoading(false);
        }
      });
    }
  }, [loadUserData]);

  // ✅ OPTIMIZATION: Memoized section rendering (prevents re-renders)
  const activeComponent = useMemo(() => {
    console.log('🎨 Rendering section:', activeSection);
    
    switch (activeSection) {
      case 'account':
        return <AccountSettings userData={userData} onUpdate={handleUpdate} />;
      case 'privacy':
        return <PrivacySettings userData={userData} onUpdate={handleUpdate} />;
      case 'language':
        return <LanguageSettings preferences={preferences} onUpdate={handleUpdate} />;
      case 'storage':
        return <StorageSettings />;
      default:
        return <AccountSettings userData={userData} onUpdate={handleUpdate} />;
    }
  }, [activeSection, userData, preferences, handleUpdate]);

  // ✅ LOADING STATE
  if (!authChecked || loading) {
    return <SettingsSkeleton />;
  }

  // ✅ ERROR STATE
  if (error) {
    return <SettingsError error={error} onRetry={handleRetry} />;
  }

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#F2E2C9]/95 backdrop-blur-xl border-b border-[#045A38]/12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-3.5">
          <div className="flex items-center justify-between gap-4">
            {/* Left: Brand + Nav Links (matches DashboardNav) */}
            <div className="flex items-center gap-6">
              <button
                onClick={() => router.push('/intro')}
                className="flex items-center gap-2.5 group"
              >
                <img src="/logo.png" alt="Lexi Logo" className="w-8 h-8 object-contain" />
                <span
                  className="text-2xl text-[#045A38] group-hover:text-[#E34222] transition-colors"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
                >
                  Lexi
                </span>
              </button>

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
                <button onClick={() => router.push('/dashboard')} className="hover:text-[#E34222] transition-colors">
                  Dashboard
                </button>
              </div>
            </div>

            {/* Right: Page indicator / Auth */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => router.push('/dashboard')}
                className="md:hidden px-3.5 py-1.5 rounded-full border border-[#045A38]/20 text-xs font-semibold text-[#045A38]"
              >
                Dashboard
              </button>
              <span className="hidden sm:inline text-xs font-semibold text-[#045A38]/80">
                {t('settings.title') || 'Settings'}
              </span>
              {!auth?.currentUser && (
                <button
                  onClick={() => router.push('/auth')}
                  className="px-5 py-2 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] text-xs sm:text-sm font-semibold transition-colors"
                >
                  Sign In →
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <div className="flex flex-col lg:flex-row max-w-7xl mx-auto px-5 sm:px-8 pt-24 pb-12 gap-8">
        <SettingsSidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
        />

        {/* Settings Panels (dark container for sub-panel legibility until sub-panels are themed) */}
        <div className="flex-1 rounded-3xl bg-[#045A38] text-[#F9EBD7] p-6 sm:p-8 shadow-xl">
          {activeComponent}
        </div>
      </div>
    </div>
  );
}