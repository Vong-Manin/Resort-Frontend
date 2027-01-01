"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * Reads the OAuth callback query parameters sent by Laravel
 * (GoogleAuthController::callback), saves the token and user profile
 * (including avatar) to localStorage, and redirects back to the homepage.
 */
function GoogleCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Extract auth data and user info from URL query parameters
    const token = searchParams.get("token");
    const id = searchParams.get("id");
    const name = searchParams.get("name");
    const email = searchParams.get("email");
    const role = searchParams.get("role") || "guest";
    const avatar = searchParams.get("avatar") || undefined; // Existing profile image URL from DB

    if (token && email) {
      // Save Sanctum Bearer token for authenticated API requests
      localStorage.setItem("sb_token", token);

      // Save current user object so the Navbar & auth state render immediately
      localStorage.setItem(
        "sbr_current_user",
        JSON.stringify({
          id: id ? Number(id) : undefined,
          name,
          email,
          role,
          avatar,
          provider: "Google",
        }),
      );

      // Full page reload so the Navbar & auth state pick up the new user and avatar
      window.location.replace("/");
    } else {
      // Redirect back with an error flag if required parameters are missing
      router.replace("/?error=google_auth_failed");
    }
  }, [router, searchParams]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <p className="text-sm text-slate-500">Signing you in with Google...</p>
    </div>
  );
}

/**
 * Wraps the callback handler in a Suspense boundary,
 * as required by Next.js when using useSearchParams() in the App Router.
 */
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
