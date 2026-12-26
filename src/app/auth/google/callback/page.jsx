'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function GoogleCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const id = searchParams.get('id');
    const name = searchParams.get('name');
    const email = searchParams.get('email');
    const role = searchParams.get('role') || 'guest';

    if (token && email) {
      localStorage.setItem('sb_token', token);
      localStorage.setItem(
        'sbr_current_user',
        JSON.stringify({
          id: id ? Number(id) : undefined,
          name,
          email,
          role,
          provider: 'Google',
        })
      );

      // Full reload so the navbar & auth state pick up the new user
      window.location.replace('/');
    } else {
      router.replace('/?error=google_auth_failed');
    }
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-slate-500">Signing you in with Google...</p>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <p className="text-sm text-slate-500">Loading...</p>
        </div>
      }
    >
      <GoogleCallbackHandler />
    </Suspense>
  );
}