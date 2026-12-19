'use client';

/**
 * Resort contact details (Kep Bay desk) and guest inquiry form.
 */

import React, { useState } from 'react';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { EVENING_IMG } from '../../data/media';
import { PageHeroBanner } from '../../components/common/UIPrimitives';

export function GuestContact({ isDark, onToast }) {
  const [msg, setMsg] = useState({ name: '', email: '', body: '' });
  return (
    <div className="pb-20 space-y-12">
      <PageHeroBanner eyebrow="Direct Concierge" title="Contact Sea Breeze Resort" subtitle="Reach our reservations desk or private chauffeur team anytime." image={EVENING_IMG} />
      <div className="max-w-[1100px] mx-auto px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className={`lg:col-span-5 p-7 rounded-3xl border space-y-4 ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5]'}`}>
          <h3 className="font-luxury text-3xl font-semibold">Kep Bay Desk</h3>
          <div className="space-y-3 text-sm">
            <div className="flex items-center gap-3"><MapPin className="w-4 h-4 text-[#C89B4B]" /> Krabey Coastal Road, Kep, Cambodia</div>
            <div className="flex items-center gap-3"><Phone className="w-4 h-4 text-[#C89B4B]" /> +855 36 882 900</div>
            <div className="flex items-center gap-3"><Mail className="w-4 h-4 text-[#C89B4B]" /> concierge@seabreezeresort.com</div>
            <div className="flex items-center gap-3"><Clock className="w-4 h-4 text-[#C89B4B]" /> Front Desk Open 24/7</div>
          </div>
        </div>
        <form
          onSubmit={(e) => { e.preventDefault(); setMsg({ name: '', email: '', body: '' }); onToast('Inquiry sent! Our concierge will reply shortly.'); }}
          className={`lg:col-span-7 p-7 rounded-3xl border space-y-4 ${isDark ? 'bg-[#111c21] border-white/10' : 'bg-white border-[#E5DFD5]'}`}
        >
          <h3 className="font-luxury text-3xl font-semibold">Send an Inquiry</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input required value={msg.name} onChange={(e) => setMsg({ ...msg, name: e.target.value })} placeholder="Your Name" className={`h-11 px-4 rounded-xl border text-sm ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`} />
            <input required type="email" value={msg.email} onChange={(e) => setMsg({ ...msg, email: e.target.value })} placeholder="Email Address" className={`h-11 px-4 rounded-xl border text-sm ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`} />
          </div>
          <textarea required rows={4} value={msg.body} onChange={(e) => setMsg({ ...msg, body: e.target.value })} placeholder="How can we assist your upcoming stay?" className={`w-full p-4 rounded-xl border text-sm ${isDark ? 'bg-[#0b1215] border-white/15' : 'bg-[#FAF8F5] border-[#DCD5C9]'}`} />
          <button type="submit" className="h-11 px-7 rounded-xl bg-[#C89B4B] text-[#091217] text-sm font-bold cursor-pointer">Send Message →</button>
        </form>
      </div>
    </div>
  );
}

