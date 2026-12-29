'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CheckCircle2, Eye, EyeOff, KeyRound, ShieldAlert } from 'lucide-react';
import { authApi } from '../../lib/api';

function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get('token') || '';
  const email = searchParams.get('email') || '';

  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const pwScore =
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z]/.test(password) ? 1 : 0) +
    (/[0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) ? 1 : 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== passwordConfirmation) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await authApi.resetPassword({
        email,
        token,
        password,
        password_confirmation: passwordConfirmation,
      });

      // Save BOTH sb_token and sbr_current_user so ResortApp restores the session immediately
      if (typeof window !== 'undefined') {
        if (res?.token) {
          localStorage.setItem('sb_token', res.token);
        }
        if (res?.user) {
          localStorage.setItem('sbr_current_user', JSON.stringify(res.user));
        }
      }

      setSuccess(res?.message || 'Password updated! Signing you in...');

      setTimeout(() => {
        window.location.replace('/');
      }, 400);
    } catch (err) {
      setError(err?.message || 'Failed to reset password. Please request a new link.');
      setLoading(false);
    }
  };

  if (!token || !email) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] p-4">
        <div className="max-w-md w-full bg-white border border-[#E5DFD5] rounded-3xl p-8 text-center space-y-4 shadow-xl">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-rose-500/15 text-rose-500 flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h1 className="font-luxury text-2xl font-semibold text-[#182026]">Invalid Reset Link</h1>
          <p className="text-sm text-slate-600">
            This password reset link is missing required parameters or is no longer valid.
          </p>
          <button
            type="button"
            onClick={() => router.push('/')}
            className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-sm font-bold cursor-pointer"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] p-4">
      <div className="max-w-md w-full bg-white border border-[#E5DFD5] rounded-3xl overflow-hidden shadow-xl">
        <div className="bg-[#091217] px-8 py-6 text-center">
          <div className="font-luxury text-2xl font-semibold text-white">Sea Breeze Resort</div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-[#C89B4B] mt-1">
            Account Security
          </div>
        </div>

        <div className="p-8 space-y-6">
          <div className="space-y-1 text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center mb-3">
              <KeyRound className="w-6 h-6" />
            </div>
            <h1 className="font-luxury text-3xl font-semibold text-[#182026]">Set New Password</h1>
            <p className="text-xs text-slate-500">
              Updating password for <strong className="text-[#182026]">{email}</strong>
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-600 text-xs font-medium">
              {error}
            </div>
          )}

          {success ? (
            <div className="p-4 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-700 text-sm flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{success}</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  New Password
                </label>
                <div className="relative">
                  <input
                    required
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 characters"
                    className="w-full h-11 px-4 pr-11 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5] text-sm text-[#182026]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-3 text-slate-400 cursor-pointer"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {password.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((s) => (
                        <div
                          key={s}
                          className={`h-1.5 rounded-full ${
                            pwScore >= s
                              ? pwScore >= 3
                                ? 'bg-emerald-500'
                                : 'bg-amber-400'
                              : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Strength:{' '}
                      {pwScore <= 1 ? 'Weak' : pwScore === 2 ? 'Fair' : pwScore === 3 ? 'Good' : 'Strong'}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Confirm Password
                </label>
                <input
                  required
                  type={showPw ? 'text' : 'password'}
                  value={passwordConfirmation}
                  onChange={(e) => setPasswordConfirmation(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full h-11 px-4 rounded-xl border border-[#DCD5C9] bg-[#FAF8F5] text-sm text-[#182026]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-11 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] disabled:opacity-60 text-[#091217] text-sm font-bold cursor-pointer transition-colors"
              >
                {loading ? 'Updating Password...' : 'Update Password & Sign In'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5] text-sm text-slate-500">
          Loading...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}