'use client';

/**
 * Compact control cluster for switching currency (USD/KHR),
 * language (EN/KH/ZH/JA/KO/FR), and light/dark theme.
 *
 * Key Fixes Applied:
 *  1. Switched outside-click listener from `mousedown` to `pointerdown` for reliable mobile touch closing.
 *  2. Added `whitespace-nowrap` to prevent currency/language button text wrapping on narrow screens.
 */

import React, { useState, useEffect, useRef } from 'react';
import { Check, ChevronDown, Globe, Moon, Sun } from 'lucide-react';
import { LANGUAGES } from '../../data/translations';
import { Tooltip } from './UIPrimitives';

export function LanguageAndThemeBar({ lang, setLang, isDark, setIsDark, currency, setCurrency, large = false }) {
  const [langOpen, setLangOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const onOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('pointerdown', onOutside);
    return () => document.removeEventListener('pointerdown', onOutside);
  }, []);

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];
  const btnH = large ? 'h-10' : 'h-9';
  const sqSize = large ? 'w-10 h-10' : 'w-9 h-9';
  const radius = large ? 'rounded-full' : 'rounded-xl';

  return (
    <div className={`flex items-center ${large ? 'gap-2' : 'gap-1.5'}`}>
      <Tooltip label="Change Currency" position="bottom">
        <button
          type="button"
          onClick={() => setCurrency(currency === 'USD' ? 'KHR' : 'USD')}
          aria-label="Change Currency"
          className={`${btnH} px-3 ${radius} border text-xs font-mono-code font-bold whitespace-nowrap cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
            isDark ? 'bg-[#111c21]/90 border-white/15 text-slate-200 hover:border-[#C89B4B]' : 'bg-white/90 border-[#DCD5C9] text-[#182026] hover:border-[#C89B4B]'
          }`}
        >
          {currency === 'USD' ? '$ USD' : '៛ KHR'}
        </button>
      </Tooltip>

      <div ref={dropdownRef} className="relative">
        <Tooltip label="Change Language" position="bottom">
          <button
            type="button"
            onClick={() => setLangOpen((o) => !o)}
            aria-label="Change Language"
            className={`${btnH} px-3 ${radius} border text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
              isDark ? 'bg-[#111c21]/90 border-white/15 text-slate-200 hover:border-[#C89B4B]' : 'bg-white/90 border-[#DCD5C9] text-[#182026] hover:border-[#C89B4B]'
            }`}
          >
            <Globe className="w-3.5 h-3.5 text-[#C89B4B]" />
            <span>{currentLang.short}</span>
            <ChevronDown className={`w-3.5 h-3.5 opacity-65 transition-transform duration-200 ${langOpen ? 'rotate-180' : ''}`} />
          </button>
        </Tooltip>

        {langOpen && (
          <div
            className={`absolute right-0 mt-2 w-44 rounded-2xl border shadow-2xl z-50 p-1.5 overflow-hidden ${
              isDark ? 'bg-[#111c21] border-white/15 text-slate-100' : 'bg-white border-[#E5DFD5] text-[#182026]'
            }`}
          >
            {LANGUAGES.map((item) => {
              const active = item.code === currentLang.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => {
                    setLang(item.code);
                    setLangOpen(false);
                  }}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-medium flex items-center justify-between cursor-pointer transition-colors ${
                    active
                      ? isDark
                        ? 'bg-[#C89B4B]/20 text-[#E5C17B] font-bold'
                        : 'bg-[#FAF8F5] text-[#102A34] font-bold'
                      : isDark
                      ? 'hover:bg-white/[0.06] text-slate-200'
                      : 'hover:bg-[#FAF8F5] text-[#182026]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono-code text-[11px] font-bold text-[#C89B4B] w-6 text-left">{item.short}</span>
                    <span>{item.label}</span>
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[#C89B4B]" />}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Tooltip label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'} position="bottom">
        <button
          type="button"
          onClick={() => setIsDark(!isDark)}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className={`${sqSize} ${radius} border flex items-center justify-center cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a96e]/60 ${
            isDark ? 'bg-[#111c21]/90 border-white/15 text-amber-300 hover:border-[#C89B4B]' : 'bg-white/90 border-[#DCD5C9] text-[#102A34] hover:border-[#C89B4B]'
          }`}
        >
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </Tooltip>
    </div>
  );
}
