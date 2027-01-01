"use client";

/**
 * @file sections/bookingManagement/BookingManagerModal.jsx
 * @description Unified modal for inspecting, modifying, approving, declining, cancelling,
 * or marking No-show on both Room and Service bookings, with full status history.
 */


import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  Clock,
  Edit3,
  History,
  LogIn,
  LogOut,
  MessageSquareText,
  Play,
  Users,
  UserX,
  XCircle,
} from "lucide-react";
import { ModalWrapper } from "../../FrontDeskUI";
import { diffDaysISO, getGuestKey, getTodayISO } from "../../frontDeskData";
import {
  ROOM_LIFECYCLE,
  SERVICE_LIFECYCLE,
  getCategoryPillClass,
  getPaymentBadgeClass,
  getStatusPillClass,
} from "./bookingUtils";

export default function BookingManagerModal({
  booking,
  initialMode = "details",
  onClose,
  onApprove,
  onDecline,
  onCancel,
  onMarkNoShow,
  onModify,
  onServiceTransition,
  onCheckIn,
  onCheckOut,
  onOpenGuestHistory,
  onGoToBilling,
  isDark,
  t,
}) {
  const isRoom = booking.sourceType === "room";
  const lifecycleSteps = isRoom ? ROOM_LIFECYCLE : SERVICE_LIFECYCLE;
  const activeStepIndex = lifecycleSteps.indexOf(booking.status);
  const isTerminalException =
    booking.status === "Declined" ||
    booking.status === "Cancelled" ||
    booking.status === "No-show";

  const [tab, setTab] = useState(initialMode === "history" ? "history" : "details");
  const [actionMode, setActionMode] = useState(
    ["decline", "cancel", "noshow", "modify"].includes(initialMode)
      ? initialMode
      : null
  );
  const [reason, setReason] = useState("");
  const [editForm, setEditForm] = useState({
    date: booking.date || getTodayISO(),
    endDate: booking.endDate || "",
    time: booking.time || "14:00",
    guestsCount: booking.guestsCount || 2,
    request: booking.request || "",
    notes: booking.notes || "",
  });
  const [formError, setFormError] = useState("");

  const canModifyOrCancel =
    booking.status === "Pending" || booking.status === "Approved";
  const canMarkNoShow = booking.status === "Approved";

  const handleSaveModify = (e) => {
    e.preventDefault();
    if (isRoom) {
      const nights = diffDaysISO(editForm.date, editForm.endDate);
      if (nights <= 0) {
        setFormError("Check-out date must be after check-in date.");
        return;
      }
      onModify(booking, {
        date: editForm.date,
        endDate: editForm.endDate,
        nights,
        guestsCount: Math.max(1, Number(editForm.guestsCount || 1)),
        request: editForm.request.trim(),
        notes: editForm.notes.trim(),
      });
    } else {
      onModify(booking, {
        date: editForm.date,
        time: editForm.time,
        guestsCount: Math.max(1, Number(editForm.guestsCount || 1)),
        request: editForm.request.trim(),
      });
    }
    setFormError("");
    setActionMode(null);
  };

  const handleConfirmReasonAction = (e) => {
    e.preventDefault();
    if (actionMode === "decline") onDecline(booking, reason.trim());
    else if (actionMode === "cancel") onCancel(booking, reason.trim());
    else if (actionMode === "noshow") onMarkNoShow(booking, reason.trim());
    setReason("");
    setActionMode(null);
  };

  return (
    <ModalWrapper title={`Booking ${booking.id}`} onClose={onClose} t={t}>
      <div className="space-y-4 text-xs max-h-[76vh] overflow-y-auto pr-0.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getCategoryPillClass(
                booking.category,
                isDark
              )}`}
            >
              {booking.category}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getStatusPillClass(
                booking.status,
                isDark
              )}`}
            >
              ● {booking.status}
            </span>
          </div>

          <div
            className={`inline-flex items-center p-0.5 rounded-xl border ${
              isDark ? "bg-white/5 border-white/10" : "bg-[#F5F2EB] border-[#E6DFD1]"
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setTab("details");
                setActionMode(null);
              }}
              className={`px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                tab === "details"
                  ? isDark
                    ? "bg-[#1C2C33] text-[#E5C17B]"
                    : "bg-white text-[#102A34] shadow-sm"
                  : t.muted
              }`}
            >
              Details
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("history");
                setActionMode(null);
              }}
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-lg font-semibold cursor-pointer ${
                tab === "history"
                  ? isDark
                    ? "bg-[#1C2C33] text-[#E5C17B]"
                    : "bg-white text-[#102A34] shadow-sm"
                  : t.muted
              }`}
            >
              <History className="w-3.5 h-3.5" />
              History ({booking.history.length})
            </button>
          </div>
        </div>

        {!isTerminalException && (
          <div className={`rounded-xl border px-3 py-2.5 ${t.cardInset}`}>
            <div className="grid grid-cols-2 sm:flex sm:items-center justify-between gap-2 sm:gap-1">
              {lifecycleSteps.map((step, idx) => {
                const done = activeStepIndex > idx;
                const current = activeStepIndex === idx;
                return (
                  <React.Fragment key={step}>
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          done
                            ? "bg-emerald-600 text-white"
                            : current
                            ? "bg-[#C89B4B] text-[#091217]"
                            : isDark
                            ? "bg-white/10 text-slate-400"
                            : "bg-[#E7E1D4] text-slate-500"
                        }`}
                      >
                        {done ? <Check className="w-3 h-3" /> : idx + 1}
                      </span>
                      <span
                        className={`text-[11px] truncate ${
                          current
                            ? `font-semibold ${t.heading}`
                            : done
                            ? t.subText
                            : t.muted
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                    {idx < lifecycleSteps.length - 1 && (
                      <div
                        className={`hidden sm:block flex-1 h-px min-w-2 ${
                          done
                            ? "bg-emerald-500/60"
                            : isDark
                            ? "bg-white/10"
                            : "bg-[#DDD5C7]"
                        }`}
                      />
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {tab === "details" && (
          <>
            {actionMode === "modify" ? (
              <form onSubmit={handleSaveModify} className="space-y-3.5">
                <p className={`font-semibold text-sm ${t.heading}`}>Modify Booking</p>

                {isRoom ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block font-medium mb-1 ${t.muted}`}>
                        Check-in date
                      </label>
                      <input
                        type="date"
                        value={editForm.date}
                        onChange={(e) =>
                          setEditForm({ ...editForm, date: e.target.value })
                        }
                        className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                      />
                    </div>
                    <div>
                      <label className={`block font-medium mb-1 ${t.muted}`}>
                        Check-out date
                      </label>
                      <input
                        type="date"
                        value={editForm.endDate}
                        onChange={(e) =>
                          setEditForm({ ...editForm, endDate: e.target.value })
                        }
                        className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={`block font-medium mb-1 ${t.muted}`}>
                        Service date
                      </label>
                      <input
                        type="date"
                        value={editForm.date}
                        onChange={(e) =>
                          setEditForm({ ...editForm, date: e.target.value })
                        }
                        className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                      />
                    </div>
                    <div>
                      <label className={`block font-medium mb-1 ${t.muted}`}>
                        Appointment time
                      </label>
                      <input
                        type="time"
                        value={editForm.time}
                        onChange={(e) =>
                          setEditForm({ ...editForm, time: e.target.value })
                        }
                        className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>
                    Number of guests
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={editForm.guestsCount}
                    onChange={(e) =>
                      setEditForm({ ...editForm, guestsCount: e.target.value })
                    }
                    className={`w-full h-9 px-3 rounded-xl border outline-none ${t.input}`}
                  />
                </div>

                <div>
                  <label className={`block font-medium mb-1 ${t.muted}`}>
                    Guest request / preferences
                  </label>
                  <textarea
                    rows={2}
                    value={editForm.request}
                    onChange={(e) =>
                      setEditForm({ ...editForm, request: e.target.value })
                    }
                    className={`w-full p-2.5 rounded-xl border outline-none resize-none ${t.input}`}
                  />
                </div>

                {formError && <p className="text-rose-500 font-medium">{formError}</p>}

                <div
                  className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t ${t.border}`}
                >
                  <button
                    type="button"
                    onClick={() => setActionMode(null)}
                    className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className={`h-9 px-4 rounded-xl cursor-pointer ${t.primaryBtn}`}
                  >
                    Save changes
                  </button>
                </div>
              </form>
            ) : actionMode === "decline" ||
              actionMode === "cancel" ||
              actionMode === "noshow" ? (
              <form onSubmit={handleConfirmReasonAction} className="space-y-3.5">
                <p className={`font-semibold text-sm ${t.heading}`}>
                  {actionMode === "decline"
                    ? "Decline Pending Booking"
                    : actionMode === "noshow"
                    ? "Mark Booking as No-show"
                    : "Cancel Booking"}
                </p>
                <p className={t.muted}>
                  Record a reason for {booking.guest}&apos;s booking ({booking.id}) to save in
                  booking history.
                </p>
                <textarea
                  rows={3}
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={
                    actionMode === "decline"
                      ? "e.g., Selected room or time slot unavailable"
                      : actionMode === "noshow"
                      ? "e.g., Guest did not arrive and could not be reached"
                      : "e.g., Customer requested cancellation due to flight change"
                  }
                  className={`w-full p-3 rounded-xl border outline-none resize-none ${t.input}`}
                />
                <div
                  className={`flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t ${t.border}`}
                >
                  <button
                    type="button"
                    onClick={() => setActionMode(null)}
                    className={`h-9 px-4 rounded-xl border font-medium cursor-pointer ${t.outlineBtn}`}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className={`h-9 px-4 rounded-xl text-white font-semibold cursor-pointer ${
                      actionMode === "noshow"
                        ? "bg-orange-600 hover:bg-orange-700"
                        : "bg-rose-600 hover:bg-rose-700"
                    }`}
                  >
                    {actionMode === "decline"
                      ? "Confirm Decline"
                      : actionMode === "noshow"
                      ? "Confirm No-show"
                      : "Confirm Cancel"}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <div className={`rounded-2xl border p-4 space-y-3 ${t.cardInset}`}>
                  <div>
                    <p className={`text-sm font-bold ${t.heading}`}>{booking.itemTitle}</p>
                    <p className={`mt-0.5 ${t.muted}`}>{booking.itemSub}</p>
                  </div>

                  <div
                    className={`grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t ${t.border}`}
                  >
                    <div>
                      <p className={`text-[10px] uppercase tracking-wider ${t.muted}`}>
                        Amount
                      </p>
                      <p className={`font-mono-code text-sm font-bold mt-0.5 ${t.heading}`}>
                        ${booking.total.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className={`text-[10px] uppercase tracking-wider ${t.muted}`}>
                        Paid
                      </p>
                      <p className="font-mono-code text-sm font-bold mt-0.5 text-emerald-700 dark:text-emerald-300">
                        ${booking.paid.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className={`text-[10px] uppercase tracking-wider ${t.muted}`}>
                        Balance due
                      </p>
                      <p
                        className={`font-mono-code text-sm font-bold mt-0.5 ${
                          booking.balance > 0
                            ? "text-rose-600 dark:text-rose-300"
                            : t.heading
                        }`}
                      >
                        ${booking.balance.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className={`text-[10px] uppercase tracking-wider ${t.muted}`}>
                        Payment
                      </p>
                      <span
                        className={`mt-1 inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${getPaymentBadgeClass(
                          booking.payment,
                          isDark
                        )}`}
                      >
                        {booking.payment}
                      </span>
                    </div>
                  </div>

                  <div
                    className={`grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3 border-t ${t.border}`}
                  >
                    <div>
                      <p className={`text-[11px] ${t.muted}`}>Guest</p>
                      <p className={`font-semibold mt-0.5 ${t.heading}`}>{booking.guest}</p>
                      {(booking.phone || booking.email) && (
                        <p className={`mt-0.5 break-all ${t.muted}`}>
                          {booking.phone || booking.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <p className={`text-[11px] ${t.muted}`}>Schedule</p>
                      <p className={`font-mono-code font-semibold mt-0.5 ${t.heading}`}>
                        {isRoom
                          ? `${booking.date} → ${booking.endDate}`
                          : `${booking.date || "Today"} · ${booking.time || "--:--"}`}
                      </p>
                      <p className={`mt-0.5 inline-flex items-center gap-1 ${t.muted}`}>
                        <Users className="w-3 h-3" />
                        {booking.guestsCount} guest{booking.guestsCount === 1 ? "" : "s"}
                        {isRoom ? ` · ${booking.nights} nights` : ""}
                      </p>
                    </div>
                  </div>

                  {booking.request && (
                    <div className={`pt-3 border-t flex items-start gap-2 ${t.border}`}>
                      <MessageSquareText
                        className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${t.accentText}`}
                      />
                      <p className={t.bodyText}>
                        <strong>Request:</strong> {booking.request}
                      </p>
                    </div>
                  )}

                  {booking.notes && (
                    <div className={`pt-1 ${t.muted}`}>
                      <strong>Notes:</strong> {booking.notes}
                    </div>
                  )}
                </div>

                {(onOpenGuestHistory || onGoToBilling) && (
                  <div className="flex flex-wrap items-center gap-2">
                    {isRoom && onOpenGuestHistory && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenGuestHistory(getGuestKey(booking.raw));
                        }}
                        className={`h-8 px-3 rounded-lg border font-medium cursor-pointer ${t.outlineBtn}`}
                      >
                        Guest Profile
                      </button>
                    )}
                    {onGoToBilling && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onGoToBilling(booking);
                        }}
                        className={`h-8 px-3 rounded-lg border font-medium cursor-pointer ${t.outlineBtn}`}
                      >
                        Pay now →
                      </button>
                    )}
                  </div>
                )}

                <div
                  className={`flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t ${t.border}`}
                >
                  <div className="flex flex-wrap items-center gap-1.5">
                    {canModifyOrCancel && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActionMode("modify")}
                          className={`h-9 px-3 rounded-xl border font-semibold inline-flex items-center gap-1.5 cursor-pointer ${t.outlineBtn}`}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Modify
                        </button>
                        <button
                          type="button"
                          onClick={() => setActionMode("cancel")}
                          className={`h-9 px-3 rounded-xl border font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                            isDark
                              ? "border-rose-400/35 text-rose-300 hover:bg-rose-500/15"
                              : "border-rose-200 text-rose-700 hover:bg-rose-50"
                          }`}
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancel
                        </button>
                      </>
                    )}
                    {canMarkNoShow && (
                      <button
                        type="button"
                        onClick={() => setActionMode("noshow")}
                        className={`h-9 px-3 rounded-xl border font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                          isDark
                            ? "border-orange-400/35 text-orange-300 hover:bg-orange-500/15"
                            : "border-orange-200 text-orange-700 hover:bg-orange-50"
                        }`}
                      >
                        <UserX className="w-3.5 h-3.5" />
                        No-show
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    {booking.status === "Pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() => setActionMode("decline")}
                          className={`flex-1 sm:flex-initial h-9 px-3.5 rounded-xl border font-semibold cursor-pointer ${
                            isDark
                              ? "border-rose-400/35 text-rose-300 hover:bg-rose-500/15"
                              : "border-rose-200 text-rose-700 hover:bg-rose-50"
                          }`}
                        >
                          Decline
                        </button>
                        <button
                          type="button"
                          onClick={() => onApprove(booking)}
                          className={`flex-1 sm:flex-initial h-9 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Approve
                        </button>
                      </>
                    )}

                    {isRoom && booking.status === "Approved" && onCheckIn && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onCheckIn(booking.raw);
                        }}
                        className={`w-full sm:w-auto h-9 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                      >
                        <LogIn className="w-3.5 h-3.5" />
                        Check in
                      </button>
                    )}

                    {isRoom && booking.status === "Checked-In" && onCheckOut && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onCheckOut(booking.id);
                        }}
                        className={`w-full sm:w-auto h-9 px-4 rounded-xl font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                          isDark
                            ? "bg-white/15 hover:bg-white/25 text-white"
                            : "bg-[#102A34] hover:bg-[#193C49] text-white"
                        }`}
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Check out
                      </button>
                    )}

                    {!isRoom && booking.status === "Approved" && (
                      <button
                        type="button"
                        onClick={() => onServiceTransition(booking, "In Progress")}
                        className={`w-full sm:w-auto h-9 px-4 rounded-xl inline-flex items-center justify-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                      >
                        <Play className="w-3.5 h-3.5" />
                        Start service
                      </button>
                    )}

                    {!isRoom && booking.status === "In Progress" && (
                      <button
                        type="button"
                        onClick={() => onServiceTransition(booking, "Completed")}
                        className="w-full sm:w-auto h-9 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Mark completed
                      </button>
                    )}
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {tab === "history" && (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {booking.history.map((entry) => (
              <div
                key={entry.id}
                className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 ${t.cardInset}`}
              >
                <div className="min-w-0">
                  <p className={`font-semibold ${t.heading}`}>{entry.action}</p>
                  {entry.old_status && (
                    <p
                      className={`mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium ${t.muted}`}
                    >
                      <span>{entry.old_status}</span>
                      <ArrowRight className="w-3 h-3" />
                      <span className={t.heading}>{entry.new_status}</span>
                    </p>
                  )}
                  {entry.reason && <p className={`mt-1 ${t.subText}`}>{entry.reason}</p>}
                  <p className={`mt-1 text-[11px] inline-flex items-center gap-1 ${t.muted}`}>
                    <Clock className="w-3 h-3" />
                    {entry.changed_by} · {entry.created_at}
                  </p>
                </div>
                <span
                  className={`self-start shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusPillClass(
                    entry.new_status,
                    isDark
                  )}`}
                >
                  {entry.new_status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </ModalWrapper>
  );
}