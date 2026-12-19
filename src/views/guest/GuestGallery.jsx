'use client';

/**
 * Masonry-style resort photography gallery with a click-to-zoom lightbox.
 */

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { HERO_SLIDES } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';

export function GuestGallery({ rooms, services, isDark }) {
  const [activeImg, setActiveImg] = useState(null);
  const photos = [
    ...HERO_SLIDES.map((h) => ({ url: h.url, title: h.title })),
    ...rooms.slice(0, 6).map((r) => ({ url: r.gallery[0].url, title: r.name })),
    ...services.slice(0, 3).map((s) => ({ url: s.image, title: s.name })),
  ];
  return (
    <div className="pb-20 space-y-10">
      <PageHeroBanner eyebrow="Visual Archive" title="Resort Photography" subtitle="Architectural calm, sun-washed limestone, and golden evenings along Kep Bay." image={HERO_SLIDES[2].url} />
      <div className="max-w-[1280px] mx-auto px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {photos.map((p, i) => (
          <div key={i} onClick={() => setActiveImg(p)} className="photo-light-sweep group relative rounded-3xl overflow-hidden aspect-[4/3] cursor-pointer">
            <img src={p.url} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-5 text-white font-semibold text-sm">{p.title}</div>
          </div>
        ))}
      </div>
      {activeImg && (
        <div onClick={() => setActiveImg(null)} className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4">
          <div className="max-w-4xl w-full space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between text-white text-sm font-semibold"><span>{activeImg.title}</span><button onClick={() => setActiveImg(null)} className="cursor-pointer"><X className="w-5 h-5" /></button></div>
            <img src={activeImg.url} alt={activeImg.title} className="w-full max-h-[80vh] object-contain rounded-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}

