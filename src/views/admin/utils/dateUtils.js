/**
 * @file utils/dateUtils.js
 * @description Centralized local-timezone date helpers for the Front Desk Portal.
 *
 * Purpose:
 * - Eliminates duplicate date utilities previously scattered across frontDeskData.js,
 *   CheckInModal.jsx, WalkInBookingModal.jsx, and CalendarView.jsx.
 * - Uses local calendar dates (YYYY-MM-DD) to avoid UTC off-by-one bugs in Cambodia (UTC+7).
 */

/**
 * Returns today's date in local YYYY-MM-DD format.
 * @returns {string}
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Calculates whole calendar days between two YYYY-MM-DD strings (toISO - fromISO).
 * @param {string} fromISO
 * @param {string} toISO
 * @returns {number}
 */
export function diffDaysISO(fromISO, toISO) {
  if (!fromISO || !toISO) return 0;
  const [y1, m1, d1] = fromISO.split("-").map(Number);
  const [y2, m2, d2] = toISO.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

/**
 * Adds (or subtracts) a number of calendar days to a YYYY-MM-DD string.
 * @param {string} dateISO
 * @param {number} days
 * @returns {string}
 */
export function addDaysISO(dateISO, days) {
  const [y, m, d] = (dateISO || getTodayISO()).split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + Number(days || 0)));
  const yy = next.getUTCFullYear();
  const mm = String(next.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(next.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

/**
 * Zero-pads a number to at least 2 digits (e.g., 4 -> "04").
 * @param {number|string} n
 * @returns {string}
 */
export const pad2 = (n) => String(n).padStart(2, "0");

/**
 * Safely triggers the native browser date picker on an <input type="date"> element.
 * @param {HTMLInputElement|null} el
 */
export function openDatePicker(el) {
  if (!el) return;
  try {
    if (typeof el.showPicker === "function") el.showPicker();
    else el.focus();
  } catch {
    el.focus();
  }
}
