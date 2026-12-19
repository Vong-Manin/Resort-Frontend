/**
 * Shared formatting and browser utility helpers:
 *   - formatMoney: formats USD or converts to KHR (1 USD = 4,100 KHR)
 *   - downloadCSV: exports table rows as a downloadable CSV file
 *   - printOfficialReceipt: opens a printable booking voucher with QR
 *   - date helpers: ISO parsing/formatting for the custom date picker
 */

export function formatMoney(usd, currency = 'USD') {
  const val = Number(usd || 0);
  if (currency === 'KHR') return `៛${Math.round(val * 4100).toLocaleString('en-US')}`;
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function downloadCSV(filename, rows) {
  if (typeof window === 'undefined') return;
  const csv = rows.map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function printOfficialReceipt(reservation, currency = 'USD', staffName = 'Rathana Keo') {
  if (typeof window === 'undefined') return;
  const win = window.open('', '_blank', 'width=820,height=900');
  if (!win) { window.print(); return; }
  win.document.write(`
    <html><head><title>Sea Breeze Resort — Voucher #${reservation.id}</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; color: #102A34; padding: 36px; background: #FAF8F5; }
      .card { max-width: 680px; margin: 0 auto; background: #fff; border: 1px solid #E2DDD5; border-radius: 16px; overflow: hidden; }
      .head { background: #102A34; color: #fff; padding: 28px 32px; display: flex; justify-content: space-between; align-items: center; }
      .gold { color: #D4AF72; font-family: monospace; font-weight: 700; font-size: 20px; }
      .body { padding: 28px 32px; }
      .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #ECE7DF; font-size: 14px; }
      .total { font-size: 20px; font-weight: 700; color: #102A34; padding-top: 16px; display: flex; justify-content: space-between; }
      .qr { margin-top: 24px; padding: 16px; border: 1px dashed #C89B4B; border-radius: 12px; display: flex; align-items: center; justify-content: space-between; background: #FAF8F5; }
    </style></head><body>
    <div class="card">
      <div class="head">
        <div><div style="font-size:24px;font-weight:700;">Sea Breeze Resort</div><div style="font-size:11px;letter-spacing:2px;color:#D4AF72;">KEP BAY · COASTAL SANCTUARY</div></div>
        <div class="gold">#${reservation.id}</div>
      </div>
      <div class="body">
        <div class="row"><span>Guest Name</span><strong>${reservation.guestName}</strong></div>
        <div class="row"><span>Suite Assigned</span><strong>${reservation.roomNumber} · ${reservation.roomName}</strong></div>
        <div class="row"><span>Stay Dates</span><strong>${reservation.checkIn} → ${reservation.checkOut} (${reservation.nights} nights)</strong></div>
        <div class="row"><span>Payment Status</span><strong>${reservation.paymentStatus} (${reservation.paymentMethod})</strong></div>
        <div class="row"><span>Issued By (Staff)</span><strong>${staffName}</strong></div>
        <div class="total"><span>Total Payable (incl. 10% VAT)</span><span>${formatMoney(reservation.total, currency)}</span></div>
        <div class="qr">
          <div><div style="font-weight:700;font-size:13px;">EXPRESS CHECK-IN QR</div><div style="font-size:12px;color:#5A6570;margin-top:4px;">Present at Front Desk · Krabey Rd, Kep Bay<br/>Tel: +855 36 882 900</div></div>
          <svg width="78" height="78" viewBox="0 0 100 100"><rect width="100" height="100" fill="#fff"/><rect x="6" y="6" width="26" height="26" fill="#102A34"/><rect x="11" y="11" width="16" height="16" fill="#fff"/><rect x="15" y="15" width="8" height="8" fill="#102A34"/><rect x="68" y="6" width="26" height="26" fill="#102A34"/><rect x="73" y="11" width="16" height="16" fill="#fff"/><rect x="77" y="15" width="8" height="8" fill="#102A34"/><rect x="6" y="68" width="26" height="26" fill="#102A34"/><rect x="11" y="73" width="16" height="16" fill="#fff"/><rect x="15" y="77" width="8" height="8" fill="#102A34"/><rect x="42" y="16" width="14" height="8" fill="#102A34"/><rect x="44" y="42" width="16" height="16" fill="#C89B4B"/><rect x="70" y="50" width="22" height="8" fill="#102A34"/><rect x="42" y="74" width="18" height="14" fill="#102A34"/><rect x="74" y="74" width="18" height="18" fill="#102A34"/></svg>
        </div>
      </div>
    </div>
    <script>window.onload=function(){window.print();}</script></body></html>
  `);
  win.document.close();
}

export const RESORT_TODAY_ISO = '2026-12-17';

export function parseIsoDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatShortDate(iso) {
  if (!iso) return 'Select date';
  return parseIsoDate(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function addDaysIso(iso, days) {
  const d = parseIsoDate(iso);
  d.setDate(d.getDate() + days);
  return toIsoDate(d);
}

export function diffNights(startIso, endIso) {
  if (!startIso || !endIso) return 0;
  const ms = parseIsoDate(endIso) - parseIsoDate(startIso);
  return Math.max(0, Math.round(ms / 86400000));
}