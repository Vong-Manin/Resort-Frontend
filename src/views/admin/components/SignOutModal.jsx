"use client";

/**
 * @file components/SignOutModal.jsx
 * @description Confirmation dialog before ending a Front Desk shift,
 * offering a quick "Lock screen" alternative.
 */

import React from "react";
import { LogOut } from "lucide-react";

export default function SignOutModal({ onCancel, onLockScreen, onConfirmSignOut, t }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className={`w-full max-w-md border rounded-3xl p-7 ${t.modalCard}`}>
        <LogOut className={`w-6 h-6 mb-3 ${t.logoutText}`} />
        <h3 className={`font-luxury font-semibold text-3xl ${t.heading}`}>
          Sign out of Front Desk?
        </h3>
        <p className={`text-sm mt-2 leading-relaxed ${t.muted}`}>
          You&apos;ll need your password and verification code to sign back in. Lock the
          screen instead if you&apos;re only stepping away.
        </p>
        <div className="flex flex-wrap items-center gap-3 mt-6">
          <button
            type="button"
            onClick={onCancel}
            className={`px-5 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${t.outlineBtn}`}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onLockScreen}
            className={`px-5 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${t.accentOutlineBtn}`}
          >
            Lock screen
          </button>
          <button
            type="button"
            onClick={onConfirmSignOut}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold bg-rose-400 hover:bg-rose-300 text-[#091217] cursor-pointer"
          >
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
