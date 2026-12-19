'use client';

/**
 * Owner executive dashboard (dark SaaS layout).
 * Modules: Overview & chart, Finance & expenses, Reservations ledger,
 * Room calendar tape chart, Suites & dynamic rates, Services toggle,
 * Staff & inventory, Front-desk permissions, and Security audit logs.
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  AlertTriangle,
  BedDouble,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ConciergeBell,
  CreditCard,
  Download,
  Edit3,
  LayoutDashboard,
  Lock,
  Menu,
  Package,
  Printer,
  Search,
  Shield,
  ShieldCheck,
  Trash2,
  Waves,
  X,
} from 'lucide-react';
import { formatMoney, downloadCSV, printOfficialReceipt } from '../../utils/helpers';
import { StatusBadge, StyledSelect } from '../../components/common/UIPrimitives';
import { LanguageAndThemeBar } from '../../components/common/LanguageAndThemeBar';

export function OwnerSuite({
  rooms, setRooms, reservations, setReservations, services, setServices,
  staff, inventory, setInventory, expenses, setExpenses, permissions, setPermissions,
  logs, lang, setLang, isDark, setIsDark, currency, setCurrency,
  onPreviewWebsite, onLockScreen, onSignOut, onToast, logActivity,
}) {
  const [tab, setTab] = useState('overview');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [chartRange, setChartRange] = useState('6M');
  const [hoveredBar, setHoveredBar] = useState(null);
  const [chartAnimated, setChartAnimated] = useState(false);
  const [resFilter, setResFilter] = useState('All');
  const [drawerRes, setDrawerRes] = useState(null);
  const [expCat, setExpCat] = useState('All');
  const [expModal, setExpModal] = useState(false);
  const [newExp, setNewExp] = useState({ title: '', category: 'Dining Supplies', vendor: '', amount: '' });
  const [calOffset, setCalOffset] = useState(0);
  const [editRateRoom, setEditRateRoom] = useState(null);
  const [rateDraft, setRateDraft] = useState('');
  const [srvCat, setSrvCat] = useState('All');
  const [staffTab, setStaffTab] = useState('roster');
  const [selectedStaffPerm, setSelectedStaffPerm] = useState('Rathana Keo');
  const [logFilter, setLogFilter] = useState('all');

  // Animate revenue and expense bars upward whenever entering Overview or switching range
  useEffect(() => {
    if (tab !== 'overview') {
      setChartAnimated(false);
      return undefined;
    }
    setChartAnimated(false);
    let timerId;
    const rafId = requestAnimationFrame(() => {
      timerId = setTimeout(() => setChartAnimated(true), 70);
    });
    return () => {
      cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
    };
  }, [tab, chartRange]);

  const totalRev = reservations.reduce((s, r) => s + r.total, 0);
  const totalExp = expenses.reduce((s, e) => s + e.amount, 0);
  const netProfit = totalRev - totalExp;
  const marginPct = totalRev > 0 ? Math.round((netProfit / totalRev) * 100) : 0;
  const occupiedCount = rooms.filter((r) => r.status === 'Occupied').length;
  const cleanCount = rooms.filter((r) => r.status === 'Clean').length;
  const adr = Math.round(rooms.reduce((s, r) => s + r.price, 0) / rooms.length);

  const chartData = useMemo(() => {
    const base = [
      { m: 'Jul', rev: 28400, exp: 11200 },
      { m: 'Aug', rev: 34200, exp: 12900 },
      { m: 'Sep', rev: 31800, exp: 11800 },
      { m: 'Oct', rev: 38400, exp: 12800 },
      { m: 'Nov', rev: 41600, exp: 13900 },
      { m: 'Dec', rev: 46500, exp: 15200 },
    ];
    return chartRange === '6M' ? base : chartRange === 'YTD' ? base.slice(2) : base.map((x) => ({ ...x, rev: x.rev * 1.1 }));
  }, [chartRange]);

  const navGroups = [
    { group: 'Executive', items: [{ id: 'overview', label: 'Overview', icon: LayoutDashboard }, { id: 'finance', label: 'Finance & Expenses', icon: CreditCard }] },
    { group: 'Property & Revenue', items: [{ id: 'reservations', label: 'Reservations', icon: BookOpen, badge: reservations.length }, { id: 'calendar', label: 'Room Calendar', icon: CalendarDays }, { id: 'suites', label: 'Suites & Rates', icon: BedDouble }, { id: 'services', label: 'Resort Services', icon: ConciergeBell }] },
    { group: 'Operations & Security', items: [{ id: 'staff', label: 'Staff & Supplies', icon: Package }, { id: 'permissions', label: 'Staff Permissions', icon: Shield }, { id: 'security', label: 'Security & Logs', icon: ShieldCheck }] },
  ];

  const calDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2026, 11, 12 + calOffset + i);
    return {
      iso: d.toISOString().slice(0, 10),
      day: d.toLocaleDateString('en-US', { weekday: 'short' }),
      num: d.getDate(),
      isToday: d.toISOString().slice(0, 10) === '2026-12-15',
      isWeekend: d.getDay() === 0 || d.getDay() === 6,
    };
  });

  const permCards = [
    { key: 'schedules', title: 'Staff Shift Schedules', desc: 'Allow Front Desk to view and update daily employee shift rosters.' },
    { key: 'inventory', title: 'Supply & Inventory Log', desc: 'Allow Front Desk to record room linen, spa, and minibar usage.' },
    { key: 'payments', title: 'Front-Desk Payment Recording', desc: 'Allow collecting cash/card balances at check-in (Sensitive).' },
    { key: 'refunds', title: 'Issue Refunds & Discounts', desc: 'Allow applying promotional discounts or guest refunds (Sensitive).' },
    { key: 'cancelBookings', title: 'Cancel Reservations', desc: 'Allow cancelling confirmed guest stays directly from Front Desk.' },
  ];

  const selectTab = (nextTab) => {
    setTab(nextTab);
    setMobileNavOpen(false);
  };

  // Shared sidebar navigation body used by both fixed desktop sidebar and mobile drawer
  const renderSidebarContent = (showClose = false) => (
    <>
      <div className="h-16 px-5 shrink-0 flex items-center justify-between border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#C89B4B] flex items-center justify-center">
            <Waves className="w-5 h-5 text-[#091217]" />
          </div>
          <div>
            <div className="font-luxury text-xl font-semibold leading-none">Sea Breeze</div>
            <div className="text-[10px] font-bold tracking-[0.2em] text-[#C89B4B] uppercase mt-0.5">
              Owner Dashboard
            </div>
          </div>
        </div>
        {showClose && (
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation"
            className="p-1.5 rounded-xl hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-5 overflow-y-auto no-scrollbar">
        {navGroups.map((g) => (
          <div key={g.group}>
            <div className="px-3 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {g.group}
            </div>
            <div className="space-y-1">
              {g.items.map((it) => {
                const Icon = it.icon;
                const active = tab === it.id;
                return (
                  <button
                    key={it.id}
                    type="button"
                    onClick={() => selectTab(it.id)}
                    className={`w-full h-10 px-3 rounded-xl text-sm font-medium flex items-center justify-between cursor-pointer transition-colors ${
                      active ? 'bg-[#C89B4B] text-[#091217] font-bold' : 'text-slate-300 hover:bg-white/[0.06]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="w-4 h-4" /> {it.label}
                    </span>
                    {it.badge !== undefined && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-mono-code ${
                          active ? 'bg-[#091217]/20 text-[#091217]' : 'bg-white/10 text-slate-200'
                        }`}
                      >
                        {it.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 shrink-0 border-t border-white/[0.08] space-y-2.5">
        <div className="text-xs">
          <div className="font-bold text-white">Sovannarith Chan</div>
          <div className="text-slate-400">Managing Owner</div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onPreviewWebsite}
            className="h-9 rounded-xl border border-white/15 hover:border-[#C89B4B] text-xs font-semibold cursor-pointer"
          >
            Website
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="h-9 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-[#0b1215] text-slate-100 font-sans-resort">
      {/* Fixed/pinned desktop sidebar */}
      <aside className="hidden lg:flex sticky top-0 h-screen w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#080e11]">
        {renderSidebarContent(false)}
      </aside>

      {/* Slide-over sidebar drawer for smaller viewports */}
      {mobileNavOpen && (
        <div
          onClick={() => setMobileNavOpen(false)}
          className="fixed inset-0 z-50 lg:hidden bg-black/70 backdrop-blur-sm flex"
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-64 h-full flex flex-col border-r border-white/[0.08] bg-[#080e11] shadow-2xl"
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 px-4 sm:px-6 bg-[#0b1215]/95 backdrop-blur-xl border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-[#111c21] border border-white/10 hover:border-[#C89B4B] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-4 h-4 text-[#E5C17B]" />
            </button>
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                autoComplete="off"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search bookings, suites, guests..."
                className="w-full h-10 pl-10 pr-4 rounded-xl bg-[#111c21] border border-white/10 text-sm text-slate-100 placeholder:text-slate-400 outline-none focus:border-[#C89B4B]"
              />
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLockScreen}
              className="h-9 px-3 rounded-xl bg-[#111c21] border border-white/10 hover:border-[#C89B4B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-[#C89B4B]" /> Lock
            </button>
            <LanguageAndThemeBar
              lang={lang}
              setLang={setLang}
              isDark={isDark}
              setIsDark={setIsDark}
              currency={currency}
              setCurrency={setCurrency}
            />
          </div>
        </header>

        <main className="p-6 space-y-6 dash-enter max-w-[1440px] w-full mx-auto">
          {tab === 'overview' && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight">Executive Overview</h1>
                  <p className="text-sm text-slate-300">Live hospitality revenue, room occupancy, and reservation pulse.</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setTab('calendar')} className="h-10 px-4 rounded-xl bg-[#111c21] border border-white/10 hover:border-[#C89B4B] text-xs font-bold cursor-pointer">Open Room Calendar</button>
                  <button onClick={() => setTab('services')} className="h-10 px-4 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">+ Manage Services</button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Active Revenue', value: formatMoney(totalRev, currency), sub: '+14.2% vs prior 30 days', tone: 'text-emerald-400' },
                  { label: 'Current Occupancy', value: `${Math.round((occupiedCount / rooms.length) * 100)}%`, sub: `${occupiedCount} occupied · ${cleanCount} clean & ready`, tone: 'text-sky-400' },
                  { label: 'Avg. Nightly Rate', value: formatMoney(adr, currency), sub: 'Weighted across 12 suites', tone: 'text-[#E5C17B]' },
                  { label: 'Net Operating Profit', value: formatMoney(netProfit, currency), sub: `${marginPct}% margin · Exp ${formatMoney(totalExp, currency)}`, tone: netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400' },
                ].map((k) => (
                  <div key={k.label} className="p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-1.5">
                    <div className="text-xs font-semibold text-slate-300">{k.label}</div>
                    <div className="text-2xl font-bold font-mono-code tabular-nums">{k.value}</div>
                    <div className={`text-xs font-medium ${k.tone}`}>{k.sub}</div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-base font-bold">Revenue vs. Operating Expenses</h2>
                      <div className="flex items-center gap-4 text-xs text-slate-300 mt-1">
                        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /> Revenue</span>
                        <span className="inline-flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-sm bg-amber-400" /> Operating Expenses</span>
                      </div>
                    </div>
                    <div className="flex bg-[#0b1215] p-1 rounded-xl border border-white/10">
                      {['6M', '1Y', 'YTD'].map((r) => (
                        <button key={r} onClick={() => setChartRange(r)} className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer ${chartRange === r ? 'bg-[#C89B4B] text-[#091217]' : 'text-slate-300'}`}>{r}</button>
                      ))}
                    </div>
                  </div>

                  <div className="relative h-56 flex items-end gap-4 pt-6 pl-12 pr-2 border-b border-white/10">
                    <div className="absolute left-0 top-4 bottom-0 flex flex-col justify-between text-[11px] font-mono-code text-slate-400">
                      <span>$50k</span><span>$30k</span><span>$15k</span><span>$0</span>
                    </div>
                    <div className="absolute left-12 right-0 top-6 border-t border-dashed border-white/[0.08]" />
                    <div className="absolute left-12 right-0 top-1/2 border-t border-dashed border-white/[0.08]" />
                    {chartData.map((d, idx) => (
                      <div
                        key={d.m}
                        onMouseEnter={() => setHoveredBar(idx)}
                        onMouseLeave={() => setHoveredBar(null)}
                        className="relative flex-1 h-full flex flex-col justify-end items-center group cursor-pointer"
                      >
                        {hoveredBar === idx && (
                          <div className="absolute -top-2 z-20 px-3 py-2 rounded-xl bg-[#080e11] border border-white/15 shadow-2xl text-xs whitespace-nowrap pointer-events-none">
                            <div className="font-bold text-[#E5C17B]">{d.m} 2026</div>
                            <div className="text-emerald-400 font-mono-code">Rev: {formatMoney(d.rev, currency)}</div>
                            <div className="text-amber-400 font-mono-code">Exp: {formatMoney(d.exp, currency)}</div>
                            <div className="text-white font-mono-code border-t border-white/10 mt-1 pt-1">Net: {formatMoney(d.rev - d.exp, currency)}</div>
                          </div>
                        )}
                        <div className="w-full flex items-end justify-center gap-1.5 h-44">
                          <div className="w-4 sm:w-6 rounded-t-md bg-emerald-400/90 group-hover:bg-emerald-300 transition-all duration-700 ease-out" style={{ height: chartAnimated ? `${Math.min(100, (d.rev / 52000) * 100)}%` : '0%', transitionDelay: `${idx * 70}ms` }} />
                          <div className="w-4 sm:w-6 rounded-t-md bg-amber-400/85 group-hover:bg-amber-300 transition-all duration-700 ease-out" style={{ height: chartAnimated ? `${Math.min(100, (d.exp / 52000) * 100)}%` : '0%', transitionDelay: `${idx * 70 + 60}ms` }} />
                        </div>
                        <span className="text-xs font-medium text-slate-300 mt-2">{d.m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-4 p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] flex flex-col justify-between space-y-4">
                  <div>
                    <h2 className="text-base font-bold">Live Suite Pulse</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Real-time room readiness across 12 suites</p>
                  </div>
                  <div className="space-y-3 text-sm">
                    {[
                      { l: 'Clean & Ready', c: cleanCount, color: 'bg-emerald-400' },
                      { l: 'Occupied In-House', c: occupiedCount, color: 'bg-sky-400' },
                      { l: 'Dirty / Turnaround', c: rooms.filter((r) => r.status === 'Dirty').length, color: 'bg-amber-400' },
                      { l: 'Maintenance', c: rooms.filter((r) => r.status === 'Maintenance').length, color: 'bg-rose-400' },
                    ].map((s) => (
                      <div key={s.l} className="space-y-1">
                        <div className="flex justify-between text-xs"><span className="text-slate-300">{s.l}</span><span className="font-mono-code font-bold">{s.c} / {rooms.length}</span></div>
                        <div className="h-2 rounded-full bg-white/10 overflow-hidden"><div className={`h-full rounded-full ${s.color}`} style={{ width: `${(s.c / rooms.length) * 100}%` }} /></div>
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setTab('staff')} className="w-full h-10 px-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center justify-between cursor-pointer">
                    <span className="inline-flex items-center gap-1.5"><AlertTriangle className="w-4 h-4" /> Low Stock Alerts</span>
                    <span>{inventory.filter((i) => i.qty <= i.threshold).length} Items →</span>
                  </button>
                </div>
              </div>

              <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-hidden">
                <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
                  <h2 className="text-base font-bold">Recent Reservations</h2>
                  <button onClick={() => setTab('reservations')} className="text-xs font-bold text-[#C89B4B] cursor-pointer">View All →</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#0b1215] text-xs text-slate-400 uppercase">
                      <tr><th className="text-left px-5 py-3">Ref</th><th className="text-left px-5 py-3">Guest</th><th className="text-left px-5 py-3">Suite</th><th className="text-left px-5 py-3">Dates</th><th className="text-right px-5 py-3">Total</th><th className="text-left px-5 py-3">Status</th></tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {reservations.slice(0, 5).map((r) => (
                        <tr key={r.id} onClick={() => setDrawerRes(r)} className="hover:bg-white/[0.04] cursor-pointer">
                          <td className="px-5 py-3.5 font-mono-code font-bold text-[#E5C17B]">#{r.id}</td>
                          <td className="px-5 py-3.5 font-semibold">{r.guestName}</td>
                          <td className="px-5 py-3.5 text-slate-300">{r.roomNumber} · {r.roomName}</td>
                          <td className="px-5 py-3.5 font-mono-code text-xs text-slate-300">{r.checkIn} → {r.checkOut} ({r.nights}n)</td>
                          <td className="px-5 py-3.5 text-right font-mono-code font-bold">{formatMoney(r.total, currency)}</td>
                          <td className="px-5 py-3.5"><div className="flex gap-1.5"><StatusBadge status={r.status} /><StatusBadge status={r.paymentStatus} /></div></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {tab === 'finance' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">Operational Expense Ledger</h1><p className="text-sm text-slate-300">Track resort spending, vendor invoices, and net operating margin ({marginPct}%).</p></div>
                <div className="flex gap-2">
                  <button onClick={() => downloadCSV('seabreeze-expenses.csv', [['Date', 'Title', 'Category', 'Vendor', 'Amount'], ...expenses.map((e) => [e.date, e.title, e.category, e.vendor, e.amount])])} className="h-10 px-4 rounded-xl bg-[#111c21] border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" /> Export CSV</button>
                  <button onClick={() => setExpModal(true)} className="h-10 px-4 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">+ Log Expense</button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {['All', 'Dining Supplies', 'Maintenance', 'Utilities'].map((c) => (
                  <button key={c} onClick={() => setExpCat(c)} className={`h-9 px-4 rounded-xl text-xs font-bold border cursor-pointer ${expCat === c ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]' : 'bg-[#111c21] border-white/10 text-slate-300'}`}>{c}</button>
                ))}
              </div>
              <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#0b1215] text-xs text-slate-400 uppercase">
                    <tr><th className="text-left px-5 py-3">Date</th><th className="text-left px-5 py-3">Description</th><th className="text-left px-5 py-3">Category</th><th className="text-left px-5 py-3">Vendor</th><th className="text-right px-5 py-3">Amount</th><th className="text-right px-5 py-3">Action</th></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {expenses.filter((e) => (expCat === 'All' || e.category === expCat) && (!search || e.title.toLowerCase().includes(search.toLowerCase()))).map((e) => (
                      <tr key={e.id} className="hover:bg-white/[0.03]">
                        <td className="px-5 py-3.5 font-mono-code text-xs text-slate-300">{e.date}</td>
                        <td className="px-5 py-3.5 font-semibold">{e.title}</td>
                        <td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300">{e.category}</span></td>
                        <td className="px-5 py-3.5 text-slate-300">{e.vendor}</td>
                        <td className="px-5 py-3.5 text-right font-mono-code font-bold text-rose-300">{formatMoney(e.amount, currency)}</td>
                        <td className="px-5 py-3.5 text-right"><button onClick={() => { setExpenses((p) => p.filter((x) => x.id !== e.id)); onToast('Expense removed.'); }} className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'reservations' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">Master Reservations Ledger</h1><p className="text-sm text-slate-300">Click any reservation row to inspect guest folio, verify payment, or print receipt.</p></div>
                <button onClick={() => downloadCSV('seabreeze-reservations.csv', [['ID', 'Guest', 'Suite', 'CheckIn', 'CheckOut', 'Total', 'Status'], ...reservations.map((r) => [r.id, r.guestName, r.roomNumber, r.checkIn, r.checkOut, r.total, r.status])])} className="h-10 px-4 rounded-xl bg-[#111c21] border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" /> Export CSV</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {['All', 'Confirmed', 'Checked-In', 'Checked-Out', 'Pending Payment'].map((f) => (
                  <button key={f} onClick={() => setResFilter(f)} className={`h-9 px-4 rounded-xl text-xs font-bold border cursor-pointer ${resFilter === f ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]' : 'bg-[#111c21] border-white/10 text-slate-300'}`}>{f}</button>
                ))}
              </div>
              <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#0b1215] text-xs text-slate-400 uppercase">
                    <tr><th className="text-left px-5 py-3">Booking ID</th><th className="text-left px-5 py-3">Guest</th><th className="text-left px-5 py-3">Suite</th><th className="text-left px-5 py-3">Stay</th><th className="text-right px-5 py-3">Total</th><th className="text-left px-5 py-3">Status</th><th className="px-4 py-3" /></tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {reservations.filter((r) => {
                      const matchesFilter = resFilter === 'All' || (resFilter === 'Pending Payment' ? r.paymentStatus === 'Pending' : r.status === resFilter);
                      const matchesSearch = !search || r.guestName.toLowerCase().includes(search.toLowerCase()) || r.id.toLowerCase().includes(search.toLowerCase());
                      return matchesFilter && matchesSearch;
                    }).map((r) => (
                      <tr key={r.id} onClick={() => setDrawerRes(r)} className="hover:bg-white/[0.04] cursor-pointer">
                        <td className="px-5 py-3.5 font-mono-code font-bold text-[#E5C17B]">#{r.id}</td>
                        <td className="px-5 py-3.5"><div className="font-semibold">{r.guestName}</div><div className="text-xs text-slate-400">{r.guestPhone}</div></td>
                        <td className="px-5 py-3.5 text-slate-200">{r.roomNumber} · {r.category}</td>
                        <td className="px-5 py-3.5 font-mono-code text-xs text-slate-300">{r.checkIn} → {r.checkOut} · {r.nights}n</td>
                        <td className="px-5 py-3.5 text-right font-mono-code font-bold">{formatMoney(r.total, currency)}</td>
                        <td className="px-5 py-3.5"><div className="flex gap-1.5"><StatusBadge status={r.status} /><StatusBadge status={r.paymentStatus} /></div></td>
                        <td className="px-4 py-3.5 text-slate-400"><ChevronRight className="w-4 h-4" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'calendar' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">Room Availability Tape Chart</h1><p className="text-sm text-slate-300">Grouped by Villas, Suites &amp; Deluxe Rooms with continuous stay spans.</p></div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setCalOffset((o) => o - 3)} className="h-9 px-3 rounded-xl bg-[#111c21] border border-white/10 text-xs font-bold cursor-pointer">← Prev</button>
                  <button onClick={() => setCalOffset(0)} className="h-9 px-3 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">Today</button>
                  <button onClick={() => setCalOffset((o) => o + 3)} className="h-9 px-3 rounded-xl bg-[#111c21] border border-white/10 text-xs font-bold cursor-pointer">Next →</button>
                </div>
              </div>
              <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#0b1215] border-b border-white/10">
                    <tr>
                      <th className="text-left px-4 py-3 w-48 text-slate-300">Suite</th>
                      {calDays.map((d) => (
                        <th key={d.iso} className={`px-3 py-3 text-center font-mono-code ${d.isToday ? 'bg-[#C89B4B]/20 text-[#E5C17B]' : d.isWeekend ? 'bg-white/[0.03] text-slate-300' : 'text-slate-400'}`}>
                          <div>{d.day}</div><div className="text-sm font-bold">{d.num}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {['Villa', 'Suite', 'Deluxe'].map((cat) => (
                      <React.Fragment key={cat}>
                        <tr className="bg-white/[0.03]"><td colSpan={8} className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#C89B4B]">{cat}s</td></tr>
                        {rooms.filter((r) => r.category === cat).map((rm) => (
                          <tr key={rm.id}>
                            <td className="px-4 py-2.5 font-semibold"><span className="font-mono-code text-[#E5C17B] mr-1.5">{rm.number}</span>{rm.name}</td>
                            {calDays.map((d) => {
                              const hit = reservations.find((res) => res.roomId === rm.id && d.iso >= res.checkIn && d.iso < res.checkOut);
                              return (
                                <td key={d.iso} className={`p-1.5 text-center border-l border-white/[0.05] ${d.isToday ? 'bg-[#C89B4B]/5' : ''}`}>
                                  {rm.status === 'Maintenance' ? (
                                    <div className="py-1.5 rounded-lg bg-rose-500/20 text-rose-300 font-semibold">Maint.</div>
                                  ) : hit ? (
                                    <button onClick={() => setDrawerRes(hit)} className="w-full py-1.5 px-2 rounded-lg bg-sky-500/25 border border-sky-400/40 text-sky-200 font-semibold truncate cursor-pointer">
                                      {hit.guestName.split(' ')[0]}
                                    </button>
                                  ) : (
                                    <button onClick={() => onToast(`${rm.number} is Open on ${d.iso}. Ready to book.`)} className="w-full py-1.5 rounded-lg hover:bg-emerald-500/15 text-slate-500 hover:text-emerald-300 cursor-pointer">Open</button>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'suites' && (
            <div className="space-y-5">
              <div><h1 className="text-2xl font-bold">Suites &amp; Dynamic Nightly Rates</h1><p className="text-sm text-slate-300">Edit nightly pricing safely with confirmation before syncing live to the Guest Website.</p></div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms.map((rm) => (
                  <div key={rm.id} className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-3">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <span className="font-mono-code text-xs text-[#E5C17B] font-bold">{rm.number} · {rm.badge}</span>
                        <div className="font-bold text-base mt-0.5">{rm.name}</div>
                        <div className="text-xs text-slate-400">{rm.bed} · Max {rm.capacity}</div>
                      </div>
                      <StatusBadge status={rm.status} />
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                      <div>
                        <div className="text-[11px] text-slate-400">Current Rate (Base {formatMoney(rm.basePrice, currency)})</div>
                        <div className="font-mono-code text-lg font-bold text-emerald-400">{formatMoney(rm.price, currency)}</div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => { setEditRateRoom(rm); setRateDraft(String(rm.price)); }} className="h-9 px-3 rounded-xl bg-white/10 hover:bg-[#C89B4B] hover:text-[#091217] text-xs font-bold inline-flex items-center gap-1 cursor-pointer"><Edit3 className="w-3.5 h-3.5" /> Edit Rate</button>
                        <button
                          onClick={() => {
                            if (rm.status === 'Occupied') { onToast(`Blocked: ${rm.number} is currently Occupied.`); return; }
                            const next = rm.status === 'Maintenance' ? 'Clean' : 'Maintenance';
                            setRooms((p) => p.map((x) => x.id === rm.id ? { ...x, status: next } : x));
                            onToast(`${rm.number} set to ${next}.`);
                          }}
                          className={`h-9 px-3 rounded-xl text-xs font-bold border cursor-pointer ${rm.status === 'Occupied' ? 'opacity-40 border-white/10 cursor-not-allowed' : 'border-rose-400/30 text-rose-300 hover:bg-rose-500/15'}`}
                        >
                          {rm.status === 'Maintenance' ? 'Restore' : 'Maint.'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'services' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">Resort Services &amp; Experiences</h1><p className="text-sm text-slate-300">Toggle Published / Paused to control what guests see live on the website.</p></div>
                <div className="flex gap-2">
                  {['All', 'Dining', 'Spa', 'Excursions'].map((c) => (
                    <button key={c} onClick={() => setSrvCat(c)} className={`h-9 px-4 rounded-xl text-xs font-bold border cursor-pointer ${srvCat === c ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]' : 'bg-[#111c21] border-white/10 text-slate-300'}`}>{c}</button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {services.filter((s) => srvCat === 'All' || s.category === srvCat).map((s) => (
                  <div key={s.id} className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-hidden flex flex-col">
                    <img src={s.image} alt={s.name} className="w-full h-36 object-cover" />
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <div className="flex justify-between text-xs"><span className="text-[#E5C17B] font-bold">{s.category}</span><span className="text-slate-400">{s.duration} · {s.bookingsCount} booked</span></div>
                        <div className="font-bold text-base mt-1">{s.name}</div>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-white/[0.06]">
                        <span className="font-mono-code font-bold text-emerald-400">{formatMoney(s.price, currency)}</span>
                        <button
                          onClick={() => { setServices((p) => p.map((x) => x.id === s.id ? { ...x, active: !x.active } : x)); onToast(`${s.name} ${s.active ? 'paused' : 'published live'}.`); }}
                          className={`h-8 px-3 rounded-full text-xs font-bold cursor-pointer ${s.active ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30' : 'bg-white/10 text-slate-400'}`}
                        >
                          {s.active ? 'Published' : 'Paused'}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'staff' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">Staff Roster &amp; Inventory Levels</h1><p className="text-sm text-slate-300">Monitor active shifts and track resort supplies with threshold alerts.</p></div>
                <div className="flex bg-[#111c21] p-1 rounded-xl border border-white/10">
                  {['roster', 'inventory'].map((st) => (
                    <button key={st} onClick={() => setStaffTab(st)} className={`px-4 py-1.5 rounded-lg text-xs font-bold capitalize cursor-pointer ${staffTab === st ? 'bg-[#C89B4B] text-[#091217]' : 'text-slate-300'}`}>{st === 'roster' ? 'Staff Roster' : 'Inventory Levels'}</button>
                  ))}
                </div>
              </div>
              {staffTab === 'roster' ? (
                <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#0b1215] text-xs text-slate-400 uppercase"><tr><th className="text-left px-5 py-3">Staff Member</th><th className="text-left px-5 py-3">Department</th><th className="text-left px-5 py-3">Shift</th><th className="text-left px-5 py-3">Status</th><th className="text-left px-5 py-3">Contact</th></tr></thead>
                    <tbody className="divide-y divide-white/[0.06]">
                      {staff.map((st) => (
                        <tr key={st.id}><td className="px-5 py-3.5"><div className="font-semibold">{st.name}</div><div className="text-xs text-slate-400">{st.role}</div></td><td className="px-5 py-3.5 text-slate-300">{st.dept}</td><td className="px-5 py-3.5"><span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-sky-500/15 text-sky-300">{st.shift} · {st.hours}</span></td><td className="px-5 py-3.5"><StatusBadge status={st.status} /></td><td className="px-5 py-3.5 font-mono-code text-xs text-slate-300">{st.phone}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {inventory.map((inv) => {
                    const low = inv.qty <= inv.threshold;
                    return (
                      <div key={inv.id} className="p-5 rounded-2xl bg-[#111c21] border border-white/[0.08] flex items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2"><span className="font-mono-code text-xs text-slate-400">{inv.code}</span>{low && <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/20 text-rose-300">Low Stock</span>}</div>
                          <div className="font-bold mt-0.5">{inv.name}</div>
                          <div className="text-xs text-slate-400 mt-0.5">{inv.category} · Min {inv.threshold} {inv.unit}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`font-mono-code text-lg font-bold ${low ? 'text-rose-400' : 'text-emerald-400'}`}>{inv.qty} {inv.unit}</span>
                          <button onClick={() => { setInventory((p) => p.map((x) => x.id === inv.id ? { ...x, qty: x.qty + 10 } : x)); onToast(`Restocked +10 ${inv.unit} of ${inv.name}.`); }} className="h-8 px-3 rounded-lg bg-emerald-500/15 text-emerald-300 text-xs font-bold cursor-pointer">+10</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {tab === 'permissions' && (
            <div className="space-y-5">
              <div><h1 className="text-2xl font-bold">Front-Desk Access Controls</h1><p className="text-sm text-slate-300">Changes immediately grant or restrict modules in the Admin Front Desk Portal.</p></div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-4 p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] space-y-2">
                  <div className="text-xs font-bold uppercase text-slate-400 px-2">Admin Accounts</div>
                  {['Rathana Keo', 'Bopha Nhem'].map((nm) => (
                    <button key={nm} onClick={() => setSelectedStaffPerm(nm)} className={`w-full p-3 rounded-xl text-left flex items-center justify-between cursor-pointer ${selectedStaffPerm === nm ? 'bg-[#C89B4B]/15 border border-[#C89B4B]/40' : 'hover:bg-white/[0.04]'}`}>
                      <div><div className="font-bold text-sm">{nm}</div><div className="text-xs text-slate-400">Front Desk Operations</div></div>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                  ))}
                </div>
                <div className="lg:col-span-8 space-y-3">
                  {permCards.map((pc) => {
                    const on = !!permissions[pc.key];
                    return (
                      <div key={pc.key} className="p-4 rounded-2xl bg-[#111c21] border border-white/[0.08] flex items-center justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-2"><span className="font-bold text-sm">{pc.title}</span><span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${on ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>{on ? 'Allowed' : 'Restricted'}</span></div>
                          <p className="text-xs text-slate-400 mt-1">{pc.desc}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPermissions((p) => ({ ...p, [pc.key]: !p[pc.key] }));
                            logActivity('Sovannarith Chan', `${on ? 'Restricted' : 'Allowed'} ${pc.title}`, 'security');
                            onToast(`${pc.title} is now ${on ? 'Restricted' : 'Allowed'}.`);
                          }}
                          className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 cursor-pointer ${on ? 'bg-emerald-500' : 'bg-slate-600'}`}
                        >
                          <div className={`w-5 h-5 rounded-full bg-white transition-transform ${on ? 'translate-x-5' : 'translate-x-0'}`} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'security' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div><h1 className="text-2xl font-bold">Security &amp; Activity Log</h1><p className="text-sm text-slate-300">Sorted newest-first with device, role, and audit history.</p></div>
                <button onClick={() => downloadCSV('seabreeze-security-log.csv', [['Date', 'Time', 'Actor', 'Role', 'Action', 'Device'], ...logs.map((l) => [l.dateGroup, l.time, l.actor, l.role, l.action, l.device])])} className="h-10 px-4 rounded-xl bg-[#111c21] border border-white/15 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"><Download className="w-4 h-4" /> Export Log (CSV)</button>
              </div>
              <div className="flex flex-wrap gap-2">
                {[{ id: 'all', l: 'All Events' }, { id: 'security', l: 'Sign-Ins & Permissions' }, { id: 'ops', l: 'Front Desk' }, { id: 'system', l: 'System' }].map((f) => (
                  <button key={f.id} onClick={() => setLogFilter(f.id)} className={`h-9 px-4 rounded-xl text-xs font-bold border cursor-pointer ${logFilter === f.id ? 'bg-[#C89B4B] text-[#091217] border-[#C89B4B]' : 'bg-[#111c21] border-white/10 text-slate-300'}`}>{f.l}</button>
                ))}
              </div>
              <div className="space-y-4">
                {Array.from(new Set(logs.map((l) => l.dateGroup))).map((dg) => {
                  const groupLogs = logs.filter((l) => l.dateGroup === dg && (logFilter === 'all' || l.type === logFilter));
                  if (groupLogs.length === 0) return null;
                  return (
                    <div key={dg} className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-[#E5C17B]">{dg}</div>
                      <div className="rounded-2xl bg-[#111c21] border border-white/[0.08] divide-y divide-white/[0.06]">
                        {groupLogs.map((l) => (
                          <div key={l.id} className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2"><span className="font-bold text-sm">{l.actor}</span><span className="px-2 py-0.5 rounded-full text-[11px] bg-white/10 text-slate-300">{l.role}</span></div>
                              <div className="text-sm text-slate-300 mt-0.5">{l.action}</div>
                            </div>
                            <div className="text-right text-xs text-slate-400 font-mono-code">
                              <div className="text-slate-200">{l.time}</div>
                              <div>{l.device}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </main>
      </div>

      {drawerRes && (
        <div onClick={() => setDrawerRes(null)} className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex justify-end">
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md h-full bg-[#111c21] border-l border-white/10 p-6 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-5">
              <div className="flex justify-between items-center"><span className="font-mono-code font-bold text-[#E5C17B]">#{drawerRes.id}</span><button onClick={() => setDrawerRes(null)} className="p-1.5 rounded-xl hover:bg-white/10 cursor-pointer"><X className="w-5 h-5" /></button></div>
              <div><h3 className="text-xl font-bold">{drawerRes.guestName}</h3><p className="text-sm text-slate-400">{drawerRes.guestEmail} · {drawerRes.guestPhone}</p></div>
              <div className="flex gap-2"><StatusBadge status={drawerRes.status} /><StatusBadge status={drawerRes.paymentStatus} /></div>
              <div className="p-4 rounded-2xl bg-[#0b1215] border border-white/10 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-slate-400">Suite</span><strong>{drawerRes.roomNumber} · {drawerRes.roomName}</strong></div>
                <div className="flex justify-between"><span className="text-slate-400">Dates</span><span className="font-mono-code">{drawerRes.checkIn} → {drawerRes.checkOut}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">Total</span><strong className="font-mono-code text-emerald-400">{formatMoney(drawerRes.total, currency)}</strong></div>
              </div>
            </div>
            <div className="space-y-2 pt-4">
              {drawerRes.paymentStatus === 'Pending' && (
                <button onClick={() => { setReservations((p) => p.map((x) => x.id === drawerRes.id ? { ...x, paymentStatus: 'Paid' } : x)); setDrawerRes({ ...drawerRes, paymentStatus: 'Paid' }); onToast('Payment marked as Paid.'); }} className="w-full h-11 rounded-xl bg-emerald-600 text-white text-sm font-bold cursor-pointer">Verify &amp; Mark Paid</button>
              )}
              <button onClick={() => printOfficialReceipt(drawerRes, currency)} className="w-full h-11 rounded-xl bg-[#C89B4B] text-[#091217] text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"><Printer className="w-4 h-4" /> Print Official Receipt</button>
            </div>
          </div>
        </div>
      )}

      {editRateRoom && (
        <div onClick={() => setEditRateRoom(null)} className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className="max-w-sm w-full p-6 rounded-2xl bg-[#111c21] border border-white/15 space-y-4">
            <h3 className="text-lg font-bold">Edit Rate — {editRateRoom.number}</h3>
            <p className="text-xs text-slate-400">{editRateRoom.name} (Base: ${editRateRoom.basePrice})</p>
            <input type="number" value={rateDraft} onChange={(e) => setRateDraft(e.target.value)} className="w-full h-11 px-4 rounded-xl bg-[#0b1215] border border-white/15 font-mono-code text-base" />
            <div className="flex gap-2">
              <button onClick={() => setEditRateRoom(null)} className="flex-1 h-10 rounded-xl border border-white/15 text-xs font-bold cursor-pointer">Cancel</button>
              <button onClick={() => { const v = Math.max(50, Number(rateDraft) || editRateRoom.price); setRooms((p) => p.map((x) => x.id === editRateRoom.id ? { ...x, price: v } : x)); setEditRateRoom(null); onToast(`Live nightly rate updated to $${v}.`); }} className="flex-1 h-10 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">Save Changes</button>
            </div>
          </div>
        </div>
      )}

      {expModal && (
        <div onClick={() => setExpModal(false)} className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form onSubmit={(e) => { e.preventDefault(); setExpenses((p) => [{ id: `EXP-${Date.now()}`, date: '2026-12-17', title: newExp.title, category: newExp.category, vendor: newExp.vendor || 'Direct Vendor', amount: Number(newExp.amount) || 0 }, ...p]); setNewExp({ title: '', category: 'Dining Supplies', vendor: '', amount: '' }); setExpModal(false); onToast('Expense recorded.'); }} onClick={(e) => e.stopPropagation()} className="max-w-md w-full p-6 rounded-2xl bg-[#111c21] border border-white/15 space-y-4">
            <h3 className="text-lg font-bold">Record Operational Expense</h3>
            <input required value={newExp.title} onChange={(e) => setNewExp({ ...newExp, title: e.target.value })} placeholder="Expense Title" className="w-full h-11 px-4 rounded-xl bg-[#0b1215] border border-white/15 text-sm" />
            <StyledSelect value={newExp.category} onChange={(e) => setNewExp({ ...newExp, category: e.target.value })} isDark={true}>
              <option>Dining Supplies</option><option>Maintenance</option><option>Utilities</option>
            </StyledSelect>
            <input value={newExp.vendor} onChange={(e) => setNewExp({ ...newExp, vendor: e.target.value })} placeholder="Vendor Name" className="w-full h-11 px-4 rounded-xl bg-[#0b1215] border border-white/15 text-sm" />
            <input required type="number" value={newExp.amount} onChange={(e) => setNewExp({ ...newExp, amount: e.target.value })} placeholder="Amount (USD)" className="w-full h-11 px-4 rounded-xl bg-[#0b1215] border border-white/15 text-sm font-mono-code" />
            <div className="flex gap-2">
              <button type="button" onClick={() => setExpModal(false)} className="flex-1 h-10 rounded-xl border border-white/15 text-xs font-bold cursor-pointer">Cancel</button>
              <button type="submit" className="flex-1 h-10 rounded-xl bg-[#C89B4B] text-[#091217] text-xs font-bold cursor-pointer">Save Expense</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}