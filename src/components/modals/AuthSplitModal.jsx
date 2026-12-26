'use client';

/**
 * Clean sign-in and registration modal for guests and staff.
 * Connected strictly to Laravel Sanctum API (authApi) with 2-step verification (OTP) and Google OAuth.
 */
import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { TERRACE_IMG_2 } from '../../data/media';
import { authApi } from '../../lib/api';

export function AuthSplitModal({ isOpen, onClose, onLoginSuccess, notice, isDark }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // 2FA state
  const [twoFaUser, setTwoFaUser] = useState(null);
  const [twoFaCode, setTwoFaCode] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setPassword('');
      setError('');
      setLoading(false);
      setTwoFaUser(null);
      setTwoFaCode('');
      setChallengeToken('');
      setDevOtpHint('');
    }
  }, [isOpen, mode]);

  if (!isOpen) return null;

  const pwScore =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const handleGoogleLogin = () => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
    window.location.href = `${apiUrl}/auth/google/redirect`;
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const em = email.trim().toLowerCase();
    const pw = password.trim();

    try {
      if (mode === 'register') {
        const res = await authApi.register({
          name: name.trim() || 'Guest',
          email: em,
          password: pw,
        });
        if (!res?.token || !res?.user) {
          throw new Error('Registration did not return a valid session token.');
        }
        if (typeof window !== 'undefined') {
          localStorage.setItem('sb_token', res.token);
        }
        onLoginSuccess(res.user);
        return;
      }

      const res = await authApi.login({ email: em, password: pw });

      if (res.requires_2fa) {
        setChallengeToken(res.challenge_token);
        setTwoFaUser({ email: res.email });
        setDevOtpHint(res.dev_otp || '');
        return;
      }

      if (!res?.token || !res?.user) {
        throw new Error('Login did not return a valid session token.');
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('sb_token', res.token);
      }
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err?.message || 'Unable to authenticate with server.');
    } finally {
      setLoading(false);
    }
  };

  const submit2fa = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await authApi.verify2fa({
        challenge_token: challengeToken,
        code: twoFaCode.trim(),
      });
      if (!res?.token || !res?.user) {
        throw new Error('2FA did not return a valid session token.');
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('sb_token', res.token);
      }
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err?.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`max-w-3xl w-full rounded-3xl overflow-hidden border grid grid-cols-1 md:grid-cols-12 shadow-2xl ${
          isDark
            ? 'bg-[#111c21] border-white/10 text-white'
            : 'bg-white border-[#E5DFD5] text-[#182026]'
        }`}
      >
        {/* Left visual panel */}
        <div className="hidden md:block md:col-span-5 relative">
          <img
            src={TERRACE_IMG_2}
            alt="Sea Breeze Resort"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#091217]/90 via-transparent to-transparent flex items-end p-6 text-white">
            <div>
              <div className="font-luxury text-2xl font-semibold">Sea Breeze Resort</div>
              <p className="text-xs text-slate-300 mt-1">
                Sign in for seamless stays, express QR vouchers, and personalized concierge care.
              </p>
            </div>
          </div>
        </div>

        {/* Right form panel */}
        <div className="md:col-span-7 p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-luxury text-3xl font-semibold">
              {twoFaUser
                ? '2-Step Verification'
                : mode === 'login'
                ? 'Welcome Back'
                : 'Create Guest Account'}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {twoFaUser ? (
            <form onSubmit={submit2fa} className="space-y-4">
              <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-500 dark:text-emerald-400 text-xs flex items-center gap-2">
                <KeyRound className="w-4 h-4 shrink-0" />
                <span>
                  Enter the 6-digit verification code sent to <strong>{twoFaUser.email}</strong>.
                </span>
              </div>

              {devOtpHint && (
                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-600 dark:text-amber-300 text-xs text-center">
                  Dev OTP: <strong className="font-mono-code tracking-widest">{devOtpHint}</strong>
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-500 text-xs">
                  {error}
                </div>
              )}

              <input
                required
                value={twoFaCode}
                onChange={(e) => setTwoFaCode(e.target.value)}
                placeholder="6-digit code"
                maxLength={6}
                className={`w-full h-11 px-4 rounded-xl border text-center font-mono-code tracking-[0.3em] text-base ${
                  isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'
                }`}
              />

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] disabled:opacity-60 text-[#091217] text-sm font-bold cursor-pointer"
              >
                {loading ? 'Verifying...' : 'Verify & Continue →'}
              </button>
            </form>
          ) : (
            <>
              <div
                className={`grid grid-cols-2 p-1 rounded-xl ${
                  isDark ? 'bg-[#0b1215]' : 'bg-[#F4F1EB]'
                }`}
              >
                {[
                  { id: 'login', label: 'Sign In' },
                  { id: 'register', label: 'Sign Up' },
                ].map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMode(m.id)}
                    className={`h-9 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                      mode === m.id ? 'bg-[#C89B4B] text-[#091217]' : 'opacity-70'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {notice && (
                <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-600 dark:text-amber-400 text-xs font-medium">
                  {notice}
                </div>
              )}

              {error && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-500 text-xs font-medium">
                  {error}
                </div>
              )}

              <form onSubmit={submit} autoComplete="off" className="space-y-3.5">
                {mode === 'register' && (
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className={`w-full h-11 px-4 rounded-xl border text-sm ${
                      isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'
                    }`}
                  />
                )}

                <input
                  required
                  type="email"
                  autoComplete="off"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address"
                  className={`w-full h-11 px-4 rounded-xl border text-sm ${
                    isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'
                  }`}
                />

                <div className="relative">
                  <input
                    required
                    type={showPw ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                    className={`w-full h-11 px-4 pr-11 rounded-xl border text-sm ${
                      isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-3 text-slate-400 cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {mode === 'register' && password.length > 0 && (
                  <div className="space-y-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((s) => (
                        <div
                          key={s}
                          className={`h-1.5 rounded-full ${
                            pwScore >= s
                              ? pwScore >= 3
                                ? 'bg-emerald-500'
                                : 'bg-amber-400'
                              : 'bg-slate-500/20'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] opacity-70">
                      Password strength:{' '}
                      {pwScore <= 1 ? 'Weak' : pwScore === 2 ? 'Fair' : pwScore === 3 ? 'Good' : 'Strong'}
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] disabled:opacity-60 text-[#091217] text-sm font-bold cursor-pointer"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In'
                    : 'Create Account'}
                </button>
              </form>

              <div className="flex items-center gap-3">
                <div className={`h-px flex-1 ${isDark ? 'bg-white/10' : 'bg-[#E5DFD5]'}`} />
                <span className="text-[11px] uppercase tracking-wider opacity-50">or</span>
                <div className={`h-px flex-1 ${isDark ? 'bg-white/10' : 'bg-[#E5DFD5]'}`} />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className={`w-full h-11 rounded-xl border text-sm font-medium flex items-center justify-center gap-2.5 cursor-pointer transition-colors ${
                  isDark
                    ? 'bg-[#0b1215] border-white/15 hover:bg-white/5 text-white'
                    : 'bg-[#FAF8F5] border-[#DCD5C9] hover:bg-[#F4F1EB] text-[#182026]'
                }`}
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}