import React, { useState, useRef, useMemo, useEffect } from 'react';
import { useNavigate, Link, Navigate } from 'react-router-dom';
import { Shield, Lock, Mail, ArrowLeft, AlertCircle, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { loginAdmin } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { usePortfolio } from '../context/PortfolioContext';
import { SEO } from '../components/SEO';
import { resolveMediaUrl } from '../utils/imageUtils';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const prefetchedAdminRef = useRef(false);
  const { login, isAuthenticated, loading } = useAuth();
  const { settings } = usePortfolio();
  const navigate = useNavigate();

  const fullName = settings?.fullName || 'Elieza Mwakyoma';
  const profileImgUrl = useMemo(
    () => (imgError ? '' : resolveMediaUrl(settings?.profileImage)),
    [settings?.profileImage, imgError]
  );
  const brandInitial = fullName.trim().charAt(0).toUpperCase() || 'E';

  useEffect(() => {
    setImgError(false);
  }, [settings?.profileImage, settings?.updatedAt]);

  // Preload the lazy AdminDashboard chunk as soon as the user interacts with the form
  const prefetchAdminBundle = () => {
    if (!prefetchedAdminRef.current) {
      prefetchedAdminRef.current = true;
      void import('./admin/AdminDashboard');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBFB] flex items-center justify-center text-xs font-semibold text-[#761A30]">
        Verifying session...
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const handlePasswordKeyState = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (typeof e.getModifierState === 'function') {
      setCapsLockOn(e.getModifierState('CapsLock'));
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    const cleanEmail = email.trim();
    const cleanPassword = password.trim();

    if (!cleanEmail || !cleanPassword) {
      setError('Please enter both your admin email or username and password.');
      return;
    }

    setError('');
    setSubmitting(true);
    prefetchAdminBundle();

    try {
      const res = await loginAdmin({ email: cleanEmail, password: cleanPassword });
      if (res.data.success && res.data.token && res.data.admin) {
        login(res.data.token, res.data.admin);
        navigate('/admin', { replace: true });
      } else {
        setError(res.data.message || 'Sign in failed. Please check your credentials.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid admin credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFBFB] text-[#18181B] flex flex-col justify-between relative overflow-hidden">
      <SEO
        title={`Admin Authentication | ${fullName}`}
        description="Administrative authentication portal."
        noIndex={true}
        canonicalPath="/login"
      />

      {/* Subtle ambient background glow matching public site */}
      <div
        aria-hidden="true"
        className="absolute top-0 right-1/4 w-96 h-96 bg-[#FAF3F5] rounded-full blur-3xl -z-10 opacity-70 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-10 left-1/4 w-96 h-96 bg-[#FFF8F9] rounded-full blur-3xl -z-10 opacity-80 pointer-events-none"
      />

      {/* Minimal Top Header */}
      <header className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-2.5 text-xs sm:text-sm font-bold text-[#52525B] hover:text-[#761A30] transition-colors group rounded-full py-1 pr-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
        >
          <span className="w-9 h-9 rounded-full bg-white border border-[#E4E4E7] flex items-center justify-center group-hover:border-[#761A30] group-hover:bg-[#FAF3F5] transition-colors shadow-xs">
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap">Return to Portfolio</span>
        </Link>

        <span className="text-xs font-semibold text-[#71717A] whitespace-nowrap">
          Admin Gateway
        </span>
      </header>

      {/* Center Login Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="animate-hero-reveal w-full max-w-md bg-white rounded-3xl border border-[#F1EBEB] shadow-xl p-6 sm:p-8 space-y-6">

          {/* Brand Identity */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center justify-center">
              <div className="relative">
                {profileImgUrl ? (
                  <img
                    src={profileImgUrl}
                    alt={fullName}
                    width={64}
                    height={64}
                    loading="eager"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-16 h-16 rounded-2xl object-cover border border-[#F1EBEB] shadow-md"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#761A30] to-[#4D0E1D] flex items-center justify-center text-white font-serif font-black text-2xl shadow-md">
                    {brandInitial}
                  </div>
                )}
                <span
                  aria-hidden="true"
                  className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#761A30] text-white rounded-full flex items-center justify-center border-2 border-white shadow-xs"
                >
                  <Shield className="w-2.5 h-2.5" />
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#761A30] tracking-wide">
                Admin Authentication
              </p>
              <h1 className="text-2xl font-black text-[#18181B] tracking-tight">
                {fullName}
              </h1>
              <p className="text-xs text-[#71717A]">
                Sign in to manage projects, media, skills, and inquiries.
              </p>
            </div>
          </div>

          {/* Error Banner */}
          {error && (
            <div
              role="alert"
              className="animate-toast-in p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start space-x-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
              <div className="flex-1 font-medium leading-relaxed">{error}</div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} noValidate className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="block text-xs font-bold text-[#18181B]">
                Admin Email or Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="login-email"
                  name="username"
                  type="text"
                  required
                  autoFocus
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onFocus={prefetchAdminBundle}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="admin@example.com"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] text-[#18181B] placeholder-[#A1A1AA] text-sm focus:outline-none focus:border-[#761A30] focus:ring-2 focus:ring-[#761A30]/15 transition-colors font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="login-password" className="block text-xs font-bold text-[#18181B]">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#A1A1AA] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onFocus={prefetchAdminBundle}
                  onKeyDown={handlePasswordKeyState}
                  onKeyUp={handlePasswordKeyState}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] pl-10 pr-12 py-2.5 rounded-2xl bg-[#FAFAFA] border border-[#E4E4E7] text-[#18181B] placeholder-[#A1A1AA] text-sm focus:outline-none focus:border-[#761A30] focus:ring-2 focus:ring-[#761A30]/15 transition-colors font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  aria-pressed={showPassword}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#71717A] hover:text-[#761A30] hover:bg-[#FAF3F5] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#761A30]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
                </button>
              </div>
              {capsLockOn && (
                <p className="text-[11px] font-medium text-amber-700" role="status">
                  Caps Lock is on.
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              id="admin-login-submit-btn"
              onMouseEnter={prefetchAdminBundle}
              className="w-full min-h-[46px] py-3 px-6 rounded-full font-bold text-white bg-[#761A30] hover:bg-[#5E1426] shadow-md hover:shadow-lg transition-all text-sm uppercase tracking-wider active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center space-x-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#761A30]"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" aria-hidden="true" />
                  <span>Signing In...</span>
                </>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="w-full py-5 px-4 text-center text-xs text-[#71717A] border-t border-[#F1EBEB]">
        <p>© {new Date().getFullYear()} {fullName} · St. Joseph University in Tanzania</p>
      </footer>
    </div>
  );
};
