'use client';

/**
 * Notification bell button and dropdown panel.
 * Closes automatically when clicking outside or pressing Escape.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Bell, Sparkles, X } from 'lucide-react';
import { Tooltip } from './UIPrimitives';

export function NotificationBellMenu({ notifications, onMarkRead, onClickItem, isDark, large = false }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);
  const unread = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <Tooltip label="Notifications" position="bottom">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Notifications"
          aria-expanded={open}
          className={`relative ${large ? 'w-10 h-10 rounded-full' : 'w-9 h-9 rounded-xl'} border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
            isDark ? 'bg-[#111c21]/90 border-white/15 text-slate-200 hover:border-[#C89B4B]' : 'bg-white/90 border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]'
          }`}
        >
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
              {unread}
            </span>
          )}
        </button>
      </Tooltip>
      {open && (
        <div
          className={`fixed sm:absolute right-4 sm:right-0 top-[5.25rem] sm:top-full sm:mt-2.5 w-[calc(100vw-2rem)] sm:w-96 max-w-[calc(100vw-2rem)] rounded-2xl backdrop-blur-xl border shadow-[0_20px_50px_rgba(15,23,42,0.14)] z-50 overflow-hidden ${
            isDark
              ? 'bg-[#0f191e]/95 border-white/10 text-slate-100'
              : 'bg-white/95 border-stone-200/80 text-[#182026]'
          }`}
        >
          <div className={`px-4 py-3.5 border-b flex items-center justify-between gap-2 ${isDark ? 'border-white/10' : 'border-stone-200/70'}`}>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-[0.14em]">Notifications</span>
              {unread > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-code font-bold bg-[#c9a96e]/20 text-[#c9a96e]">
                  {unread} new
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              {unread > 0 && (
                <button
                  type="button"
                  onClick={onMarkRead}
                  className="text-xs font-semibold text-[#c9a96e] hover:underline cursor-pointer"
                >
                  Mark all read
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                  isDark ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-stone-100 text-slate-500 hover:text-[#102A34]'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className={`max-h-80 overflow-y-auto divide-y ${isDark ? 'divide-white/[0.06]' : 'divide-stone-200/60'}`}>
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs opacity-60">No notifications yet.</div>
            ) : (
              notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onClickItem(n);
                  }}
                  className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                    !n.read
                      ? isDark
                        ? 'bg-[#c9a96e]/[0.06] hover:bg-[#c9a96e]/15'
                        : 'bg-[#faf8f4] hover:bg-[#f3eee4]'
                      : isDark
                      ? 'hover:bg-white/[0.04]'
                      : 'hover:bg-stone-50'
                  }`}
                >
                  <div className="w-9 h-9 rounded-full bg-[#c9a96e]/15 border border-[#c9a96e]/30 text-[#c9a96e] flex items-center justify-center shrink-0 mt-0.5">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold truncate flex items-center gap-1.5">
                        {!n.read && <span className="w-2 h-2 rounded-full bg-[#c9a96e] shrink-0" />}
                        <span className="truncate">{n.title}</span>
                      </span>
                      <span className="text-[11px] font-mono-code opacity-60 shrink-0">{n.time}</span>
                    </div>
                    <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>{n.body}</p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

