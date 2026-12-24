'use client';

import React from 'react';
import { Clock } from 'lucide-react';
import { formatMoney, resolveImg } from '../../../utils/helpers';
import { RestaurantReveal } from './RestaurantReveal';

/**
 * Individual dining or cocktail experience card with staggered scroll reveal.
 */
export function RestaurantCard({
  item,
  index,
  isDark,
  currency,
  onOpenService,
}) {
  const imgSrc = resolveImg(item.image);

  return (
    <RestaurantReveal delay={(index % 3) * 100} className="h-full">
      <article
        onClick={() => onOpenService?.(item)}
        className={`group h-full cursor-pointer rounded-3xl border overflow-hidden flex flex-col transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 ${
          isDark
            ? 'bg-[#111c21] border-white/[0.09] hover:border-[#C89B4B]/60 hover:shadow-[0_20px_48px_rgba(0,0,0,0.45)]'
            : 'bg-white border-stone-200/85 shadow-[0_10px_30px_rgb(15,23,42,0.05)] hover:shadow-[0_20px_44px_rgb(15,23,42,0.11)] hover:border-[#102A34]/35'
        }`}
      >
        {/* Dish / Drink Image */}
        <div className="relative h-44 sm:h-48 overflow-hidden bg-stone-100 dark:bg-[#0b1215]">
          {imgSrc && (
            <img
              src={imgSrc}
              alt={item.name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#C89B4B] text-[#091217] text-[10px] font-bold uppercase tracking-wider shadow">
            {item.category || 'DINING'}
          </span>
        </div>

        {/* Details & Reserve CTA */}
        <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs opacity-70">
              <Clock className="w-3.5 h-3.5 text-[#C89B4B] shrink-0" />
              <span>{item.duration || '90 min'} · Available Daily</span>
            </div>
            <h3 className="font-luxury text-xl sm:text-2xl font-normal tracking-tight leading-snug group-hover:text-[#9a6f1d] dark:group-hover:text-[#E5C17B] transition-colors">
              {item.name}
            </h3>
            <p className="text-xs sm:text-sm opacity-75 leading-relaxed line-clamp-3">
              {item.description}
            </p>
          </div>

          <div className="pt-3.5 border-t border-stone-200/75 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono-code text-base font-bold text-[#9a6f1d] dark:text-[#E5C17B]">
              {formatMoney(item.price, currency)}
            </span>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenService?.(item);
              }}
              className="group/btn h-9 px-3.5 rounded-xl bg-[#102A34] hover:bg-[#19404F] text-[#F1D399] dark:bg-[#C89B4B] dark:hover:bg-[#d6aa5b] dark:text-[#091217] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Reserve</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover/btn:translate-x-0.5"
              >
                →
              </span>
            </button>
          </div>
        </div>
      </article>
    </RestaurantReveal>
  );
}
