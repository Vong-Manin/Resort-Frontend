'use client';

/**
 * Logged-in guest portal for viewing upcoming stays, opening QR vouchers,
 * printing receipts, and cancelling confirmed bookings.
 */

import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';
import { formatMoney, printOfficialReceipt } from '../../utils/helpers';
import { PageHeroBanner, StatusBadge } from '../../components/common/UIPrimitives';
import { LuxuryReceiptVoucher } from '../../components/common/LuxuryReceiptVoucher';

export function GuestAccount({ currentUser, reservations, rooms, isDark, currency, onCancelRes }) {
  const [voucherRes, setVoucherRes] = useState(null);
  const myBookings = reservations.filter((r) => !currentUser || r.guestEmail === currentUser.email || r.guestName === currentUser.name);
  const list = myBookings.length > 0 ? myBookings : reservations.slice(0, 2);

  return (
    <div className="pb-20 space-y-10">
      <PageHeroBanner eyebrow="Guest Portal" title={`Welcome, ${currentUser?.name || 'Guest'}`} subtitle="Manage your upcoming stays, view express QR check-in vouchers, and track reservation status." image={HERO_SLIDES[0].url} />
      <div className="max-w-[1100px] mx-auto px-6 lg:px-8 space-y-5">
        {list.map((res) => (
          <div key={res.id} className={`p-6 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5]'}`}>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-code font-bold text-sm text-[#C89B4B]">#{res.id}</span>
                <StatusBadge status={res.status} isDark={isDark} />
                <StatusBadge status={res.paymentStatus} isDark={isDark} />
              </div>
              <div className="font-luxury text-2xl font-semibold">{res.roomNumber} · {res.roomName}</div>
              <div className="text-xs font-mono-code opacity-75">{res.checkIn} → {res.checkOut} ({res.nights} nights · {res.guests} guests)</div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="font-mono-code text-lg font-bold mr-2">{formatMoney(res.total, currency)}</div>
              <button onClick={() => setVoucherRes(res)} className="h-10 px-4 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">Voucher & QR</button>
              {res.status === 'Confirmed' && (
                <button onClick={() => onCancelRes(res.id)} className="h-10 px-4 rounded-xl border border-rose-500/40 text-rose-500 text-xs font-bold cursor-pointer">Cancel</button>
              )}
            </div>
          </div>
        ))}
      </div>
      {voucherRes && (
        <div onClick={() => setVoucherRes(null)} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-2xl w-full space-y-4">
            <LuxuryReceiptVoucher reservation={voucherRes} room={rooms.find((r) => r.id === voucherRes.roomId)} isDark={isDark} currency={currency} />
            <div className="flex justify-end gap-2">
              <button onClick={() => printOfficialReceipt(voucherRes, currency)} className="h-10 px-5 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Printer className="w-4 h-4" /> Print Receipt</button>
              <button onClick={() => setVoucherRes(null)} className="h-10 px-5 rounded-xl bg-white/15 text-white text-xs font-bold cursor-pointer">Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

