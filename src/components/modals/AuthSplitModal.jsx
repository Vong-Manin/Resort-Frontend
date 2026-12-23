'use client';

/**
 * Clean sign-in and registration modal for guests and staff.
 * Connected to Laravel Sanctum API (authApi) with 2-step verification (OTP)
 * and a local Demo fallback when the backend is unavailable.
 */
import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, KeyRound, X } from 'lucide-react';
import { TERRACE_IMG_2 } from '../../data/media';
import { authApi } from '../../lib/api';

const DEMO_ACCOUNTS = {
  'owner@gmail.com': {
    name: 'Sovannarith Chan',
    email: 'owner@gmail.com',
    role: 'owner',
  },
  'admin@gmail.com': {
    name: 'Rathana Keo',
    email: 'admin@gmail.com',
    role: 'admin',
  },
  'guest@gmail.com': {
    name: 'Sophea Sok',
    email: 'guest@gmail.com',
    role: 'guest',
  },
};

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

  // Reset form fields whenever the modal opens or toggles mode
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

  const handleSocialAuth = (provider) => {
    const demoProfiles = {
      Google: { name: 'Sophea Sok', email: 'sophea.sok@gmail.com', role: 'guest', provider: 'Google' },
      Facebook: { name: 'Dara Chan', email: 'dara.chan@facebook.com', role: 'guest', provider: 'Facebook' },
      LinkedIn: { name: 'Vannak Pich', email: 'vannak.pich@linkedin.com', role: 'guest', provider: 'LinkedIn' },
    };
    onLoginSuccess(demoProfiles[provider]);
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
        if (typeof window !== 'undefined' && res.token) {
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

      if (typeof window !== 'undefined' && res.token) {
        localStorage.setItem('sb_token', res.token);
      }
      onLoginSuccess(res.user);
    } catch (err) {
      // Fallback to Demo account if API fails (e.g. backend offline during QA)
      if (mode === 'login' && DEMO_ACCOUNTS[em] && pw.length > 0) {
        onLoginSuccess(DEMO_ACCOUNTS[em]);
        return;
      }
      if (mode === 'register' && em && pw.length > 0) {
        onLoginSuccess({
          name: name.trim() || 'Guest',
          email: em,
          role: 'guest',
        });
        return;
      }
      setError(err?.message || 'Invalid email or password.');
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
      if (typeof window !== 'undefined' && res.token) {
        localStorage.setItem('sb_token', res.token);
      }
      onLoginSuccess(res.user);
    } catch (err) {
      setError(err?.message || 'Invalid verification code.');
    } finally {
      setLoading(false);
    }
  };

  const socialBtnClass = `h-10 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
    isDark
      ? 'bg-[#0b1215] border-white/15 text-slate-200 hover:border-[#C89B4B] hover:bg-white/5'
      : 'bg-[#FAF8F5] border-[#DCD5C9] text-[#182026] hover:border-[#C89B4B] hover:bg-white'
  }`;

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

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-slate-500/20" />
                  <span className="text-[10px] font-bold uppercase tracking-[0.18em] opacity-60">
                    Or continue with
                  </span>
                  <div className="flex-1 h-px bg-slate-500/20" />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSocialAuth('Google')}
                    className={socialBtnClass}
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
                      <path
                        fill="#EA4335"
                        d="M12 10.2v3.9h5.4c-.2 1.3-1.5 3.8-5.4 3.8-3.3 0-6-2.7-6-6s2.7-6 6-6c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.7 3.3 14.6 2.4 12 2.4 6.7 2.4 2.4 6.7 2.4 12S6.7 21.6 12 21.6c6.9 0 9.6-4.8 9.6-7.3 0-.5-.1-.9-.1-1.3H12z"
                      />
                    </svg>
                    <span>Google</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialAuth('Facebook')}
                    className={socialBtnClass}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0 text-[#1877F2]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.4h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12z" />
                    </svg>
                    <span>Facebook</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSocialAuth('LinkedIn')}
                    className={socialBtnClass}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="w-4 h-4 shrink-0 text-[#0A66C2]"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                    </svg>
                    <span>LinkedIn</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}