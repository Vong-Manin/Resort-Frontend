"use client";

/**
 * @file components/AdminSidebar.jsx
 * @description Persistent left navigation sidebar for the Front Desk Portal.
 *
 * Purpose:
 * - Renders resort branding, all navigation routes, and live count badges
 *   (overdue bookings in red, unread notifications in gold).
 * - Hosts the staff shift profile menu (Profile, Lock Screen, Sign Out).
 */

import React from "react";
import { Lock, LogOut, MoreVertical, User } from "lucide-react";
import { Tooltip } from "../../../components/common/UIPrimitives";

export default function AdminSidebar({
  navItems,
  navIcons,
  activeNav,
  onSelectNav,
  overdueCount,
  unreadNotificationCount,
  staffName,
  staffRole,
  staffInitials,
  showProfileMenu,
  setShowProfileMenu,
  onOpenLockScreen,
  onOpenSignOut,
  onCloseNotesPopover,
  t,
}) {
  return (
    <aside
      className={`w-64 2xl:w-72 shrink-0 border-r flex flex-col justify-between sticky top-0 h-screen transition-colors duration-200 print:hidden ${t.sidebar}`}
    >
      {/* Top: Resort Brand & Navigation */}
      <div>
        <div className="px-5 pt-7 pb-8 flex items-center gap-3">
          <img
            src="/logo.svg"
            alt="Sea Breeze Resort"
            className="h-9 w-9 object-contain shrink-0"
          />
          <div className="min-w-0">
            <h1
              className={`font-luxury font-semibold text-xl leading-tight tracking-wide truncate ${t.heading}`}
            >
              Sea Breeze
            </h1>
            <p
              className={`text-[10px] font-bold tracking-[0.22em] uppercase mt-0.5 whitespace-nowrap ${t.eyebrow}`}
            >
              Front Desk Portal
            </p>
          </div>
        </div>

        <nav className="px-3.5 space-y-1.5" aria-label="Front Desk Navigation">
          {navItems.map((item) => {
            const NavIcon = navIcons[item];
            const isActive = activeNav === item;
            return (
              <button
                type="button"
                key={item}
                onClick={() => onSelectNav(item)}
                className={`w-full flex items-center gap-3 text-left px-3.5 py-2.5 rounded-xl text-[14px] 2xl:text-[15px] transition-colors cursor-pointer ${
                  isActive ? t.navActive : t.navIdle
                }`}
              >
                {NavIcon && (
                  <NavIcon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? t.accentText : t.muted
                    }`}
                  />
                )}
                <span className="truncate flex-1">{item}</span>

                {/* Overdue bookings alert badge */}
                {item === "Booking Management" && overdueCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-500 text-white shrink-0">
                    {overdueCount}
                  </span>
                )}

                {/* Unread notifications badge */}
                {item === "Notifications" && unreadNotificationCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#C89B4B] text-[#091217] shrink-0">
                    {unreadNotificationCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom: Active Staff Account & Shift Menu */}
      <div className={`p-4 border-t relative ${t.border}`}>
        {showProfileMenu && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowProfileMenu(false)} />
            <div
              className={`absolute bottom-20 left-4 w-64 border rounded-2xl p-3 z-40 ${t.popover}`}
            >
              <div className={`flex items-center gap-3 pb-3 mb-2 border-b px-1 ${t.border}`}>
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#D4AF72] to-[#B88940] text-[#091217] font-bold text-xs flex items-center justify-center shrink-0">
                  {staffInitials}
                </div>
                <div className="min-w-0">
                  <p className={`text-sm font-semibold truncate ${t.heading}`}>{staffName}</p>
                  <p className={`text-[11px] truncate ${t.muted}`}>
                    {staffRole} · on shift since 08:00
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowProfileMenu(false)}
                className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors cursor-pointer ${t.popoverItemHover}`}
              >
                <User className={`w-4 h-4 mt-0.5 shrink-0 ${t.muted}`} />
                <div>
                  <p className={`text-sm font-medium ${t.heading}`}>My profile</p>
                  <p className={`text-[11px] ${t.muted}`}>Name, password and 2-step code</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  onCloseNotesPopover?.();
                  onOpenLockScreen();
                }}
                className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors cursor-pointer ${t.popoverItemHover}`}
              >
                <Lock className={`w-4 h-4 mt-0.5 shrink-0 ${t.eyebrow}`} />
                <div>
                  <p className={`text-sm font-medium ${t.heading}`}>Lock screen</p>
                  <p className={`text-[11px] ${t.muted}`}>Pause here and keep your work</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  onCloseNotesPopover?.();
                  onOpenSignOut();
                }}
                className={`w-full flex items-start gap-2.5 text-left px-3 py-2 rounded-xl transition-colors mt-1 cursor-pointer ${t.logoutHover}`}
              >
                <LogOut className={`w-4 h-4 mt-0.5 shrink-0 ${t.logoutText}`} />
                <div>
                  <p className={`text-sm font-semibold ${t.logoutText}`}>Sign out</p>
                  <p className={`text-[11px] ${t.muted}`}>End your shift</p>
                </div>
              </button>
            </div>
          </>
        )}

        <Tooltip label="Account & shift options" position="top" align="left">
          <button
            type="button"
            onClick={() => {
              onCloseNotesPopover?.();
              setShowProfileMenu((v) => !v);
            }}
            className={`w-full text-left px-3 py-2.5 rounded-xl border transition-colors flex items-center justify-between cursor-pointer ${t.profileBtn}`}
          >
            <div className="min-w-0">
              <p className={`text-sm font-semibold truncate ${t.heading}`}>{staffName}</p>
              <p className={`text-xs mt-0.5 ${t.muted}`}>{staffRole}</p>
            </div>
            <MoreVertical className={`w-4 h-4 shrink-0 ${t.muted}`} />
          </button>
        </Tooltip>
      </div>
    </aside>
  );
}
