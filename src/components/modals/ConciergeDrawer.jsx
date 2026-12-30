"use client";

/**
 * src/components/modals/ConciergeDrawer.jsx
 * --------------------------------------------------------------------------
 * Real MySQL-backed Guest Concierge Chat Drawer.
 * - Requires authentication so messages are safely scoped to the guest's account.
 * - Loads full conversation history from GET /api/chat/messages on open.
 * - Polls every 4 seconds while open so Front Desk replies appear live.
 * - Sends new messages via POST /api/chat/messages and notifies Admin/Owner.
 * --------------------------------------------------------------------------
 */

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Loader2, Lock, MessageCircle, Send, X } from "lucide-react";
import { chatApi } from "../../lib/api";

function formatMsgTime(iso) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function ConciergeDrawer({
  isOpen,
  onClose,
  isDark,
  currentUser,
  onRequireAuth,
}) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  const loadMessages = useCallback(
    async (silent = false) => {
      if (!currentUser) return;
      if (!silent) setLoading(true);
      try {
        const res = await chatApi.getMessages();
        if (Array.isArray(res?.data)) {
          setMessages(res.data);
          setError("");
        }
      } catch (err) {
        if (!silent) setError(err.message || "Unable to load messages.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [currentUser]
  );

  // Initial load + 4-second polling while drawer is open
  useEffect(() => {
    if (!isOpen || !currentUser) return;
    loadMessages(false);
    const interval = setInterval(() => loadMessages(true), 4000);
    return () => clearInterval(interval);
  }, [isOpen, currentUser, loadMessages]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, isOpen]);

  if (!isOpen) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending || !currentUser) return;

    setSending(true);
    setError("");
    try {
      const res = await chatApi.sendMessage(text);
      if (res?.data) {
        setMessages((prev) => [...prev, res.data]);
      } else {
        await loadMessages(true);
      }
      setInput("");
    } catch (err) {
      setError(err.message || "Failed to send message.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-black/45 backdrop-blur-xs">
      <div
        className={`w-full max-w-md h-full flex flex-col shadow-2xl border-l transition-colors ${
          isDark
            ? "bg-[#0e181d] border-white/10 text-slate-100"
            : "bg-[#FAF8F5] border-[#102A34]/10 text-[#182026]"
        }`}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-[#102A34] text-white flex items-center justify-between border-b border-[#C89B4B]/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#C89B4B]/20 border border-[#C89B4B]/40 flex items-center justify-center">
              <MessageCircle className="w-4 h-4 text-[#E5C17B]" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-wide">
                Concierge Live Chat
              </h3>
              <p className="text-[11px] text-slate-300">
                Direct line to Front Desk &amp; Resort Team
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="p-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        {!currentUser ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-base font-bold">Sign in to start chatting</h4>
              <p className="text-xs opacity-70 mt-1 max-w-xs">
                Your conversation with our Front Desk is saved securely to your
                Sea Breeze account.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onRequireAuth?.();
              }}
              className="px-5 py-2.5 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold cursor-pointer transition-colors"
            >
              Sign In / Create Account
            </button>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading && messages.length === 0 ? (
                <div className="h-full flex items-center justify-center opacity-60 text-xs gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading conversation...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-6 opacity-70">
                  <p className="text-sm font-semibold">
                    Welcome, {currentUser.name}
                  </p>
                  <p className="text-xs mt-1">
                    Ask our Front Desk about suites, airport transfers, dining,
                    or special requests.
                  </p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMine = msg.sender_role === "guest";
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isMine ? "items-end" : "items-start"
                      }`}
                    >
                      <span className="text-[10px] opacity-60 mb-1 px-1">
                        {isMine ? "You" : msg.sender_name || "Front Desk"} ·{" "}
                        {formatMsgTime(msg.created_at)}
                      </span>
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed whitespace-pre-wrap ${
                          isMine
                            ? "bg-[#102A34] text-white rounded-br-sm"
                            : isDark
                              ? "bg-white/10 text-slate-100 rounded-bl-sm"
                              : "bg-white text-[#182026] border border-black/10 rounded-bl-sm"
                        }`}
                      >
                        {msg.message}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={bottomRef} />
            </div>

            {error && (
              <div className="px-4 py-2 text-[11px] text-red-500 bg-red-500/10">
                {error}
              </div>
            )}

            {/* Composer */}
            <form
              onSubmit={handleSend}
              className={`p-3 border-t flex items-center gap-2 ${
                isDark ? "border-white/10 bg-[#0b1215]" : "border-black/10 bg-white"
              }`}
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message to Front Desk..."
                disabled={sending}
                className={`flex-1 h-10 px-3.5 rounded-xl text-xs outline-none border ${
                  isDark
                    ? "bg-white/5 border-white/10 text-white placeholder:text-slate-400"
                    : "bg-[#FAF8F5] border-black/10 text-[#182026] placeholder:text-slate-500"
                }`}
              />
              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="h-10 px-4 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] disabled:opacity-50 text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {sending ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Send</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}