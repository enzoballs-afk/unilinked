import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Nfc,
  User,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import {
  claimCardByCode,
  pairNfcCard,
  upsertOwnProfile,
} from '../lib/portfolioService';

export type AuthMode = 'login' | 'signup' | 'forgot-password' | 'reset-password';

interface AuthPageProps {
  mode: AuthMode;
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode }) => {
  const {
    user,
    isConfigured,
    signIn,
    signUp,
    sendPasswordReset,
    updatePassword,
  } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const cardUid = (searchParams.get('card') ?? '').trim().toUpperCase();
  const cardQuery = cardUid ? `?card=${encodeURIComponent(cardUid)}` : '';

  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const redirectTo =
    (location.state as { from?: string } | null)?.from || '/dashboard';

  useEffect(() => {
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [mode]);

  useEffect(() => {
    if (!user || (mode !== 'login' && mode !== 'signup')) return;

    let active = true;
    const finalize = async () => {
      if (cardUid) {
        try {
          await claimCardByCode(cardUid, user.id);
          await upsertOwnProfile(user.id, { is_published: true });
          if (active) {
            navigate(`/c/${encodeURIComponent(cardUid)}`, { replace: true });
          }
          return;
        } catch {
          try {
            await pairNfcCard(cardUid, 'signature', 'UniLinked Card');
            await upsertOwnProfile(user.id, { is_published: true });
          } catch (err) {
            if (active) {
              setErrorMsg(
                err instanceof Error
                  ? err.message
                  : 'Signed in, but could not pair that NFC card.'
              );
            }
            return;
          }
        }
      }
      if (active) {
        navigate(redirectTo, { replace: true });
      }
    };

    void finalize();
    return () => {
      active = false;
    };
  }, [user, mode, cardUid, navigate, redirectTo]);

  const validateUsername = (value: string) =>
    /^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(value);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!isConfigured) {
      setErrorMsg(
        'Supabase environment variables are not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY (or VITE_SUPABASE_ANON_KEY) in unilinked/.env.local and restart the Vite server.'
      );
      return;
    }

    try {
      setSubmitting(true);

      if (mode === 'login') {
        const loggedInUser = await signIn(email, password);
        if (cardUid && loggedInUser) {
          await pairNfcCard(cardUid, 'signature', 'Primary NFC Card');
          await upsertOwnProfile(loggedInUser.id, { is_published: true });
        }
        navigate(redirectTo, { replace: true });
        return;
      }

      if (mode === 'signup') {
        const cleanSlug = username.trim().toLowerCase();
        if (!fullName.trim()) {
          setErrorMsg('Please enter your full name.');
          return;
        }
        if (!validateUsername(cleanSlug)) {
          setErrorMsg(
            'Handle must be 3–40 characters using lowercase letters, numbers, or hyphens.'
          );
          return;
        }
        if (password.length < 8) {
          setErrorMsg('Password must be at least 8 characters long.');
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match.');
          return;
        }

        const { needsEmailConfirmation } = await signUp({
          email,
          password,
          fullName,
          username: cleanSlug,
          ...(cardUid ? { cardUid } : {}),
        });

        if (needsEmailConfirmation) {
          setSuccessMsg(
            cardUid
              ? `Account created and card ${cardUid} linked. Check your inbox for the verification link to activate your dashboard.`
              : 'Account created. Check your inbox for the verification link to activate your dashboard.'
          );
        } else {
          navigate('/dashboard', { replace: true });
        }
        return;
      }

      if (mode === 'forgot-password') {
        await sendPasswordReset(email);
        setSuccessMsg(
          'Password reset link sent. Check your email inbox to choose a new password.'
        );
        return;
      }

      if (mode === 'reset-password') {
        if (password.length < 8) {
          setErrorMsg('New password must be at least 8 characters long.');
          return;
        }
        if (password !== confirmPassword) {
          setErrorMsg('Passwords do not match.');
          return;
        }
        await updatePassword(password);
        setSuccessMsg('Password updated. Redirecting to your dashboard...');
        window.setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 1200);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Authentication request failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-[#060911] px-4 py-8 text-slate-100 sm:px-6">
      <div
        aria-hidden="true"
        className="bg-noise-subtle pointer-events-none fixed inset-0"
      />

      {/* Top Return Bar */}
      <div className="relative mx-auto flex w-full max-w-5xl items-center justify-between">
        <Link to="/" className="inline-flex items-center">
          <BrandLogo />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.07] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>

      {/* Centered Auth Card */}
      <div className="relative mx-auto my-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#0B101D] p-6 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)] sm:p-8">
        <h1 className="font-display text-2xl font-semibold tracking-tight text-white">
          {mode === 'login' && 'Sign in to UniLinked'}
          {mode === 'signup' && 'Create your UniLinked account'}
          {mode === 'forgot-password' && 'Reset your password'}
          {mode === 'reset-password' && 'Set a new password'}
        </h1>
        {cardUid && (mode === 'login' || mode === 'signup') && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-sky-400/25 bg-sky-400/[0.08] px-3 py-1.5 text-xs font-medium text-sky-200">
            <Nfc className="h-3.5 w-3.5" />
            <span>
              Activating Card: <strong className="font-mono">{cardUid}</strong>
            </span>
          </div>
        )}
        <p className="mt-1.5 text-sm text-slate-400">
          {mode === 'login' &&
            'Access your digital portfolio editor, NFC cards, and settings.'}
          {mode === 'signup' &&
            'Claim your personal link and connect your NFC business card.'}
          {mode === 'forgot-password' &&
            'Enter the email linked to your account to receive a reset link.'}
          {mode === 'reset-password' &&
            'Choose a strong password for your UniLinked account.'}
        </p>

        {!isConfigured && (
          <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3.5 py-3 text-xs text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Supabase is not configured yet. Add{' '}
              <code className="font-mono text-amber-100">VITE_SUPABASE_URL</code>{' '}
              and{' '}
              <code className="font-mono text-amber-100">
                VITE_SUPABASE_PUBLISHABLE_KEY
              </code>{' '}
              (or{' '}
              <code className="font-mono text-amber-100">
                VITE_SUPABASE_ANON_KEY
              </code>
              ) in{' '}
              <code className="font-mono text-amber-100">unilinked/.env.local</code>,
              then restart the Vite server.
            </span>
          </div>
        )}

        {errorMsg && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-3 text-xs text-rose-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-xs text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Portfolio Handle
                </label>
                <div className="flex items-center overflow-hidden rounded-lg border border-white/12 bg-[#070B14] focus-within:border-white/30">
                  <span className="border-r border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-slate-400">
                    unilinked.ph/u/
                  </span>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) =>
                      setUsername(
                        e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                      )
                    }
                    placeholder="elena-vance"
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
              </div>
            </>
          )}

          {mode !== 'reset-password' && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@domain.com"
                  className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                />
              </div>
            </div>
          )}

          {(mode === 'login' ||
            mode === 'signup' ||
            mode === 'reset-password') && (
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300">
                  {mode === 'reset-password' ? 'New Password' : 'Password'}
                </label>
                {mode === 'login' && (
                  <Link
                    to="/forgot-password"
                    className="text-xs text-slate-400 transition hover:text-white"
                  >
                    Forgot password?
                  </Link>
                )}
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'login' ? 1 : 8}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-slate-500 transition hover:text-slate-300"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          )}

          {(mode === 'signup' || mode === 'reset-password') && (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                />
              </div>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="mt-2 w-full"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                {mode === 'login' && 'Sign In'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot-password' && 'Send Reset Link'}
                {mode === 'reset-password' && 'Update Password'}
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        {/* Cross Links */}
        <div className="mt-6 border-t border-white/[0.08] pt-5 text-center text-xs text-slate-400">
          {mode === 'login' && (
            <p>
              Don&apos;t have a UniLinked account?{' '}
              <Link
                to={`/signup${cardQuery}`}
                className="font-medium text-white transition hover:underline"
              >
                Create one
              </Link>
            </p>
          )}
          {mode === 'signup' && (
            <p>
              Already have an account?{' '}
              <Link
                to={`/login${cardQuery}`}
                className="font-medium text-white transition hover:underline"
              >
                Sign in
              </Link>
            </p>
          )}
          {(mode === 'forgot-password' || mode === 'reset-password') && (
            <p>
              Remembered your password?{' '}
              <Link
                to="/login"
                className="font-medium text-white transition hover:underline"
              >
                Back to sign in
              </Link>
            </p>
          )}
        </div>
      </div>

      <p className="relative text-center text-xs text-slate-500">
        © {new Date().getFullYear()} UniLinked · Secured with Supabase Auth
      </p>
    </div>
  );
};
