/**
 * Shared utility helpers for date math, currency formatting, overlap validation,
 * CSV reporting, and official printable receipt generation.
 */

export const RESORT_TODAY_ISO = '2026-12-17';
export const USD_TO_KHR = 4100;

/**
 * Safely parse YYYY-MM-DD (or full ISO timestamp) into a local midnight Date object.
 * Returns null if invalid.
 */
export function parseIsoDate(iso) {
  if (!iso) return null;
  const clean = String(iso).slice(0, 10);
  const parts = clean.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [y, m, d] = parts;
  const dt = new Date(y, m - 1, d);
  return Number.isNaN(dt.getTime()) ? null : dt;
}

/**
 * Convert a local Date object to YYYY-MM-DD without UTC timezone drift (critical for UTC+7).
 */
export function toIsoDate(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return '';
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Add `days` to an ISO date string and return a new YYYY-MM-DD string.
 */
export function addDaysIso(iso, days = 1) {
  const dt = parseIsoDate(iso);
  if (!dt) return '';
  dt.setDate(dt.getDate() + Number(days || 0));
  return toIsoDate(dt);
}

/**
 * Calculate integer night count between checkIn and checkOut (minimum 1).
 */
export function calculateNights(checkIn, checkOut) {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (!start || !end) return 1;
  const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff);
}

/**
 * Format an ISO date string into a readable short label (e.g., "Thu, Dec 17").
 */
export function formatShortDate(iso, locale = 'en-US') {
  const dt = parseIsoDate(iso);
  if (!dt) return locale === 'km-KH' ? 'ជ្រើសរើសថ្ងៃ' : 'Select date';
  return dt.toLocaleDateString(locale, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

/**
 * Format a USD amount into USD or KHR (1 USD = 4,100 KHR).
 */
export function formatMoney(usdAmount, currency = 'USD') {
  const safeVal = Number(usdAmount) || 0;
  if (currency === 'KHR') {
    const khr = Math.round(safeVal * USD_TO_KHR);
    return `៛${khr.toLocaleString('en-US')}`;
  }
  return `$${safeVal.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

/**
 * Check if a room already has an active overlapping booking for [checkIn, checkOut).
 * Same-day checkout/check-in turnover is permitted (half-open interval).
 */
export function hasBookingOverlap(
  reservations = [],
  roomNumber,
  checkIn,
  checkOut,
  excludeReservationId = null
) {
  if (!roomNumber || !checkIn || !checkOut) return false;
  const reqStart = String(checkIn).slice(0, 10);
  const reqEnd = String(checkOut).slice(0, 10);
  if (reqStart >= reqEnd) return true;

  return reservations.some((r) => {
    if (!r || r.roomNumber !== roomNumber) return false;
    if (excludeReservationId && r.id === excludeReservationId) return false;
    if (r.status === 'Cancelled' || r.status === 'Checked-Out') return false;

    const existingStart = String(r.checkIn || '').slice(0, 10);
    const existingEnd = r.checkOut
      ? String(r.checkOut).slice(0, 10)
      : addDaysIso(existingStart, r.nights || 1);

    if (!existingStart || !existingEnd) return false;
    return reqStart < existingEnd && existingStart < reqEnd;
  });
}

/**
 * Export tabular data as a UTF-8 CSV file (with BOM so Microsoft Excel renders Khmer text cleanly).
 */
export function downloadCSV(filename, headers = [], rows = []) {
  if (typeof window === 'undefined') return;
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ];
  // Prepend UTF-8 BOM (\uFEFF) for Khmer Unicode compatibility in Excel
  const blob = new Blob(['\uFEFF' + csvLines.join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Escape HTML special characters before injecting text into printable receipt markup.
 */
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Open a clean printable official receipt voucher showing Room Stay + F&B breakdown and Staff Issuer.
 */
export function printOfficialReceipt(
  reservation,
  currency = 'USD',
  staffName = 'Front Desk'
) {
  if (typeof window === 'undefined' || !reservation) return;

  const total = Number(reservation.total || 0);
  const foodCharges = Number(reservation.foodCharges || 0);
  const roomCharges = Math.max(0, total - foodCharges);

  const issuer = escapeHtml(staffName || 'Front Desk');
  const guestName = escapeHtml(reservation.guestName || 'Resort Guest');
  const roomLabel = escapeHtml(
    `${reservation.roomNumber || 'TBA'}${reservation.roomName ? ` — ${reservation.roomName}` : ''}`
  );
  const bookingId = escapeHtml(reservation.id || 'SBR-BOOKING');
  const paymentStatus = escapeHtml(reservation.paymentStatus || 'Unpaid');
  const checkIn = escapeHtml(reservation.checkIn || '—');
  const checkOut = escapeHtml(
    reservation.checkOut || addDaysIso(reservation.checkIn, reservation.nights || 1) || '—'
  );
  const nights = Number(reservation.nights || 1);

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Official Receipt — ${bookingId}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color: #102A34; padding: 32px; max-width: 680px; margin: 0 auto; }
    .header { border-bottom: 2px solid #C89B4B; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-end; }
    .brand { font-size: 22px; font-weight: 700; letter-spacing: 0.06em; }
    .sub { font-size: 11px; text-transform: uppercase; letter-spacing: 0.2em; color: #8c7355; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700; background: ${paymentStatus === 'Paid' ? '#dcfce7; color: #166534' : '#fef3c7; color: #92400e'}; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px 24px; margin-bottom: 24px; font-size: 13px; }
    .label { font-size: 11px; text-transform: uppercase; color: #64748b; letter-spacing: 0.08em; }
    .value { font-weight: 600; margin-top: 2px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 14px; }
    th, td { padding: 10px 0; border-bottom: 1px solid #e2e8f0; text-align: left; }
    th:last-child, td:last-child { text-align: right; }
    .total-row td { border-top: 2px solid #102A34; border-bottom: none; font-size: 16px; font-weight: 700; padding-top: 14px; }
    .footer { margin-top: 32px; font-size: 11px; color: #64748b; text-align: center; border-top: 1px dashed #cbd5e1; padding-top: 16px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">SEA BREEZE RESORT</div>
      <div class="sub">Krabey Coastal Road · Kep Bay, Cambodia</div>
    </div>
    <div style="text-align:right">
      <div style="font-family:monospace;font-weight:700">${bookingId}</div>
      <div class="badge">${paymentStatus}</div>
    </div>
  </div>

  <div class="grid">
    <div><div class="label">Guest Name</div><div class="value">${guestName}</div></div>
    <div><div class="label">Suite / Villa</div><div class="value">${roomLabel}</div></div>
    <div><div class="label">Stay Dates</div><div class="value">${checkIn} → ${checkOut} (${nights} night${nights > 1 ? 's' : ''})</div></div>
    <div><div class="label">Issued By (Staff)</div><div class="value">${issuer}</div></div>
  </div>

  <table>
    <thead>
      <tr><th>Description</th><th>Amount (${escapeHtml(currency)})</th></tr>
    </thead>
    <tbody>
      <tr>
        <td>Accommodation &amp; Stay Charges (incl. 10% VAT)</td>
        <td>${escapeHtml(formatMoney(roomCharges, currency))}</td>
      </tr>
      ${
        foodCharges > 0
          ? `<tr>
              <td>Dining, F&amp;B &amp; Resort Services</td>
              <td>${escapeHtml(formatMoney(foodCharges, currency))}</td>
            </tr>`
          : ''
      }
      <tr class="total-row">
        <td>Total Payable</td>
        <td>${escapeHtml(formatMoney(total, currency))}</td>
      </tr>
    </tbody>
  </table>

  <div class="footer">
    Thank you for staying at Sea Breeze Resort, Kep Bay.<br />
    Concierge: +855 36 882 900 · concierge@seabreezeresort.com
  </div>
  <script>window.onload = function(){ window.print(); };</script>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=760,height=840');
  if (!win) return;
  win.document.open();
  win.document.write(html);
  win.document.close();
}