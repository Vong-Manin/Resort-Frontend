"use client";

/**
 * Four-step guest reservation wizard:
 *   1. Dates & Suite  2. Optional Experiences  3. Guest Info  4. Review
 * Generates an instant confirmation voucher with print support.
 */

import React, { useState } from "react";
import { Check, CheckCircle2, Minus, Plus, Printer, X } from "lucide-react";
import {
  RESORT_TODAY_ISO,
  addDaysIso,
  calculateNights,
  formatMoney,
  printOfficialReceipt,
} from "../../utils/helpers";
import {
  LuxuryTierBadge,
  StyledSelect,
} from "../../components/common/UIPrimitives";
import { LuxuryReceiptVoucher } from "../../components/common/LuxuryReceiptVoucher";

export function GuestBookingFlow({
  rooms,
  services,
  initialRoom,
  searchCriteria = null,
  currentUser,
  isDark,
  currency,
  onInspectRoom,
  onComplete,
  onCancel,
}) {
  const defaultRoom = initialRoom || rooms[0];
  const initialGuests = searchCriteria
    ? (searchCriteria.adults || 0) + (searchCriteria.children || 0)
    : 2;

  const [step, setStep] = useState(1);
  const [room, setRoom] = useState(defaultRoom);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [checkIn, setCheckIn] = useState(
    searchCriteria?.checkIn || RESORT_TODAY_ISO,
  );
  const [checkOut, setCheckOut] = useState(
    searchCriteria?.checkOut || addDaysIso(RESORT_TODAY_ISO, 2),
  );
  const [guests, setGuests] = useState(
    Math.max(1, Math.min(initialGuests, defaultRoom.capacity)),
  );
  const [selectedSrvs, setSelectedSrvs] = useState([]);
  const [guestName, setGuestName] = useState(currentUser?.name || "");
  const [guestEmail, setGuestEmail] = useState(currentUser?.email || "");
  const [guestPhone, setGuestPhone] = useState("+855 12 880 412");
  const [paymentMethod, setPaymentMethod] = useState("Pay at Resort");
  const [confirmed, setConfirmed] = useState(null);

  const nights = calculateNights(checkIn, checkOut);
  const srvObjs = services.filter((s) => selectedSrvs.includes(s.id));
  const subtotal =
    room.price * nights + srvObjs.reduce((sum, s) => sum + s.price, 0);
  const vat = subtotal * 0.1;
  const total = subtotal + vat;

  const confirmBooking = () => {
    const newRes = {
      id: `SBR-2026-${Math.floor(1050 + Math.random() * 8900)}`,
      guestName: guestName || "Resort Guest",
      guestEmail,
      guestPhone,
      roomId: room.id,
      roomNumber: room.number,
      roomName: room.name,
      category: room.category,
      checkIn,
      checkOut,
      nights,
      guests,
      services: srvObjs.map((s) => s.name),
      total,
      status: "Confirmed",
      paymentStatus: paymentMethod === "Pay at Resort" ? "Pending" : "Paid",
      paymentMethod,
    };
    setConfirmed(newRes);
    onComplete(newRes);
  };

  if (confirmed) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-500 mx-auto flex items-center justify-center">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <div className="text-xs font-bold uppercase tracking-[0.22em] text-[#C89B4B]">
            Instant Confirmation
          </div>
          <h1 className="font-luxury text-3xl sm:text-4xl font-semibold">
            We look forward to welcoming you, {confirmed.guestName}.
          </h1>
        </div>
        <LuxuryReceiptVoucher
          reservation={confirmed}
          room={room}
          isDark={isDark}
          currency={currency}
        />
        <div className="flex flex-col sm:flex-row justify-center gap-3">
          <button
            type="button"
            onClick={() => printOfficialReceipt(confirmed, currency)}
            className="w-full sm:w-auto h-11 px-6 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" /> Print Official Voucher
          </button>
          <button
            type="button"
            onClick={onCancel}
            className={`w-full sm:w-auto h-11 px-6 rounded-xl border text-sm font-bold cursor-pointer ${
              isDark
                ? "border-white/15 hover:bg-white/10"
                : "border-[#DCD5C9] hover:bg-[#F4F1EB]"
            }`}
          >
            Return Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6 sm:space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.2em] text-[#C89B4B]">
            Sea Breeze Reservations
          </span>
          <h1 className="font-luxury text-3xl sm:text-4xl font-semibold mt-0.5">
            Complete Your Reservation
          </h1>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs sm:text-sm font-semibold opacity-70 hover:opacity-100 cursor-pointer"
        >
          Cancel &amp; Exit
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
        {[
          { n: 1, l: "Dates & Suite" },
          { n: 2, l: "Experiences" },
          { n: 3, l: "Guest Details" },
          { n: 4, l: "Review & Confirm" },
        ].map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => s.n < step && setStep(s.n)}
            className={`p-3 sm:p-3.5 rounded-2xl border text-left flex items-center gap-2.5 sm:gap-3 transition-colors ${
              step === s.n
                ? "bg-[#102A34] text-white border-[#102A34] dark:bg-[#C89B4B] dark:text-[#091217] dark:border-[#C89B4B]"
                : step > s.n
                  ? "border-emerald-500/40 bg-emerald-500/10 cursor-pointer"
                  : isDark
                    ? "bg-[#111c21] border-white/10 opacity-65"
                    : "bg-white border-[#E5DFD5] opacity-70"
            }`}
          >
            <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/15 text-[11px] sm:text-xs font-mono-code font-bold flex items-center justify-center shrink-0">
              {step > s.n ? <Check className="w-3.5 h-3.5" /> : s.n}
            </span>
            <span className="text-[11px] sm:text-xs font-bold truncate">
              {s.l}
            </span>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
        <div
          className={`lg:col-span-8 p-4 sm:p-6 lg:p-8 rounded-3xl border space-y-5 sm:space-y-6 ${
            isDark
              ? "bg-[#111c21] border-white/10"
              : "bg-white border-[#E5DFD5]"
          }`}
        >
          {step === 1 && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-luxury text-2xl sm:text-3xl font-semibold">
                  Selected Suite &amp; Stay Dates
                </h2>
                <button
                  type="button"
                  onClick={() => setPickerOpen(true)}
                  className="h-9 px-4 rounded-xl border border-[#C89B4B] text-[#C89B4B] text-xs font-bold cursor-pointer hover:bg-[#C89B4B] hover:text-[#091217] transition-colors"
                >
                  Change Suite
                </button>
              </div>
              <div
                className={`p-3.5 sm:p-4 rounded-2xl border flex flex-col sm:flex-row gap-4 sm:items-center ${
                  isDark
                    ? "bg-[#0b1215] border-white/10"
                    : "bg-[#FAF8F5] border-[#E5DFD5]"
                }`}
              >
                <img
                  src={room.gallery[0].url}
                  alt={room.name}
                  onClick={() => onInspectRoom(room)}
                  className="w-full sm:w-44 h-40 sm:h-28 rounded-xl object-cover cursor-pointer hover:opacity-90 transition-opacity shrink-0"
                />
                <div className="flex-1 space-y-1.5 min-w-0">
                  <LuxuryTierBadge tier={room.tier} label={room.badge} />
                  <h3
                    onClick={() => onInspectRoom(room)}
                    className="font-luxury text-xl sm:text-2xl font-semibold cursor-pointer hover:text-[#C89B4B]"
                  >
                    {room.name}
                  </h3>
                  <div className="text-xs opacity-75 font-mono-code">
                    {room.size} m² · {room.bed} · Max {room.capacity} Guests ·{" "}
                    <span className="text-[#C89B4B] font-bold">
                      {formatMoney(room.price, currency)}/nt
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
                <div>
                  <label className="text-xs font-bold opacity-75">
                    Check-In
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    min={RESORT_TODAY_ISO}
                    onChange={(e) => {
                      const nextIn = e.target.value;
                      setCheckIn(nextIn);
                      if (checkOut <= nextIn) {
                        setCheckOut(addDaysIso(nextIn, 1));
                      }
                    }}
                    className={`w-full h-11 px-3.5 mt-1 rounded-xl border text-sm font-mono-code ${
                      isDark
                        ? "bg-[#0b1215] border-white/15"
                        : "bg-[#FAF8F5] border-[#DCD5C9]"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold opacity-75">
                    Check-Out
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    min={addDaysIso(checkIn, 1)}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className={`w-full h-11 px-3.5 mt-1 rounded-xl border text-sm font-mono-code ${
                      isDark
                        ? "bg-[#0b1215] border-white/15"
                        : "bg-[#FAF8F5] border-[#DCD5C9]"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold opacity-75">
                    Guests (Max {room.capacity})
                  </label>
                  <div
                    className={`flex items-center justify-between h-11 px-4 mt-1 rounded-xl border ${
                      isDark
                        ? "bg-[#0b1215] border-white/15"
                        : "bg-[#FAF8F5] border-[#DCD5C9]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setGuests((g) => Math.max(1, g - 1))}
                      className="p-1 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="text-sm font-bold">
                      {guests} Guest{guests > 1 ? "s" : ""}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setGuests((g) => Math.min(room.capacity, g + 1))
                      }
                      className="p-1 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-sm font-bold cursor-pointer"
                >
                  Continue to Experiences →
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="font-luxury text-2xl sm:text-3xl font-semibold">
                Optional Coastal Experiences
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                {services
                  .filter((s) => s.active)
                  .map((s) => {
                    const picked = selectedSrvs.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() =>
                          setSelectedSrvs((p) =>
                            picked ? p.filter((x) => x !== s.id) : [...p, s.id],
                          )
                        }
                        className={`p-3.5 sm:p-4 rounded-2xl border text-left flex gap-3 items-center cursor-pointer transition-all ${
                          picked
                            ? "border-[#C89B4B] bg-[#C89B4B]/10"
                            : isDark
                              ? "bg-[#0b1215] border-white/10"
                              : "bg-[#FAF8F5] border-[#E5DFD5]"
                        }`}
                      >
                        <img
                          src={s.image}
                          alt={s.name}
                          className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-xs sm:text-sm truncate">
                            {s.name}
                          </div>
                          <div className="text-[11px] sm:text-xs opacity-70">
                            {s.duration}
                          </div>
                          <div className="text-xs font-mono-code font-bold text-[#C89B4B] mt-1">
                            +{formatMoney(s.price, currency)}
                          </div>
                        </div>
                        <div
                          className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 ${
                            picked
                              ? "bg-[#C89B4B] border-[#C89B4B] text-[#091217]"
                              : "border-slate-400/50"
                          }`}
                        >
                          {picked && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </button>
                    );
                  })}
              </div>
              <div className="flex flex-col-reverse sm:flex-row justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-full sm:w-auto h-11 px-5 rounded-xl border border-slate-500/30 text-sm font-semibold cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#C89B4B] text-[#091217] text-sm font-bold cursor-pointer"
                >
                  Continue to Guest Info →
                </button>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="font-luxury text-2xl sm:text-3xl font-semibold">
                Guest Details &amp; Payment Preference
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold opacity-75">
                    Full Name
                  </label>
                  <input
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className={`w-full h-11 px-4 mt-1 rounded-xl border text-sm ${
                      isDark
                        ? "bg-[#0b1215] border-white/15"
                        : "bg-[#FAF8F5] border-[#DCD5C9]"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold opacity-75">Email</label>
                  <input
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className={`w-full h-11 px-4 mt-1 rounded-xl border text-sm ${
                      isDark
                        ? "bg-[#0b1215] border-white/15"
                        : "bg-[#FAF8F5] border-[#DCD5C9]"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold opacity-75">
                    Phone Number
                  </label>
                  <input
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className={`w-full h-11 px-4 mt-1 rounded-xl border text-sm ${
                      isDark
                        ? "bg-[#0b1215] border-white/15"
                        : "bg-[#FAF8F5] border-[#DCD5C9]"
                    }`}
                  />
                </div>
                <div>
                  <label className="text-xs font-bold opacity-75">
                    Payment Method
                  </label>
                  <StyledSelect
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    isDark={isDark}
                    className="mt-1"
                  >
                    <option value="Pay at Resort">
                      Pay at Resort upon Arrival
                    </option>
                    <option value="Bank Transfer">
                      Instant Bank Transfer (ABA / KHQR)
                    </option>
                  </StyledSelect>
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full sm:w-auto h-11 px-5 rounded-xl border border-slate-500/30 text-sm font-semibold cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="w-full sm:w-auto h-11 px-7 rounded-xl bg-[#C89B4B] text-[#091217] text-sm font-bold cursor-pointer"
                >
                  Review Reservation →
                </button>
              </div>
            </>
          )}

          {step === 4 && (
            <>
              <h2 className="font-luxury text-2xl sm:text-3xl font-semibold">
                Review &amp; Confirm
              </h2>
              <div
                className={`p-4 sm:p-5 rounded-2xl border space-y-2.5 text-xs sm:text-sm ${
                  isDark
                    ? "bg-[#0b1215] border-white/10"
                    : "bg-[#FAF8F5] border-[#E5DFD5]"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="opacity-70">Guest</span>
                  <strong className="break-words">
                    {guestName} ({guestEmail})
                  </strong>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="opacity-70">Suite</span>
                  <strong>
                    {room.number} · {room.name}
                  </strong>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="opacity-70">Dates</span>
                  <strong className="font-mono-code">
                    {checkIn} → {checkOut} ({nights} nights)
                  </strong>
                </div>
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                  <span className="opacity-70">Payment</span>
                  <strong>{paymentMethod}</strong>
                </div>
              </div>
              <div className="flex flex-col-reverse sm:flex-row justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full sm:w-auto h-11 px-5 rounded-xl border border-slate-500/30 text-sm font-semibold cursor-pointer"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={confirmBooking}
                  className="w-full sm:w-auto h-12 px-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold cursor-pointer"
                >
                  Confirm Reservation ✓
                </button>
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-4">
          <div
            className={`lg:sticky lg:top-24 p-5 sm:p-6 rounded-3xl border space-y-4 ${
              isDark
                ? "bg-[#111c21] border-white/10"
                : "bg-white border-[#E5DFD5] shadow-md"
            }`}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-[#C89B4B]">
              Reservation Summary
            </div>
            <div
              onClick={() => onInspectRoom(room)}
              className="flex gap-3 items-center cursor-pointer"
            >
              <img
                src={room.gallery[0].url}
                alt={room.name}
                className="w-16 h-14 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <div className="font-bold text-sm truncate">{room.name}</div>
                <div className="text-xs opacity-65">
                  {nights} nights · {guests} guest{guests > 1 ? "s" : ""}
                </div>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-500/15 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="opacity-70">Suite ({nights} nights)</span>
                <span className="font-mono-code shrink-0">
                  {formatMoney(room.price * nights, currency)}
                </span>
              </div>
              {srvObjs.map((s) => (
                <div key={s.id} className="flex justify-between gap-2">
                  <span className="opacity-70 truncate pr-2">{s.name}</span>
                  <span className="font-mono-code shrink-0">
                    {formatMoney(s.price, currency)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between gap-2">
                <span className="opacity-70">10% Coastal VAT</span>
                <span className="font-mono-code shrink-0">
                  {formatMoney(vat, currency)}
                </span>
              </div>
              <div className="flex justify-between gap-2 font-bold text-base pt-2 border-t border-slate-500/15">
                <span>Total Payable</span>
                <span className="font-mono-code text-[#C89B4B] shrink-0">
                  {formatMoney(total, currency)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {pickerOpen && (
        <div
          onClick={() => setPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-3xl w-full max-h-[85vh] flex flex-col rounded-3xl border overflow-hidden ${
              isDark
                ? "bg-[#111c21] border-white/15 text-white"
                : "bg-white border-[#E5DFD5] text-[#182026]"
            }`}
          >
            <div className="px-4 sm:px-6 py-4 border-b border-slate-500/15 flex justify-between items-center shrink-0">
              <h3 className="font-luxury text-2xl sm:text-3xl font-semibold">
                Choose Your Suite
              </h3>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto overscroll-contain grid grid-cols-1 sm:grid-cols-2 gap-3">
              {rooms.map((rm) => (
                <button
                  key={rm.id}
                  type="button"
                  onClick={() => {
                    setRoom(rm);
                    setGuests((g) => Math.min(g, rm.capacity));
                    setPickerOpen(false);
                  }}
                  className={`p-3 rounded-2xl border text-left flex gap-3 items-center cursor-pointer transition-colors ${
                    rm.id === room.id
                      ? "border-[#C89B4B] bg-[#C89B4B]/10"
                      : isDark
                        ? "bg-[#0b1215] border-white/10 hover:border-white/25"
                        : "bg-[#FAF8F5] border-[#E5DFD5] hover:border-[#C89B4B]"
                  }`}
                >
                  <img
                    src={rm.gallery[0].url}
                    alt={rm.name}
                    className="w-16 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-sm truncate">{rm.name}</div>
                    <div className="text-xs opacity-70 font-mono-code">
                      {formatMoney(rm.price, currency)}/nt · {rm.beds} Bed
                      {rm.beds > 1 ? "s" : ""} · Max {rm.capacity}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
