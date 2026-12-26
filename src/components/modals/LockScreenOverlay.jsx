"use client";

import React from "react";
import { Lock } from "lucide-react";

export function LockScreenOverlay({
  isLocked,
  currentUser,
  onSignOut,
  onUnlock,
}) {
  if (!isLocked) return null;

  return (
    <div className="fixed inset-0 z-[100] bg-[#080e11]/95 backdrop-blur-xl flex items-center justify-center p-4 text-white">
      <div className="max-w-sm w-full p-6 sm:p-7 rounded-3xl bg-[#111c21] border border-white/15 text-center space-y-5 shadow-2xl">
        <div className="w-14 h-14 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
          <Lock className="w-7 h-7" />
        </div>
        <div>
          <h2 className="font-luxury text-3xl font-semibold">Screen Locked</h2>
          <p className="text-xs text-slate-400 mt-1">
            Signed in as {currentUser?.name || "Staff"}. Unlock to resume your
            session.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onSignOut}
            className="flex-1 h-11 rounded-xl border border-white/15 text-xs font-bold cursor-pointer"
          >
            Sign Out
          </button>
          <button
            type="button"
            onClick={onUnlock}
            className="flex-1 h-11 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer"
          >
            Unlock →
          </button>
        </div>
      </div>
    </div>
  );
}