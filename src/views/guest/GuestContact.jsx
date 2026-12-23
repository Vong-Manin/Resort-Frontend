'use client';

/**
 * Modern luxury editorial Contact page for Sea Breeze Resort (Kep Bay).
 * Features:
 *   1. Full-bleed Parallax Hero + overlapping frosted-glass response metrics strip
 *   2. Kep Bay Desk card (one-click copy with feedback + WhatsApp / Telegram chat)
 *   3. Smart Inquiry Form with topic pills, optional phone/dates, wired to Front Desk
 *   4. Department Directory (Concierge, Dining & Spa, Private Events)
 *   5. Live Embedded Google Map + Getting Here travel-time cards
 *   6. Smooth Pre-Arrival FAQ Accordion
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Car,
  Check,
  ChevronDown,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  Send,
  Sparkles,
  Users,
  Utensils,
} from 'lucide-react';

/* ==========================================================================
 * SCROLL REVEAL PRIMITIVE (Zero-dependency, GPU-accelerated)
 * ========================================================================== */
function Reveal({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 850,
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const hiddenTransform = {
    up: 'translate3d(0, 28px, 0)',
    left: 'translate3d(-28px, 0, 0)',
    right: 'translate3d(28px, 0, 0)',
    scale: 'scale(0.97)',
    none: 'none',
  }[direction];

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transitionProperty: 'opacity, transform',
        transitionDuration: `${duration}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
    >
      {children}
    </div>
  );
}

/* ==========================================================================
 * STATIC DATA
 * ========================================================================== */
const INQUIRY_TOPICS = [
  'Suite Reservation',
  'Airport Transfer',
  'Dining & Spa',
  'Private Events',
  'General Inquiry',
];

const DEPARTMENTS = [
  {
    icon: Phone,
    title: 'Reservations & Concierge',
    hours: 'Open 24/7',
    email: 'concierge@seabreezeresort.com',
    phone: '+855 36 882 900',
    desc: 'Room availability, tailor-made itineraries, private transfers, and express check-in assistance.',
  },
  {
    icon: Utensils,
    title: 'Coastal Dining & Spa',
    hours: 'Daily · 07:00 – 22:00',
    email: 'dining@seabreezeresort.com',
    phone: '+855 36 882 905',
    desc: 'Sunset beachfront tables, private lantern-lit crab tastings, dietary requests, and wellness rituals.',
  },
  {
    icon: Users,
    title: 'Weddings & Retreats',
    hours: 'Mon – Sun · 09:00 – 18:00',
    email: 'events@seabreezeresort.com',
    phone: '+855 36 882 910',
    desc: 'Full-sanctuary buyouts, intimate shoreline ceremonies, and executive coastal offsites.',
  },
];

const FAQS = [
  {
    q: 'What are the standard Check-In and Check-Out times?',
    a: 'Express Check-In begins at 14:00 and Check-Out is at 12:00 noon. Early check-in or late check-out can be arranged subject to suite availability—simply note your flight or arrival time in the inquiry form.',
  },
  {
    q: 'How do I arrange a private airport or Phnom Penh transfer?',
    a: 'Our concierge operates private chauffeured SUV transfers from Phnom Penh (approx. 2 hrs 30 mins), Sihanoukville International Airport (1 hr 35 mins), and Kampot (25 mins) with complimentary chilled towels and onboard Wi-Fi.',
  },
  {
    q: 'What is your cancellation and date-change policy?',
    a: 'Direct reservations enjoy complimentary date modifications or free cancellation up to 48 hours prior to arrival. Signed-in guests can also manage upcoming bookings directly from the My Stays portal.',
  },
  {
    q: 'Can the kitchen accommodate vegetarian, halal-friendly, or allergy requests?',
    a: 'Yes. Chef Bopha and our culinary team tailor menus around vegetarian, vegan, gluten-free, and allergy requirements using fresh daily Kep produce when notified before arrival.',
  },
  {
    q: 'Are children and extra beds welcome in the villas?',
    a: 'Families are warmly welcome. Select Ocean Villas and Coastal Residences support rollaway beds and baby cots on request at no extra charge for infants under 3.',
  },
];

const CONTACT_ITEMS = [
  {
    id: 'address',
    label: 'Address',
    value: 'Krabey Coastal Road, Kep, Cambodia',
    icon: MapPin,
    href: 'https://maps.google.com/?q=Kep+Bay+Cambodia',
    external: true,
  },
  {
    id: 'phone',
    label: 'Reservations & Desk',
    value: '+855 36 882 900',
    icon: Phone,
    href: 'tel:+85536882900',
    external: false,
  },
  {
    id: 'email',
    label: 'Concierge Email',
    value: 'concierge@seabreezeresort.com',
    icon: Mail,
    href: 'mailto:concierge@seabreezeresort.com',
    external: false,
  },
];

/* ==========================================================================
 * MAIN COMPONENT
 * ========================================================================== */
export function GuestContact({ isDark, onToast, onSubmitInquiry }) {
  const [heroReady, setHeroReady] = useState(false);
  const heroBgRef = useRef(null);

  const [copiedId, setCopiedId] = useState('');
  const [topic, setTopic] = useState(INQUIRY_TOPICS[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setHeroReady(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  // Zero-re-render GPU parallax on hero backdrop
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    let ticking = false;
    const updateParallax = () => {
      ticking = false;
      if (!heroBgRef.current) return;
      const y = Math.min(window.scrollY, 600);
      heroBgRef.current.style.transform = `translate3d(0, ${y * 0.2}px, 0) scale(${
        1.04 + y * 0.00012
      })`;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleCopy = async (id, text, label) => {
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopiedId(id);
    onToast?.(`${label} copied to clipboard.`);
    setTimeout(() => setCopiedId((prev) => (prev === id ? '' : prev)), 2000);
  };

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

  const surfaceCard = isDark
    ? 'bg-[#111c21] border-white/[0.08]'
    : 'bg-white border-stone-200/80 shadow-[0_12px_36px_rgb(15,23,42,0.04)]';

  const inputClass = isDark
    ? 'w-full rounded-xl border border-white/12 bg-[#0b1215] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#C89B4B] transition-colors'
    : 'w-full rounded-xl border border-[#E2DBD0] bg-[#FAF8F5] px-4 py-3 text-sm text-[#182026] placeholder:text-slate-400 focus:outline-none focus:border-[#C89B4B] focus:bg-white transition-colors';

  const mutedText = isDark ? 'text-slate-300' : 'text-[#4A5560]';

  return (
    <div className="pb-24">
      {/* ===================================================================
       * 1. CINEMATIC HERO + FLOATING RESPONSE STRIP
       * =================================================================== */}
      <section className="relative">
        <div className="relative min-h-[58vh] lg:min-h-[64vh] flex items-center overflow-hidden bg-[#091217]">
          <img
            ref={heroBgRef}
            src="https://images.unsplash.com/photo-1584132967334-10e028bd69f7?auto=format&fit=crop&w=2000&q=85"
            alt="Contact Sea Breeze Resort coastal lounge at twilight"
            className="absolute inset-0 w-full h-full object-cover will-change-transform"
            style={{
              transform: heroReady ? 'translate3d(0, 0, 0) scale(1.04)' : 'scale(1.12)',
              transition: 'transform 1600ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#091217]/85 via-[#091217]/55 to-[#091217]/35" />

          <div className="relative z-10 max-w-[1240px] w-full mx-auto px-6 lg:px-8 pt-28 pb-24 sm:pt-32 sm:pb-28 text-white space-y-5">
            <div
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#F1D399]"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady ? 'translateY(0)' : 'translateY(16px)',
                transition: 'opacity 800ms ease, transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Direct Concierge · Kep Bay
            </div>

            <h1
              className="font-luxury text-4xl sm:text-6xl font-normal leading-[1.08] max-w-2xl"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady ? 'translateY(0)' : 'translateY(24px)',
                transition:
                  'opacity 900ms ease 120ms, transform 1000ms cubic-bezier(0.22, 1, 0.36, 1) 120ms',
              }}
            >
              Contact <span className="italic text-[#F1D399]">Sea Breeze</span> Resort
            </h1>

            <p
              className="max-w-xl text-sm sm:text-base text-white/85 leading-relaxed font-light"
              style={{
                opacity: heroReady ? 1 : 0,
                transform: heroReady ? 'translateY(0)' : 'translateY(20px)',
                transition:
                  'opacity 900ms ease 240ms, transform 1000ms cubic-bezier(0.22, 1, 0.36, 1) 240ms',
              }}
            >
              Speak directly with our Kep Bay Front Desk for private transfers, custom coastal
              dining, or tailored villa stays—available day and night.
            </p>
          </div>
        </div>

        {/* Overlapping Frosted Highlights Bar */}
        <Reveal delay={180} className="relative z-20 max-w-[1240px] mx-auto px-6 lg:px-8 -mt-12">
          <div
            className={`grid grid-cols-2 lg:grid-cols-4 rounded-3xl border backdrop-blur-xl divide-y lg:divide-y-0 lg:divide-x ${
              isDark
                ? 'bg-[#111c21]/92 border-white/15 divide-white/10 shadow-[0_24px_60px_rgba(0,0,0,0.5)]'
                : 'bg-white/95 border-stone-200/90 divide-stone-200/80 shadow-[0_24px_60px_rgba(15,23,42,0.09)]'
            }`}
          >
            {[
              { label: 'Concierge Desk', value: '24 / 7 Live' },
              { label: 'Average Reply', value: '< 30 mins' },
              { label: 'Check-In / Out', value: '14:00 · 12:00' },
              { label: 'Direct Transfers', value: 'Phnom Penh & KOS' },
            ].map((item) => (
              <div key={item.label} className="px-5 py-5 text-center">
                <div className="font-luxury text-xl sm:text-2xl font-semibold text-[#C89B4B]">
                  {item.value}
                </div>
                <div className={`text-xs mt-1 font-medium ${mutedText}`}>{item.label}</div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ===================================================================
       * 2. MAIN CONTACT GRID (Kep Bay Desk + Smart Inquiry Form)
       * =================================================================== */}
      <section className="max-w-[1240px] mx-auto px-6 lg:px-8 pt-16 sm:pt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Kep Bay Desk & Instant Chat */}
          <Reveal direction="left" className="lg:col-span-5 space-y-6">
            <div className={`p-7 sm:p-8 rounded-3xl border space-y-6 ${surfaceCard}`}>
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C89B4B]">
                  Direct Hospitality Line
                </div>
                <h2 className="font-luxury text-3xl font-normal">Kep Bay Desk</h2>
                <p className={`text-sm leading-relaxed ${mutedText}`}>
                  Available 24/7 via phone, email, or instant concierge chat.
                </p>
              </div>

              <div className="space-y-3">
                {CONTACT_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const isCopied = copiedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`group p-4 rounded-2xl border flex items-center justify-between gap-3 transition-all duration-300 hover:border-[#C89B4B]/55 ${
                        isDark
                          ? 'bg-[#0b1215] border-white/10'
                          : 'bg-[#FAF8F5] border-[#EAE3D7]'
                      }`}
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#C89B4B]">
                            {item.label}
                          </div>
                          <a
                            href={item.href}
                            target={item.external ? '_blank' : undefined}
                            rel={item.external ? 'noopener noreferrer' : undefined}
                            className="block text-sm font-semibold mt-0.5 truncate hover:text-[#C89B4B] transition-colors"
                          >
                            {item.value}
                          </a>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCopy(item.id, item.value, item.label)}
                        className={`h-8 px-3 rounded-lg border text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-all ${
                          isCopied
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-600 dark:text-emerald-400'
                            : isDark
                              ? 'border-white/15 hover:bg-white/10'
                              : 'bg-white border-[#DCD5C9] hover:border-[#C89B4B]'
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 opacity-70" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Instant Messaging Quick Buttons */}
              <div className="pt-2 space-y-2.5">
                <div className="text-[11px] font-bold uppercase tracking-[0.2em] opacity-65">
                  Instant Messaging
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <a
                    href="https://wa.me/85536882900"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                  >
                    <MessageCircle className="w-4 h-4" /> WhatsApp
                  </a>
                  <a
                    href="https://t.me/seabreezeresort"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-11 px-4 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5"
                  >
                    <Send className="w-3.5 h-3.5" /> Telegram
                  </a>
                </div>
              </div>

              <div
                className={`p-4 rounded-2xl border flex items-center gap-3 text-xs ${
                  isDark
                    ? 'bg-white/[0.02] border-white/10 text-slate-300'
                    : 'bg-[#F4EFE6]/70 border-[#E5DFD5] text-[#4A5560]'
                }`}
              >
                <Clock className="w-4 h-4 text-[#C89B4B] shrink-0" />
                <span>
                  <strong className={isDark ? 'text-white' : 'text-[#182026]'}>
                    Front Desk Hours:
                  </strong>{' '}
                  Open 24 hours daily · Multilingual Khmer, English &amp; French hosts.
                </span>
              </div>
            </div>
          </Reveal>

          {/* RIGHT: Smart Inquiry Form */}
          <Reveal direction="right" delay={120} className="lg:col-span-7">
            <div className={`p-7 sm:p-9 rounded-3xl border space-y-6 ${surfaceCard}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#C89B4B]">
                    Direct to Front Desk
                  </div>
                  <h2 className="font-luxury text-3xl sm:text-4xl font-normal">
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
                  className={`p-8 rounded-2xl border text-center space-y-4 ${
                    isDark
                      ? 'bg-[#0b1215] border-[#C89B4B]/40'
                      : 'bg-[#FAF8F5] border-[#C89B4B]/40'
                  }`}
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#C89B4B]/15 text-[#C89B4B] mx-auto flex items-center justify-center">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="font-luxury text-2xl font-normal">
                    Thank you — your message is with our Front Desk.
                  </h3>
                  <p className={`text-sm max-w-md mx-auto ${mutedText}`}>
                    A host from Kep Bay Desk will reply to your email shortly with tailored
                    details for your request.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="h-10 px-5 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider cursor-pointer transition-colors"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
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
                            className={`px-3.5 py-2 rounded-full text-xs font-semibold border cursor-pointer transition-all duration-200 ${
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

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                    <p className={`text-xs ${mutedText}`}>
                      Your inquiry routes directly into our live Front Desk queue.
                    </p>
                    <button
                      type="submit"
                      className="group h-12 px-7 rounded-xl bg-[#C89B4B] hover:bg-[#d6aa5b] text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer transition-all duration-300 hover:shadow-[0_12px_28px_rgba(200,155,75,0.35)]"
                    >
                      Send Message
                      <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ===================================================================
       * 3. DEPARTMENT DIRECTORY
       * =================================================================== */}
      <section className="max-w-[1240px] mx-auto px-6 lg:px-8 pt-24 space-y-10">
        <Reveal className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
              Dedicated Teams
            </div>
            <h2 className="font-luxury text-3xl sm:text-5xl font-normal">
              Department Directory
            </h2>
          </div>
          <p className={`max-w-md text-sm ${mutedText}`}>
            Reach the right specialist directly for dining reservations, spa rituals, or
            private coastal gatherings.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DEPARTMENTS.map((dept, idx) => {
            const Icon = dept.icon;
            return (
              <Reveal key={dept.title} delay={idx * 120} className="h-full">
                <div
                  className={`group h-full p-6 rounded-3xl border flex flex-col justify-between space-y-5 transition-all duration-500 hover:-translate-y-1.5 hover:border-[#C89B4B]/55 ${surfaceCard}`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#C89B4B]/15 text-[#C89B4B] flex items-center justify-center transition-transform duration-500 group-hover:scale-110">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[11px] font-semibold px-3 py-1 rounded-full bg-[#C89B4B]/12 text-[#C89B4B]">
                        {dept.hours}
                      </span>
                    </div>
                    <h3 className="font-luxury text-2xl font-normal">{dept.title}</h3>
                    <p className={`text-sm leading-relaxed ${mutedText}`}>{dept.desc}</p>
                  </div>

                  <div className="pt-4 border-t border-slate-500/15 space-y-1 text-xs">
                    <a
                      href={`mailto:${dept.email}`}
                      className="block font-semibold hover:text-[#C89B4B] transition-colors truncate"
                    >
                      {dept.email}
                    </a>
                    <a
                      href={`tel:${dept.phone.replace(/\s+/g, '')}`}
                      className={`block font-mono-code ${mutedText} hover:text-[#C89B4B] transition-colors`}
                    >
                      {dept.phone}
                    </a>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* ===================================================================
       * 4. INTERACTIVE MAP & GETTING HERE
       * =================================================================== */}
      <section className="max-w-[1240px] mx-auto px-6 lg:px-8 pt-24">
        <Reveal direction="scale">
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 rounded-[32px] border overflow-hidden ${surfaceCard}`}
          >
            {/* Live Embedded Google Map */}
            <div className="lg:col-span-7 relative min-h-[340px] lg:min-h-[460px] bg-slate-900/10">
              <iframe
                title="Sea Breeze Resort Kep Bay Location Map"
                src="https://www.google.com/maps?q=Kep,+Cambodia&z=13&output=embed"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="w-full h-full min-h-[340px] lg:min-h-[460px] border-0"
              />
            </div>

            {/* Directions & Transfer Times */}
            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-between space-y-6">
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#C89B4B]">
                  <MapPin className="w-3.5 h-3.5" /> Location &amp; Transfers
                </div>
                <h2 className="font-luxury text-3xl sm:text-4xl font-normal leading-tight">
                  Finding Us Along Kep Bay
                </h2>
                <p className={`text-sm leading-relaxed ${mutedText}`}>
                  Krabey Coastal Road, Kep, Cambodia — directly overlooking the Gulf of
                  Thailand and Koh Tonsay.
                </p>
              </div>

              <div className="space-y-3">
                {[
                  { icon: Car, from: 'Phnom Penh', time: '2 hrs 30 mins' },
                  { icon: Plane, from: 'Sihanoukville Airport (KOS)', time: '1 hr 35 mins' },
                  { icon: Compass, from: 'Kampot Riverside', time: '25 mins' },
                ].map((r) => {
                  const Icon = r.icon;
                  return (
                    <div
                      key={r.from}
                      className={`px-4 py-3 rounded-2xl border flex items-center justify-between gap-3 text-sm ${
                        isDark
                          ? 'bg-[#0b1215] border-white/10'
                          : 'bg-[#FAF8F5] border-[#EAE3D7]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5 font-medium">
                        <Icon className="w-4 h-4 text-[#C89B4B]" />
                        {r.from}
                      </span>
                      <span className="font-mono-code text-xs font-bold text-[#C89B4B]">
                        {r.time}
                      </span>
                    </div>
                  );
                })}
              </div>

              <a
                href="https://maps.google.com/?q=Kep+Bay+Cambodia"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-12 px-6 rounded-xl bg-[#102A34] hover:bg-[#19404F] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] text-white dark:text-[#091217] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                Open in Google Maps <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </Reveal>
      </section>

      {/* ===================================================================
       * 5. PRE-ARRIVAL FAQS (Smooth Accordion)
       * =================================================================== */}
      <section className="max-w-[960px] mx-auto px-6 lg:px-8 pt-24 space-y-10">
        <Reveal className="text-center space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#C89B4B]">
            Quick Answers
          </div>
          <h2 className="font-luxury text-3xl sm:text-5xl font-normal">
            Pre-Arrival Questions
          </h2>
          <p className={`text-sm sm:text-base max-w-xl mx-auto ${mutedText}`}>
            Helpful details on arrivals, transfers, and coastal stay policies before you reach
            out.
          </p>
        </Reveal>

        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <Reveal key={item.q} delay={idx * 70}>
                <div
                  className={`rounded-2xl border overflow-hidden transition-colors duration-300 ${surfaceCard} ${
                    isOpen ? 'border-[#C89B4B]/60' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-luxury text-xl font-normal">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#C89B4B] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <div
                    className="grid transition-[grid-template-rows] duration-300 ease-out"
                    style={{ gridTemplateRows: isOpen ? '1fr' : '0fr' }}
                  >
                    <div className="overflow-hidden">
                      <p
                        className={`px-6 pb-5 text-sm leading-relaxed border-t border-slate-500/10 pt-3.5 ${mutedText}`}
                      >
                        {item.a}
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>
    </div>
  );
}