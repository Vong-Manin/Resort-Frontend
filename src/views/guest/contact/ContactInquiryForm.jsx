'use client';

import React, { useState } from 'react';
import { ArrowRight, Calendar, Check } from 'lucide-react';
import { INQUIRY_TOPICS } from './contactData';
import { ContactReveal } from './ContactReveal';

/**
 * Isolated Smart Inquiry Form with topic pills and optional phone/arrival date.
 * Keeps keystroke re-renders isolated from the rest of the Contact page.
 */
export function ContactInquiryForm({ isDark, onToast, onSubmitInquiry }) {
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgb(15,23,42,0.04)]';

  const inputClass = isDark
    ? 'w-full rounded-xl border border-white/12 bg-[#0b1215] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C89B4B] transition-colors'
    : 'w-full rounded-xl border border-[#E2DBD0] bg-[#FAF8F5] px-4 py-3 text-sm text-[#182026] placeholder:text-slate-400 focus:outline-none focus:border-[#C89B4B] focus:bg-white transition-colors';

  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      onToast?.('Please complete your name, email, and message.');
      return;
    }

    const metaParts = [`[${topic}]`];
    if (phone.trim()) metaParts.push(`Phone: ${phone.trim()}`);
    if (preferredDate) metaParts.push(`Preferred Date: ${preferredDate}`);

    const fullMessage = `${metaParts.join(' · ')} — ${message.trim()}`;

    onSubmitInquiry?.({
      name: name.trim(),
      email: email.trim(),
      message: fullMessage,
    });

    setSubmitted(true);
    onToast?.('Inquiry sent! Our Kep Bay Front Desk will respond shortly.');
    setName('');
    setEmail('');
    setPhone('');
    setPreferredDate('');
    setMessage('');
  };

  return (
    <ContactReveal direction="right" delay={120} className="lg:col-span-7">
      <div
        className={`p-5 sm:p-7 lg:p-9 rounded-3xl border space-y-5 sm:space-y-6 ${surfaceCard}`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C89B4B]">
              Direct to Front Desk
            </div>
            <h2 className="font-luxury text-2xl sm:text-4xl font-normal">
              Send an Inquiry
            </h2>
            <p className={`text-sm ${mutedText}`}>
              Our Kep Bay concierge team typically responds within 30 minutes.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Desk Online
          </span>
        </div>

        {submitted ? (
          <div
            className={`p-6 sm:p-8 rounded-2xl border text-center space-y-4 ${
              isDark
                ? 'bg-[#0b1215] border-[#C89B4B]/40'
                : 'bg-[#FAF8F5] border-[#C89B4B]/40'
            }`}
          >
            <div className="w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
              <Check className="w-6 h-6" />
            </div>
            <h3 className="font-luxury text-xl sm:text-2xl font-normal">
              Thank you — your message is with our Front Desk.
            </h3>
            <p className={`text-sm max-w-md mx-auto ${mutedText}`}>
              A host from Kep Bay Desk will reply to your email shortly with tailored
              details for your request.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="w-full sm:w-auto h-10 px-5 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
            >
              Send Another Inquiry
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
            {/* Topic Selector Pills */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-75">
                Inquiry Topic
              </label>
              <div className="flex flex-wrap gap-2">
                {INQUIRY_TOPICS.map((item) => {
                  const active = topic === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setTopic(item)}
                      className={`px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs font-semibold border cursor-pointer transition-all duration-200 ${
                        active
                          ? 'bg-[#C89B4B] border-[#C89B4B] text-[#091217] shadow-sm'
                          : isDark
                            ? 'border-white/15 text-slate-300 hover:border-[#C89B4B]/60'
                            : 'bg-[#FAF8F5] border-[#E2DBD0] text-[#4A5560] hover:border-[#C89B4B]'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-75">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Sokha Mean"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-75">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-75">
                  Phone / WhatsApp (Optional)
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+855 12 345 678"
                  className={inputClass}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-75 inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#C89B4B]" />
                  Preferred Arrival Date (Optional)
                </label>
                <input
                  type="date"
                  value={preferredDate}
                  onChange={(e) => setPreferredDate(e.target.value)}
                  className={`${inputClass} font-mono-code`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-[0.16em] opacity-75">
                Message / Special Request *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us your preferred suite, airport transfer flight details, dining notes, or celebration plans..."
                className={`${inputClass} resize-none`}
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pt-1">
              <p className={`text-xs ${mutedText}`}>
                Your inquiry routes directly into our live Front Desk queue.
              </p>
              <button
                type="submit"
                className="group w-full sm:w-auto h-12 px-7 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 hover:shadow-[0_12px_28px_rgba(200,155,75,0.35)] shrink-0"
              >
                Send Message
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </button>
            </div>
          </form>
        )}
      </div>
    </ContactReveal>
  );
}
