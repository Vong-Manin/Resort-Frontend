'use client';

/**
 * Printable-style reservation voucher card with booking reference,
 * payment status, stay summary, room + F&B bill breakdown, and an inline SVG check-in QR code.
 *
 * Key Fixes Applied:
 *  1. Added null-guard (`if (!reservation) return null`) to prevent crashes.
 *  2. Removed unused `Check` icon import.
 *  3. Added Room + F&B / Service charges breakdown on the receipt (Scope #5).
 *  4. Added `flex-wrap` on the Total Payable row for mobile screens and KHR currency.
 */

import React from 'react';
import { Waves } from 'lucide-react';
import { formatMoney } from '../../utils/helpers';
import { StatusBadge } from './UIPrimitives';

export function LuxuryReceiptVoucher({ reservation, room, isDark, currency }) {
  if (!reservation) return null;

  const foodCharges = reservation.foodCharges || 0;
  const roomSubtotal = Math.max(0, (reservation.total || 0) - foodCharges);

  return (
    <div className={`rounded-3xl border overflow-hidden shadow-xl ${isDark ? 'bg-[#111c21] border-white/10 text-slate-100' : 'bg-white border-[#E5DFD5] text-[#182026]'}`}>
      <div className="bg-gradient-to-r from-[#0F2630] to-[#1A4756] text-white px-6 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#C89B4B] flex items-center justify-center shadow-lg">
            <Waves className="w-6 h-6 text-[#091217]" />
          </div>
          <div>
            <div className="font-luxury text-3xl font-semibold leading-none">Sea Breeze Resort</div>
            <div className="text-[11px] text-[#F1D399] font-bold uppercase tracking-[0.2em] mt-1">
              Official Express Check-In Voucher
            </div>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-[11px] uppercase tracking-wider text-slate-300">Booking Reference</div>
          <div className="font-mono-code font-bold text-[#F1D399] text-xl">#{reservation.id}</div>
        </div>
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
        <div className="sm:col-span-8 space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-500/15">
            <div>
              <div className="text-xs opacity-65">Guest Name</div>
              <div className="font-bold text-base mt-0.5">{reservation.guestName}</div>
            </div>
            <div>
              <div className="text-xs opacity-65">Payment Status</div>
              <div className="mt-1">
                <StatusBadge status={reservation.paymentStatus} isDark={isDark} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-500/15">
            <div>
              <div className="text-xs opacity-65">Suite Assigned</div>
              <div className="font-semibold mt-0.5">
                {reservation.roomNumber} · {room?.name || reservation.roomName}
              </div>
            </div>
            <div>
              <div className="text-xs opacity-65">Payment Method</div>
              <div className="font-semibold mt-0.5">{reservation.paymentMethod}</div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pb-3 border-b border-slate-500/15 font-mono-code">
            <div>
              <div className="text-xs font-sans opacity-65">Check-In (14:00)</div>
              <div className="font-semibold mt-0.5">{reservation.checkIn}</div>
            </div>
            <div>
              <div className="text-xs font-sans opacity-65">Check-Out (12:00)</div>
              <div className="font-semibold mt-0.5">
                {reservation.checkOut} ({reservation.nights} nights)
              </div>
            </div>
          </div>

          {/* Room + F&B / Service Breakdown */}
          {foodCharges > 0 && (
            <div className="space-y-1.5 pb-3 border-b border-slate-500/15 text-xs">
              <div className="flex items-center justify-between opacity-80">
                <span>Room Stay Charges</span>
                <span className="font-mono-code font-semibold">{formatMoney(roomSubtotal, currency)}</span>
              </div>
              <div className="flex items-center justify-between opacity-80">
                <span>Dining & Resort Services (F&amp;B)</span>
                <span className="font-mono-code font-semibold">{formatMoney(foodCharges, currency)}</span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-baseline justify-between gap-2 pt-1">
            <span className="text-xs uppercase tracking-wider font-bold opacity-70">
              Total Payable (incl. 10% VAT)
            </span>
            <span className="text-2xl font-bold font-mono-code text-[#C89B4B]">
              {formatMoney(reservation.total, currency)}
            </span>
          </div>
        </div>

        <div className="sm:col-span-4 flex flex-col items-center justify-center p-5 rounded-2xl border border-dashed border-[#C89B4B]/50 bg-[#FAF8F5] text-[#102A34]">
          <svg viewBox="0 0 100 100" className="w-28 h-28" aria-label="Express Check-In QR Code">
            <rect width="100" height="100" fill="#FFFFFF" />
            <rect x="6" y="6" width="26" height="26" fill="#102A34" /><rect x="11" y="11" width="16" height="16" fill="#FFFFFF" /><rect x="15" y="15" width="8" height="8" fill="#102A34" />
            <rect x="68" y="6" width="26" height="26" fill="#102A34" /><rect x="73" y="11" width="16" height="16" fill="#FFFFFF" /><rect x="77" y="15" width="8" height="8" fill="#102A34" />
            <rect x="6" y="68" width="26" height="26" fill="#102A34" /><rect x="11" y="73" width="16" height="16" fill="#FFFFFF" /><rect x="15" y="77" width="8" height="8" fill="#102A34" />
            <rect x="38" y="8" width="6" height="6" fill="#102A34" /><rect x="48" y="8" width="12" height="6" fill="#102A34" /><rect x="42" y="18" width="14" height="6" fill="#102A34" />
            <rect x="38" y="30" width="8" height="8" fill="#102A34" /><rect x="52" y="28" width="10" height="10" fill="#C89B4B" /><rect x="68" y="38" width="10" height="6" fill="#102A34" />
            <rect x="8" y="40" width="14" height="6" fill="#102A34" /><rect x="28" y="44" width="16" height="6" fill="#102A34" /><rect x="48" y="44" width="14" height="14" fill="#102A34" />
            <rect x="70" y="50" width="22" height="6" fill="#102A34" /><rect x="10" y="52" width="10" height="10" fill="#102A34" /><rect x="26" y="56" width="14" height="6" fill="#102A34" />
            <rect x="40" y="66" width="12" height="8" fill="#102A34" /><rect x="58" y="66" width="12" height="12" fill="#102A34" /><rect x="76" y="66" width="16" height="8" fill="#102A34" />
            <rect x="40" y="80" width="16" height="12" fill="#102A34" /><rect x="64" y="84" width="10" height="10" fill="#102A34" /><rect x="80" y="80" width="12" height="12" fill="#102A34" />
          </svg>
          <span className="text-[11px] font-mono-code font-bold mt-2 tracking-wider">EXPRESS CHECK-IN</span>
          <span className="text-[10px] text-slate-500 mt-0.5">Krabey Rd, Kep Bay</span>
        </div>
      </div>
    </div>
  );
}
