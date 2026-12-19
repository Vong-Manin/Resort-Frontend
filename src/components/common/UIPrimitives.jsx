'use client';

/**
 * Reusable UI building blocks shared across the guest site and portals:
 *   - Tooltip, StyledSelect, LuxuryTierBadge, StatusBadge
 *   - KhmerPkaChanBackdrop, KhmerDivider (subtle Khmer motifs)
 *   - PageHeroBanner, RevealOnScroll, CategoryCarouselRow
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Sparkles,
  Tag,
} from 'lucide-react';

export function Tooltip({ label, children, position = 'top', align = 'center' }) {
  const posClass = position === 'bottom' ? 'top-full mt-2' : 'bottom-full mb-2';
  const alignClass =
    align === 'right'
      ? 'right-0'
      : align === 'left'
      ? 'left-0'
      : 'left-1/2 -translate-x-1/2';

  return (
    <span className="relative inline-flex group/tip">
      {children}
      <span
        role="tooltip"
        className={`absolute ${posClass} ${alignClass} z-50 bg-[#0b1215]/95 text-white text-xs font-medium px-2.5 py-1.5 rounded-lg shadow-lg border border-white/10 whitespace-nowrap pointer-events-none opacity-0 scale-95 group-hover/tip:opacity-100 group-hover/tip:scale-100 transition-all duration-200`}
      >
        {label}
      </span>
    </span>
  );
}

export function KhmerPkaChanBackdrop({ tone = 'sandstone' }) {
  const patternId = `pka-chan-${tone}`;
  const toneClass =
    tone === 'gold'
      ? 'text-[#d4b475] opacity-[0.035]'
      : 'text-[#8c7355] opacity-[0.045]';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute inset-0 overflow-hidden [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)] ${toneClass}`}
    >
      <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id={patternId} width="64" height="64" patternUnits="userSpaceOnUse">
            <path
              d="M32 0 L64 32 L32 64 L0 32 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <path
              d="M32 10 Q38 22 32 32 Q26 22 32 10 Z M54 32 Q42 38 32 32 Q42 26 54 32 Z M32 54 Q26 42 32 32 Q38 42 32 54 Z M10 32 Q22 26 32 32 Q22 38 10 32 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <path
              d="M16 16 L24 24 M48 16 L40 24 M48 48 L40 40 M16 48 L24 40"
              fill="none"
              stroke="currentColor"
              strokeWidth="0.6"
            />
            <circle cx="32" cy="32" r="2.2" fill="none" stroke="currentColor" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}

export function KhmerDivider() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center gap-4 py-1 select-none">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#c9a96e]/30 to-[#c9a96e]/55" />
      <svg
        width="14"
        height="14"
        viewBox="0 0 16 16"
        fill="none"
        className="w-3.5 h-3.5 text-[#c9a96e]/80 shrink-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M8 1 Q10.2 5.2 8 8 Q5.8 5.2 8 1 Z M15 8 Q10.8 10.2 8 8 Q10.8 5.8 15 8 Z M8 15 Q5.8 10.8 8 8 Q10.2 10.8 8 15 Z M1 8 Q5.2 5.8 8 8 Q5.2 10.2 1 8 Z"
          stroke="currentColor"
          strokeWidth="0.9"
          strokeLinejoin="round"
        />
        <circle cx="8" cy="8" r="1" fill="currentColor" />
      </svg>
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#c9a96e]/30 to-[#c9a96e]/55" />
    </div>
  );
}

export function StyledSelect({ value, onChange, children, isDark, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <select
        value={value}
        onChange={onChange}
        className={`w-full h-11 pl-3.5 pr-10 rounded-xl border text-sm font-medium appearance-none outline-none focus:ring-2 focus:ring-[#C89B4B]/40 cursor-pointer ${
          isDark ? 'bg-[#0b1215] border-white/15 text-slate-100' : 'bg-white border-[#DCD5C9] text-[#182026]'
        }`}
      >
        {children}
      </select>
      <ChevronDown className="w-4 h-4 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 opacity-65" />
    </div>
  );
}

export function LuxuryTierBadge({ tier, label }) {
  if (tier === 'vip') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gradient-to-r from-[#D4AF72] to-[#B88940] text-[#091217] shadow-md">
        <Crown className="w-3 h-3" /> {label}
      </span>
    );
  }
  if (tier === 'suite') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#102A34]/90 text-[#F1D399] border border-[#D4AF72]/40 backdrop-blur-md">
        <Sparkles className="w-3 h-3" /> {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-700/90 text-emerald-50 backdrop-blur-md">
      <Tag className="w-3 h-3" /> {label}
    </span>
  );
}

export function StatusBadge({ status, isDark = true }) {
  const map = {
    Paid: isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' : 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Clean: isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' : 'bg-emerald-50 text-emerald-800 border-emerald-200',
    'On Duty': isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' : 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Completed: isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' : 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Resolved: isDark ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' : 'bg-emerald-50 text-emerald-800 border-emerald-200',
    Confirmed: isDark ? 'bg-indigo-500/15 text-indigo-300 border-indigo-400/30' : 'bg-indigo-50 text-indigo-800 border-indigo-200',
    'Checked-In': isDark ? 'bg-sky-500/15 text-sky-300 border-sky-400/30' : 'bg-sky-50 text-sky-800 border-sky-200',
    Occupied: isDark ? 'bg-sky-500/15 text-sky-300 border-sky-400/30' : 'bg-sky-50 text-sky-800 border-sky-200',
    Scheduled: isDark ? 'bg-sky-500/15 text-sky-300 border-sky-400/30' : 'bg-sky-50 text-sky-800 border-sky-200',
    Upcoming: isDark ? 'bg-sky-500/15 text-sky-300 border-sky-400/30' : 'bg-sky-50 text-sky-800 border-sky-200',
    'In Progress': isDark ? 'bg-violet-500/15 text-violet-300 border-violet-400/30' : 'bg-violet-50 text-violet-800 border-violet-200',
    Pending: isDark ? 'bg-amber-500/15 text-amber-300 border-amber-400/30' : 'bg-amber-50 text-amber-800 border-amber-200',
    Dirty: isDark ? 'bg-amber-500/15 text-amber-300 border-amber-400/30' : 'bg-amber-50 text-amber-800 border-amber-200',
    'On Break': isDark ? 'bg-amber-500/15 text-amber-300 border-amber-400/30' : 'bg-amber-50 text-amber-800 border-amber-200',
    Open: isDark ? 'bg-amber-500/15 text-amber-300 border-amber-400/30' : 'bg-amber-50 text-amber-800 border-amber-200',
    Maintenance: isDark ? 'bg-rose-500/15 text-rose-300 border-rose-400/30' : 'bg-rose-50 text-rose-800 border-rose-200',
    Cancelled: isDark ? 'bg-rose-500/15 text-rose-300 border-rose-400/30' : 'bg-rose-50 text-rose-800 border-rose-200',
    Urgent: isDark ? 'bg-rose-500/15 text-rose-300 border-rose-400/30' : 'bg-rose-50 text-rose-800 border-rose-200',
    'Checked-Out': isDark ? 'bg-slate-500/20 text-slate-300 border-slate-400/30' : 'bg-slate-100 text-slate-700 border-slate-300',
  };
  const dotColor = ['Paid', 'Clean', 'On Duty', 'Completed', 'Resolved'].includes(status)
    ? 'bg-emerald-400'
    : ['Confirmed'].includes(status)
    ? 'bg-indigo-400'
    : ['Checked-In', 'Occupied', 'Scheduled', 'Upcoming'].includes(status)
    ? 'bg-sky-400'
    : ['In Progress'].includes(status)
    ? 'bg-violet-400'
    : ['Maintenance', 'Cancelled', 'Urgent'].includes(status)
    ? 'bg-rose-400'
    : 'bg-amber-400';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border whitespace-nowrap ${map[status] || map['Checked-Out']}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {status}
    </span>
  );
}


export function PageHeroBanner({ eyebrow, title, subtitle, image }) {
  return (
    <section className="relative h-64 sm:h-72 overflow-hidden flex items-end">
      <img src={image} alt={title} className="absolute inset-0 w-full h-full object-cover animate-ken-burns" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#091217]/90 via-[#091217]/50 to-[#091217]/20" />
      <div className="relative z-10 max-w-[1280px] w-full mx-auto px-6 lg:px-8 pb-9 text-white">
        <span className="text-xs font-bold uppercase tracking-[0.22em] text-[#E5C17B]">{eyebrow}</span>
        <h1 className="font-luxury text-4xl sm:text-5xl font-semibold mt-1">{title}</h1>
        <p className="text-sm sm:text-base text-slate-200 max-w-2xl mt-2">{subtitle}</p>
      </div>
    </section>
  );
}

export function RevealOnScroll({ children, delay = 0, className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      className={`transition-all duration-700 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function CategoryCarouselRow({ id, eyebrow, title, isDark, children }) {
  const ref = useRef(null);
  const [canL, setCanL] = useState(false);
  const [canR, setCanR] = useState(true);

  const sync = () => {
    const el = ref.current;
    if (!el) return;
    setCanL(el.scrollLeft > 8);
    setCanR(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  };

  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, []);

  const scrollByDir = (dir) => {
    const el = ref.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.min(400, el.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <section id={id} className="space-y-2 scroll-mt-24">
      <div>
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#C89B4B]">{eyebrow}</span>
        <h2 className="font-luxury text-3xl sm:text-4xl font-semibold mt-0.5">{title}</h2>
      </div>
      <div className="relative group/row">
        {canL && (
          <button
            type="button"
            onClick={() => scrollByDir(-1)}
            aria-label="Scroll Left"
            className={`hidden sm:flex absolute -left-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full border shadow-xl items-center justify-center cursor-pointer transition-all hover:scale-105 ${
              isDark ? 'bg-[#111c21]/95 border-white/15 text-white hover:bg-[#C89B4B] hover:text-[#091217]' : 'bg-white border-[#DCD5C9] text-[#102A34] hover:bg-[#102A34] hover:text-white'
            }`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        <div
          ref={ref}
          onScroll={sync}
          className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory py-6 px-3 -mx-3"
        >
          {React.Children.toArray(children).map((child, idx) => (
            <div key={idx} className="snap-start shrink-0 w-[86%] sm:w-[46%] lg:w-[31.5%]">{child}</div>
          ))}
        </div>
        {canR && (
          <button
            type="button"
            onClick={() => scrollByDir(1)}
            aria-label="Scroll Right"
            className={`hidden sm:flex absolute -right-4 top-1/2 -translate-y-1/2 z-30 w-11 h-11 rounded-full border shadow-xl items-center justify-center cursor-pointer transition-all hover:scale-105 ${
              isDark ? 'bg-[#111c21]/95 border-white/15 text-white hover:bg-[#C89B4B] hover:text-[#091217]' : 'bg-white border-[#DCD5C9] text-[#102A34] hover:bg-[#102A34] hover:text-white'
            }`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        )}
      </div>
    </section>
  );
}

