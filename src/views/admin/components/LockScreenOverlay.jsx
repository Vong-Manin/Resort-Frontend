"use client";

/**
 * @file components/LockScreenOverlay.jsx
 * @description Full-screen shift lock overlay allowing Front Desk staff to step away
 * without losing their current workspace state.
 */

import React from "react";
import { Lock, Moon, Sun } from "lucide-react";
import {
  KhmerDivider,
  KhmerPkaChanBackdrop,
  Tooltip,
} from "../../../components/common/UIPrimitives";

export default function LockScreenOverlay({
  isDark,
  onToggleTheme,
  staffInitials,
  staffName,
  staffRole,
  unlockPassword,
  setUnlockPassword,
  onUnlock,
  onSwitchToSignOut,
  t,
}) {
  return (
    <div
      className={`fixed inset-0 z-50 backdrop-blur-md flex items-center justify-center p-4 overflow-hidden ${t.lockBackdrop}`}
    >
      <KhmerPkaChanBackdrop tone={isDark ? "gold" : "sandstone"} />
      <div className="absolute top-6 right-6 z-10">
        <Tooltip
          label={isDark ? "Switch to light mode" : "Switch to dark mode"}
          position="bottom"
          align="right"
        >
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${t.iconBtn}`}
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </Tooltip>
      </div>

      <div
        className={`relative z-10 w-full max-w-sm border rounded-3xl p-8 text-center ${t.modalCard}`}
      >
        <img
          src="/logo.svg"
          alt="Sea Breeze Logo"
          className={`w-14 h-14 rounded-full object-contain bg-[#F7F5F0] ring-1 mx-auto mb-3 ${t.logoRing}`}
        />
        <div className="flex justify-center mb-2">
          <Lock className={`w-5 h-5 ${t.eyebrow}`} />
        </div>
        <h2 className={`font-luxury font-semibold text-3xl ${t.heading}`}>Screen locked</h2>
        <p className={`text-xs mt-2 leading-relaxed ${t.muted}`}>
          Locked after 15 minutes of no activity. Your work is saved.
        </p>
        <div className="my-5">
          <KhmerDivider />
        </div>
        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#D4AF72] to-[#B88940] text-[#091217] font-bold text-xl flex items-center justify-center mx-auto shadow-md">
          {staffInitials}
        </div>
        <p className={`text-sm font-semibold mt-3 ${t.heading}`}>{staffName}</p>
        <p className={`text-xs ${t.muted}`}>{staffRole}</p>

        <form onSubmit={onUnlock} className="mt-6 text-left space-y-4">
          <div>
            <label className={`block text-xs font-medium mb-1.5 ${t.muted}`}>Password</label>
            <input
              type="password"
              required
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              className={`w-full h-11 border rounded-xl px-4 text-sm outline-none ${t.input}`}
            />
          </div>
          <button type="submit" className={`w-full text-sm h-11 rounded-xl cursor-pointer ${t.primaryBtn}`}>
            Unlock
          </button>
        </form>

        <button
          type="button"
          onClick={onSwitchToSignOut}
          className={`mt-5 text-xs font-semibold hover:underline cursor-pointer ${t.accentText}`}
        >
          Not you? Sign out
        </button>
      </div>
    </div>
  );
}
