"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase';
import {
  loginEmail,
  signUpEmail,
  loginWithGoogle,
  sendReset,
  resendVerificationEmail
} from '../../lib/auth';
import VerificationModal from '../../components/auth/VerificationModal';
import SuccessModal from '../../components/auth/SuccessModal';
import AuthMethodModal from '../../components/auth/AuthMethodModal';
import CountryDropdown from '../../components/auth/CountryDropdown';

export default function AuthPage() {
  const router = useRouter();

  const [isSignUp, setIsSignUp] = useState(false);
  const [loginData, setLoginData] = useState({ email: '', password: '' });
  const [signupData, setSignupData] = useState({
    username: '',
    name: '',
    gender: '',
    dob: '',
    email: '',
    region: '',
    password: '',
    confirmPassword: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [authLoading, setAuthLoading] = useState(true);

  const [showEmailVerificationModal, setShowEmailVerificationModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showAuthMethodModal, setShowAuthMethodModal] = useState(false);
  const [modalType, setModalType] = useState('');
  const [verificationEmail, setVerificationEmail] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [pendingSignupEmail, setPendingSignupEmail] = useState('');

  const [passwordStrength, setPasswordStrength] = useState({
    hasMinLength: false,
    hasUpperCase: false,
    hasLowerCase: false,
    hasNumber: false,
    hasSpecialChar: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [genderOpen, setGenderOpen] = useState(false);
  const genderRef = useRef(null);

  useEffect(() => {
    if (!genderOpen) return;
    const handleClickOutside = (e) => {
      if (genderRef.current && !genderRef.current.contains(e.target)) {
        setGenderOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [genderOpen]);

  useEffect(() => {
    router.prefetch('/home');
    router.prefetch('/drafter');
    router.prefetch('/intro');
  }, [router]);

  useEffect(() => {
    let mounted = true;
    const authTimeout = setTimeout(() => {
      if (mounted) setAuthLoading(false);
    }, 4000);

    if (!auth) {
      setAuthLoading(false);
      return () => {
        mounted = false;
        clearTimeout(authTimeout);
      };
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!mounted) return;
      if (user) {
        if (user.emailVerified) {
          router.replace('/home');
        } else {
          await signOut(auth);
          setAuthLoading(false);
        }
      } else {
        setAuthLoading(false);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(authTimeout);
      unsubscribe();
    };
  }, [router]);

  useEffect(() => {
    const password = signupData.password;
    setPasswordStrength({
      hasMinLength: password.length >= 8,
      hasUpperCase: /[A-Z]/.test(password),
      hasLowerCase: /[a-z]/.test(password),
      hasNumber: /[0-9]/.test(password),
      hasSpecialChar: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    });
  }, [signupData.password]);

  const isPasswordValid = useCallback(() => {
    return Object.values(passwordStrength).every(Boolean);
  }, [passwordStrength]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#F9EBD7] flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 mx-auto mb-3">
            <img src="/logo.png" alt="Lexi Logo" className="w-full h-full object-contain animate-pulse" />
          </div>
          <p className="text-[#045A38] text-sm font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  const ensureFirebaseReady = () => {
    if (!auth) {
      setError('Firebase is not configured yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local or continue as a Guest.');
      return false;
    }
    return true;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!ensureFirebaseReady()) return;
    setLoading(true);
    setError('');

    try {
      await loginEmail({
        email: loginData.email.trim(),
        password: loginData.password
      });

      const user = auth.currentUser;
      if (!user) throw new Error('Authentication failed');

      if (!user.emailVerified) {
        await signOut(auth);
        setVerificationEmail(loginData.email);
        setModalType('email-verification');
        setShowEmailVerificationModal(true);
        setLoading(false);
        return;
      }

      setSuccessMessage('Welcome back!');
      setShowSuccessModal(true);
      setLoading(false);
      setTimeout(() => router.replace('/home'), 1200);
    } catch (err) {
      try {
        await signOut(auth);
      } catch {
        // Ignore signout cleanup error
      }
      let errorMessage = 'Login failed. Please try again.';
      if (err.code === 'auth/user-not-found') errorMessage = 'No account found with this email.';
      else if (err.code === 'auth/wrong-password') errorMessage = 'Incorrect password.';
      else if (err.code === 'auth/invalid-email') errorMessage = 'Invalid email address.';
      else if (err.code === 'auth/too-many-requests') errorMessage = 'Too many attempts. Please try again later.';
      else if (err.message) errorMessage = err.message;
      setError(errorMessage);
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    if (!ensureFirebaseReady()) return;
    setLoading(true);
    setError('');

    if (!signupData.gender) {
      setError('Please select your gender.');
      setLoading(false);
      return;
    }

    if (!signupData.region) {
      setError('Please select your region.');
      setLoading(false);
      return;
    }

    if (!isPasswordValid()) {
      setError('Password does not meet security requirements.');
      setLoading(false);
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    const birthDate = new Date(signupData.dob);
    const today = new Date();
    if (today.getFullYear() - birthDate.getFullYear() < 13) {
      setError('You must be at least 13 years old to sign up.');
      setLoading(false);
      return;
    }

    try {
      const signupPromise = signUpEmail({
        username: signupData.name.trim(),
        email: signupData.email.trim(),
        password: signupData.password,
        uniqueUsername: signupData.username.trim().toLowerCase(),
        gender: signupData.gender,
        dob: signupData.dob,
        region: signupData.region.trim()
      });

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Signup is taking too long. Please try again.')), 15000)
      );

      await Promise.race([signupPromise, timeoutPromise]);

      setPendingSignupEmail(signupData.email);
      setShowAuthMethodModal(true);
      setLoading(false);
      setSignupData({
        username: '',
        name: '',
        gender: '',
        dob: '',
        email: '',
        region: '',
        password: '',
        confirmPassword: ''
      });
    } catch (err) {
      let errorMessage = 'Signup failed. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please sign in.';
        setIsSignUp(false);
        setLoginData({ email: signupData.email, password: '' });
      } else if (err.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address.';
      } else if (err.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak.';
      } else if (err.message) {
        errorMessage = err.message;
      }
      setError(errorMessage);
      setLoading(false);
    }
  };

  const handleAuthMethodSelect = async () => {
    setShowAuthMethodModal(false);
    setVerificationEmail(pendingSignupEmail);
    setModalType('email-verification');
    setShowEmailVerificationModal(true);
    if (auth) await auth.signOut();
  };

  const handleGoogleSignIn = async () => {
    if (!ensureFirebaseReady()) return;
    setLoading(true);
    setError('');
    try {
      await loginWithGoogle();
      setSuccessMessage('Welcome!');
      setShowSuccessModal(true);
      setLoading(false);
      setTimeout(() => router.replace('/home'), 1200);
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!ensureFirebaseReady()) return;
    const email = loginData.email.trim();
    if (!email) {
      setError('Please enter your email first.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await sendReset(email);
      setVerificationEmail(email);
      setModalType('forgot-password');
      setShowEmailVerificationModal(true);
      setLoading(false);
    } catch {
      setError('Failed to send reset email.');
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    try {
      await resendVerificationEmail();
      return true;
    } catch {
      return false;
    }
  };

  const handleEmailModalClose = () => {
    setShowEmailVerificationModal(false);
    if (modalType === 'email-verification') {
      setIsSignUp(false);
      setLoginData({ email: verificationEmail, password: '' });
    }
  };

  const handleAuthMethodModalClose = async () => {
    setShowAuthMethodModal(false);
    if (auth) await auth.signOut();
  };

  const switchMode = (signUpMode) => {
    setIsSignUp(signUpMode);
    setError('');
  };

  const inputClass =
    'w-full px-4 py-3 rounded-2xl bg-[#F9EBD7] border border-[#045A38]/15 text-sm text-[#045A38] placeholder-[#045A38]/40 focus:outline-none focus:border-[#E34222] transition-colors';

  return (
    <div
      className="min-h-screen bg-[#F9EBD7] text-[#045A38] py-6 px-4 sm:px-8 flex flex-col selection:bg-[#E34222] selection:text-[#F9EBD7]"
      style={{ fontFamily: 'var(--font-sans), system-ui, sans-serif' }}
    >
      <style jsx global>{`
        input:-webkit-autofill,
        input:-webkit-autofill:hover,
        input:-webkit-autofill:focus,
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 1000px #F9EBD7 inset !important;
          box-shadow: 0 0 0 1000px #F9EBD7 inset !important;
          -webkit-text-fill-color: #045A38 !important;
          caret-color: #045A38 !important;
          transition: background-color 5000s ease-in-out 0s;
        }
      `}</style>
      <div className="max-w-5xl w-full mx-auto my-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <button
            type="button"
            onClick={() => router.push('/intro')}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#045A38]/70 hover:text-[#E34222] transition-colors"
          >
            <span>←</span> Back to Home
          </button>

          <button
            type="button"
            onClick={() => router.push('/home')}
            className="text-xs font-semibold text-[#045A38]/75 hover:text-[#E34222] transition-colors"
          >
            Continue as Guest →
          </button>
        </div>

        {/* Split Editorial Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl border border-[#045A38]/15 bg-[#F2E2C9] shadow-2xl shadow-[#045A38]/10">
          {/* Left Emerald Editorial Panel */}
          <div className="lg:col-span-5 bg-[#045A38] text-[#F9EBD7] p-8 sm:p-10 flex flex-col justify-between rounded-t-3xl lg:rounded-tr-none lg:rounded-l-3xl">
            <div>
              <div className="flex items-center gap-3 mb-10">
                <img src="/logo.png" alt="Lexi Logo" className="w-9 h-9 object-contain" />
                <span
                  className="text-2xl tracking-tight"
                  style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
                >
                  Lexi
                </span>
              </div>

              <h1
                className="text-4xl sm:text-5xl leading-[1.02] tracking-[-0.02em] mb-5"
                style={{ fontFamily: 'var(--font-serif), Georgia, serif', fontWeight: 400 }}
              >
                Your calm <span className="text-[#E34222]">legal</span> workspace.
              </h1>

              <p className="text-sm text-[#F9EBD7]/80 leading-relaxed mb-8">
                Sign in to save contract risk reports, revisit your AI-drafted agreements, and manage your preferences across devices.
              </p>

              <div className="space-y-3 text-xs text-[#F9EBD7]/85">
                <div className="flex items-center gap-2.5">
                  <span className="text-[#E34222] font-bold">01</span>
                  <span>Save &amp; revisit analyzed contracts</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#E34222] font-bold">02</span>
                  <span>Store &amp; edit custom PDF drafts</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className="text-[#E34222] font-bold">03</span>
                  <span>Share session links anytime</span>
                </div>
              </div>
            </div>

            <div className="pt-8 mt-8 border-t border-[#F9EBD7]/15">
              <p className="text-xs text-[#F9EBD7]/65 mb-2">Just want to try the tools?</p>
              <button
                type="button"
                onClick={() => router.push('/home')}
                className="text-xs font-bold uppercase tracking-[0.16em] text-[#F9EBD7] hover:text-[#E34222] transition-colors"
              >
                Open Analyzer Without Signing In →
              </button>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-7 sm:p-10">
            {/* Mode Switcher */}
            <div className="inline-flex p-1 rounded-full bg-[#F9EBD7] border border-[#045A38]/12 mb-7">
              <button
                type="button"
                onClick={() => switchMode(false)}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-colors ${
                  !isSignUp ? 'bg-[#045A38] text-[#F9EBD7]' : 'text-[#045A38]/70 hover:text-[#045A38]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode(true)}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-colors ${
                  isSignUp ? 'bg-[#045A38] text-[#F9EBD7]' : 'text-[#045A38]/70 hover:text-[#045A38]'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Google Sign-In */}
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3 px-4 rounded-full bg-[#F9EBD7] border border-[#045A38]/20 hover:border-[#E34222] text-[#045A38] font-semibold text-sm flex items-center justify-center gap-3 transition-colors mb-6"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3 mb-6">
              <div className="h-[1px] flex-1 bg-[#045A38]/12" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#045A38]/50">
                or with email
              </span>
              <div className="h-[1px] flex-1 bg-[#045A38]/12" />
            </div>

            {error && (
              <div className="mb-5 px-4 py-3 rounded-2xl bg-[#E34222]/12 text-[#E34222] text-xs sm:text-sm font-semibold">
                {error}
              </div>
            )}

            {!isSignUp ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={loginData.email}
                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-semibold text-[#E34222] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      required
                      value={loginData.password}
                      onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                      placeholder="Enter your password"
                      className={`${inputClass} pr-16`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#045A38]/60 hover:text-[#045A38]"
                    >
                      {showLoginPassword ? 'Hide' : 'Show'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] disabled:opacity-50 font-semibold text-sm transition-colors shadow-md mt-2"
                >
                  {loading ? 'Signing in...' : 'Sign In →'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={signupData.name}
                      onChange={(e) => setSignupData({ ...signupData, name: e.target.value })}
                      placeholder="Jane Doe"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Username
                    </label>
                    <input
                      type="text"
                      required
                      value={signupData.username}
                      onChange={(e) => setSignupData({ ...signupData, username: e.target.value })}
                      placeholder="janedoe"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={signupData.email}
                    onChange={(e) => setSignupData({ ...signupData, email: e.target.value })}
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div ref={genderRef} className="relative">
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Gender
                    </label>
                    <button
                      type="button"
                      onClick={() => setGenderOpen((prev) => !prev)}
                      className={`${inputClass} flex items-center justify-between text-left`}
                    >
                      <span className={signupData.gender ? 'text-[#045A38]' : 'text-[#045A38]/40'}>
                        {signupData.gender || 'Select'}
                      </span>
                      <svg
                        className={`w-3.5 h-3.5 text-[#045A38]/60 transition-transform ${genderOpen ? 'rotate-180' : ''}`}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {genderOpen && (
                      <div className="absolute left-0 right-0 mt-1.5 rounded-2xl bg-[#F9EBD7] border border-[#045A38]/20 shadow-xl z-40 p-1.5 space-y-0.5">
                        {['Male', 'Female', 'Non-binary', 'Prefer not to say'].map((option) => (
                          <button
                            key={option}
                            type="button"
                            onClick={() => {
                              setSignupData({ ...signupData, gender: option });
                              setGenderOpen(false);
                            }}
                            className={`w-full text-left px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors ${
                              signupData.gender === option
                                ? 'bg-[#045A38] text-[#F9EBD7] font-semibold'
                                : 'text-[#045A38] hover:bg-[#F2E2C9]'
                            }`}
                          >
                            {option}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      required
                      value={signupData.dob}
                      onChange={(e) => setSignupData({ ...signupData, dob: e.target.value })}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Region
                    </label>
                    <CountryDropdown
                      value={signupData.region}
                      onChange={(val) => setSignupData({ ...signupData, region: val })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Password
                    </label>
                    <div ref={genderRef} className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={signupData.password}
                        onChange={(e) => setSignupData({ ...signupData, password: e.target.value })}
                        placeholder="Min 8 chars"
                        className={`${inputClass} pr-14`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#045A38]/60"
                      >
                        {showPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-[0.14em] text-[#045A38]/70 mb-1.5">
                      Confirm Password
                    </label>
                    <div ref={genderRef} className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        value={signupData.confirmPassword}
                        onChange={(e) => setSignupData({ ...signupData, confirmPassword: e.target.value })}
                        placeholder="Re-enter password"
                        className={`${inputClass} pr-14`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#045A38]/60"
                      >
                        {showConfirmPassword ? 'Hide' : 'Show'}
                      </button>
                    </div>
                  </div>
                </div>

                {signupData.password && (
                  <div className="flex flex-wrap gap-2 text-[11px]">
                    {[
                      { ok: passwordStrength.hasMinLength, label: '8+ chars' },
                      { ok: passwordStrength.hasUpperCase, label: 'Uppercase' },
                      { ok: passwordStrength.hasLowerCase, label: 'Lowercase' },
                      { ok: passwordStrength.hasNumber, label: 'Number' },
                      { ok: passwordStrength.hasSpecialChar, label: 'Symbol' }
                    ].map((rule) => (
                      <span
                        key={rule.label}
                        className={`px-2.5 py-0.5 rounded-full font-semibold ${
                          rule.ok ? 'bg-[#045A38] text-[#F9EBD7]' : 'bg-[#045A38]/10 text-[#045A38]/60'
                        }`}
                      >
                        {rule.ok ? '✓ ' : ''}{rule.label}
                      </span>
                    ))}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-full bg-[#045A38] text-[#F9EBD7] hover:bg-[#E34222] disabled:opacity-50 font-semibold text-sm transition-colors shadow-md mt-2"
                >
                  {loading ? 'Creating account...' : 'Create Account →'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <VerificationModal
        isOpen={showEmailVerificationModal}
        onClose={handleEmailModalClose}
        email={verificationEmail}
        type={modalType}
        onResend={handleResendEmail}
      />

      <SuccessModal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        message={successMessage}
      />

      <AuthMethodModal
        isOpen={showAuthMethodModal}
        onClose={handleAuthMethodModalClose}
        onSelectMethod={handleAuthMethodSelect}
        email={pendingSignupEmail}
      />
    </div>
  );
}
