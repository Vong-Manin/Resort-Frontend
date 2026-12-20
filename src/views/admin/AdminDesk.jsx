"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BedDouble,
  Bell,
  CalendarClock,
  CalendarPlus,
  ClipboardList,
  Clock,
  Compass,
  CreditCard,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Package,
  Plus,
  Search,
  Sparkles,
  Sun,
  UserPlus,
  Users,
  Waves,
  Wrench,
  X,
} from "lucide-react";

const DEPARTMENTS = [
  "All Departments",
  "Front Desk",
  "Housekeeping",
  "Maintenance",
  "F&B / Room Service",
  "Activities & Transport",
  "Spa & Wellness",
  "Security",
];

const DIRECT_SERVICES = [
  { id: "SRV-1", name: "Sunset Kayak Tour", dept: "Activities & Transport", price: 25, unit: "person" },
  { id: "SRV-2", name: "Khmer Herbal Massage (60 min)", dept: "Spa & Wellness", price: 45, unit: "session" },
  { id: "SRV-3", name: "Pool & Beach Day Pass", dept: "Front Desk", price: 20, unit: "person" },
  { id: "SRV-4", name: "Private Airport / Pier Transfer", dept: "Activities & Transport", price: 35, unit: "trip" },
  { id: "SRV-5", name: "Oceanfront Dining Set", dept: "F&B / Room Service", price: 38, unit: "guest" },
];

// Initial seed state (replace with frontDeskApi calls inside useEffect once Laravel routes are live)
const INITIAL_ROOMS = [
  { id: 1, number: "V-101", category: "Ocean Villa", floor: "1F", rate: 240, status: "Occupied", housekeeper: "Bopha N.", inspection: "Passed" },
  { id: 2, number: "V-102", category: "Ocean Villa", floor: "1F", rate: 240, status: "Reserved", housekeeper: "Bopha N.", inspection: "Passed" },
  { id: 3, number: "V-103", category: "Garden Villa", floor: "1F", rate: 190, status: "Available", housekeeper: "Dara S.", inspection: "Passed" },
  { id: 4, number: "S-201", category: "Coastal Suite", floor: "2F", rate: 165, status: "Dirty", housekeeper: "Sreyneang P.", inspection: "Pending" },
  { id: 5, number: "S-202", category: "Coastal Suite", floor: "2F", rate: 165, status: "Cleaning", housekeeper: "Sreyneang P.", inspection: "In Progress" },
  { id: 6, number: "S-203", category: "Coastal Suite", floor: "2F", rate: 165, status: "Inspected", housekeeper: "Dara S.", inspection: "Passed" },
  { id: 7, number: "D-301", category: "Deluxe Sea View", floor: "3F", rate: 130, status: "Maintenance", housekeeper: "—", inspection: "AC Leak" },
  { id: 8, number: "D-302", category: "Deluxe Sea View", floor: "3F", rate: 130, status: "Available", housekeeper: "Dara S.", inspection: "Passed" },
];

const INITIAL_GUESTS = [
  {
    id: "G-101",
    name: "Sophea Sok",
    phone: "+855 12 884 210",
    email: "sophea.sok@email.com",
    nationality: "Cambodian",
    idNumber: "KH-01094821",
    preferences: "High floor, extra pillows, late checkout if available",
    specialRequests: "Vegetarian breakfast",
    staysCount: 3,
    history: [
      { bookingId: "KSR-2026-0912", room: "V-101", dates: "2026-08-10 to 2026-08-13", total: 720, status: "Checked-Out" },
    ],
  },
  {
    id: "G-102",
    name: "Claire Moreau",
    phone: "+33 6 45 22 19 04",
    email: "claire.moreau@email.fr",
    nationality: "French",
    idNumber: "FR-20AB99412",
    preferences: "Ocean view, non-smoking",
    specialRequests: "Airport pickup at 2:00 PM",
    staysCount: 1,
    history: [],
  },
  {
    id: "G-103",
    name: "David Chen",
    phone: "+65 9123 7781",
    email: "david.chen@email.sg",
    nationality: "Singaporean",
    idNumber: "SG-E8812049K",
    preferences: "Quiet room away from elevator",
    specialRequests: "Extra baby cot",
    staysCount: 2,
    history: [
      { bookingId: "KSR-2026-0840", room: "S-202", dates: "2026-06-02 to 2026-06-05", total: 495, status: "Checked-Out" },
    ],
  },
];

const INITIAL_RESERVATIONS = [
  {
    id: "KSR-2026-1042",
    source: "Website",
    guestId: "G-101",
    guestName: "Sophea Sok",
    roomId: 1,
    roomNumber: "V-101",
    roomCategory: "Ocean Villa",
    bookingDate: "2026-12-15",
    checkIn: "2026-12-18",
    checkOut: "2026-12-20",
    nights: 2,
    guests: 2,
    status: "Checked-In",
    paymentStatus: "Unpaid",
    roomTotal: 480,
    fbCharges: [
      { id: "FB-1", item: "Fish Amok & 2x Lemongrass Tea", amount: 28, status: "Delivered" },
    ],
    activityCharges: [
      { id: "ACT-1", item: "Sunset Kayak Tour (2 pax)", amount: 45, status: "Confirmed" },
    ],
    payments: [],
    logs: ["2026-12-18 14:10 — Checked in by Rathana Keo"],
  },
  {
    id: "KSR-2026-1043",
    source: "Website",
    guestId: "G-102",
    guestName: "Claire Moreau",
    roomId: 2,
    roomNumber: "V-102",
    roomCategory: "Ocean Villa",
    bookingDate: "2026-12-17",
    checkIn: "2026-12-20",
    checkOut: "2026-12-23",
    nights: 3,
    guests: 2,
    status: "Confirmed",
    paymentStatus: "Paid",
    roomTotal: 720,
    fbCharges: [],
    activityCharges: [
      { id: "ACT-2", item: "Private Airport Pickup", amount: 35, status: "Scheduled" },
    ],
    payments: [{ id: "PAY-201", method: "Card", amount: 755, date: "2026-12-17", staff: "Online" }],
    logs: ["2026-12-17 09:30 — Confirmed via Web Reservation"],
  },
  {
    id: "KSR-2026-1044",
    source: "Website",
    guestId: "G-103",
    guestName: "David Chen",
    roomId: 8,
    roomNumber: "D-302",
    roomCategory: "Deluxe Sea View",
    bookingDate: "2026-12-19",
    checkIn: "2026-12-20",
    checkOut: "2026-12-22",
    nights: 2,
    guests: 3,
    status: "Pending",
    paymentStatus: "Unpaid",
    roomTotal: 260,
    fbCharges: [],
    activityCharges: [],
    payments: [],
    logs: ["2026-12-19 18:45 — New website booking received"],
  },
];

const INITIAL_TASKS = [
  { id: "TSK-401", room: "V-101", dept: "Housekeeping", title: "Extra bath towels (2 sets)", priority: "Normal", status: "Pending", notes: "Guest requested before 4 PM", createdAt: "10:15 AM" },
  { id: "TSK-402", room: "D-301", dept: "Maintenance", title: "Air conditioner water leak repair", priority: "Urgent", status: "In Progress", notes: "Technician inspecting unit", createdAt: "09:05 AM" },
  { id: "TSK-403", room: "V-102", dept: "Activities & Transport", title: "Airport pickup for Claire Moreau", priority: "High", status: "Assigned", notes: "Flight arrives 14:00", createdAt: "08:30 AM" },
  { id: "TSK-404", room: "V-101", dept: "F&B / Room Service", title: "Deliver fresh coconuts & ice bucket", priority: "Normal", status: "Completed", notes: "Signed by guest", createdAt: "08:00 AM" },
];

const INITIAL_SCHEDULES = [
  { id: "ST-1", name: "Rathana Keo", dept: "Front Desk", shift: "Morning", hours: "07:00 - 15:00", ext: "Ext. 101", status: "On Duty" },
  { id: "ST-2", name: "Bopha Nhem", dept: "Housekeeping", shift: "Morning", hours: "07:00 - 15:00", ext: "Ext. 204", status: "On Duty" },
  { id: "ST-3", name: "Vichea Lim", dept: "Maintenance", shift: "Morning", hours: "07:00 - 15:00", ext: "Ext. 501", status: "On Duty" },
  { id: "ST-4", name: "Sreyneang Phan", dept: "Housekeeping", shift: "Afternoon", hours: "15:00 - 23:00", ext: "Ext. 205", status: "Upcoming" },
  { id: "ST-5", name: "Sokha Meas", dept: "F&B / Room Service", shift: "Morning", hours: "06:30 - 14:30", ext: "Ext. 301", status: "On Break" },
  { id: "ST-6", name: "Kosal Chhim", dept: "Activities & Transport", shift: "Morning", hours: "08:00 - 16:00", ext: "Ext. 402", status: "On Duty" },
  { id: "ST-7", name: "Malis Dara", dept: "Spa & Wellness", shift: "Morning", hours: "09:00 - 17:00", ext: "Ext. 405", status: "On Duty" },
];

const INITIAL_ATTENDANCE = [
  { id: "ATT-1", date: "2026-12-20", staff: "Rathana Keo", dept: "Front Desk", shift: "Morning", clockIn: "06:54 AM", clockOut: "—", status: "Present" },
  { id: "ATT-2", date: "2026-12-20", staff: "Bopha Nhem", dept: "Housekeeping", shift: "Morning", clockIn: "06:58 AM", clockOut: "—", status: "Present" },
  { id: "ATT-3", date: "2026-12-19", staff: "Rathana Keo", dept: "Front Desk", shift: "Morning", clockIn: "06:55 AM", clockOut: "03:04 PM", status: "Present" },
];

const INITIAL_SUPPLIES = [
  { id: "SUP-1", name: "Organic Cotton Bath Towels", category: "Linens", qty: 14, minQty: 20, unit: "pcs" },
  { id: "SUP-2", name: "Herbal Shampoo (50ml)", category: "Toiletries", qty: 85, minQty: 30, unit: "bottles" },
  { id: "SUP-3", name: "Lemongrass Bar Soap", category: "Toiletries", qty: 18, minQty: 25, unit: "pcs" },
  { id: "SUP-4", name: "Drinking Water (500ml)", category: "Beverages", qty: 140, minQty: 50, unit: "bottles" },
  { id: "SUP-5", name: "King Bed Sheet Sets", category: "Linens", qty: 24, minQty: 15, unit: "sets" },
  { id: "SUP-6", name: "Eco Surface Cleaner", category: "Cleaning", qty: 5, minQty: 8, unit: "bottles" },
];

const INITIAL_MOVEMENTS = [
  { id: "MV-1", time: "10:10 AM", item: "Organic Cotton Bath Towels", type: "Usage", qty: -6, note: "Restocked V-101, V-102", staff: "Rathana Keo" },
  { id: "MV-2", time: "08:45 AM", item: "Drinking Water (500ml)", type: "Received", qty: 48, note: "Morning supplier delivery", staff: "Rathana Keo" },
];

const TODAY = "2026-12-20";

export function AdminDesk({ onSignOut, onToast }) {
  const [isDark, setIsDark] = useState(false);
  const [tab, setTab] = useState("dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [toastMsg, setToastMsg] = useState("");

  // Core Operational State
  const [rooms, setRooms] = useState(INITIAL_ROOMS);
  const [guests, setGuests] = useState(INITIAL_GUESTS);
  const [reservations, setReservations] = useState(INITIAL_RESERVATIONS);
  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [schedules] = useState(INITIAL_SCHEDULES);
  const [attendance, setAttendance] = useState(INITIAL_ATTENDANCE);
  const [supplies, setSupplies] = useState(INITIAL_SUPPLIES);
  const [movements, setMovements] = useState(INITIAL_MOVEMENTS);
  const [activities, setActivities] = useState([
    { id: 1, text: "New web reservation #KSR-2026-1044 (David Chen)", time: "10 mins ago" },
    { id: 2, text: "Low stock alert: Organic Cotton Bath Towels (14 left)", time: "25 mins ago" },
    { id: 3, text: "Room S-203 marked Inspected by Dara S.", time: "1 hour ago" },
  ]);

  // Filters
  const [opFilter, setOpFilter] = useState("All");
  const [resFilter, setResFilter] = useState("All");
  const [bookingDateFilter, setBookingDateFilter] = useState("");
  const [checkInDateFilter, setCheckInDateFilter] = useState("");
  const [houseFilter, setHouseFilter] = useState("All");
  const [taskDeptFilter, setTaskDeptFilter] = useState("All Departments");
  const [taskStatusFilter, setTaskStatusFilter] = useState("All");
  const [schedDeptFilter, setSchedDeptFilter] = useState("All Departments");
  const [schedShiftFilter, setSchedShiftFilter] = useState("All");
  const [schedSubTab, setSchedSubTab] = useState("roster");
  const [supplySubTab, setSupplySubTab] = useState("inventory");

  // Drawers & Modals
  const [selectedResId, setSelectedResId] = useState(null);
  const [selectedGuestId, setSelectedGuestId] = useState(null);
  const [revealedIds, setRevealedIds] = useState({});
  const [directModalOpen, setDirectModalOpen] = useState(false);
  const [directMode, setDirectMode] = useState("room"); // "room" | "service"
  const [guestModal, setGuestModal] = useState(false);
  const [taskModal, setTaskModal] = useState(false);
  const [maintModal, setMaintModal] = useState(null);
  const [supplyModal, setSupplyModal] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState(null);

  // Mode 1: Direct Walk-In Room Form
  const [walkInRoomForm, setWalkInRoomForm] = useState({
    isNewGuest: false,
    guestId: "G-101",
    newGuestName: "",
    newGuestPhone: "",
    newGuestNationality: "Cambodian",
    newGuestIdNumber: "",
    roomId: 3,
    checkIn: TODAY,
    checkOut: "2026-12-22",
    guests: 2,
    paymentMode: "Pay Now", // "Pay Now" | "Unpaid"
    paymentMethod: "ABA / KHQR",
    actionType: "checkin", // "checkin" | "reserve"
  });

  // Mode 2: Direct Service / Activity / Day-Pass Form
  const [directServiceForm, setDirectServiceForm] = useState({
    guestType: "walkin", // "walkin" | "inhouse"
    visitorName: "",
    visitorPhone: "",
    reservationId: "KSR-2026-1042",
    serviceId: "SRV-1",
    quantity: 2,
    timeSlot: "14:00",
    billingType: "Pay Now", // "Pay Now" | "Charge to Room"
    paymentMethod: "ABA / KHQR",
    notes: "",
  });

  // Other Forms
  const [guestForm, setGuestForm] = useState({
    id: null,
    name: "",
    phone: "",
    email: "",
    nationality: "",
    idNumber: "",
    preferences: "",
    specialRequests: "",
  });
  const [taskForm, setTaskForm] = useState({
    room: "V-101",
    dept: "Housekeeping",
    title: "",
    priority: "Normal",
    notes: "",
  });
  const [maintIssue, setMaintIssue] = useState("");
  const [supplyQty, setSupplyQty] = useState(1);
  const [supplyNote, setSupplyNote] = useState("");
  const [payMethod, setPayMethod] = useState("ABA / KHQR");

  const notify = (msg) => {
    setActivities((prev) => [{ id: Date.now(), text: msg, time: "Just now" }, ...prev]);
    if (onToast) onToast(msg);
    else {
      setToastMsg(msg);
      setTimeout(() => setToastMsg(""), 3500);
    }
  };

  // Theme tokens — Coastal Teal
  const t = isDark
    ? {
        page: "bg-[#090d10] text-slate-100",
        sidebar: "bg-[#0d1216] border-white/[0.08]",
        header: "bg-[#090d10]/90 border-white/[0.08]",
        card: "bg-[#11171c] border-white/[0.08]",
        tableHead: "bg-white/[0.02] text-slate-400 border-white/[0.08]",
        rowHover: "hover:bg-white/[0.03]",
        input: "bg-[#0d1216] border-white/10 text-slate-100 placeholder:text-slate-500 focus:border-[#24b59a]",
        textMain: "text-white",
        textSub: "text-slate-400",
        border: "border-white/[0.08]",
        divider: "divide-white/[0.06]",
        navActive: "bg-[#24b59a]/15 text-[#2dd4bf] font-semibold",
        navIdle: "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200",
        primaryBtn: "bg-[#24b59a] hover:bg-[#1fa38a] text-[#061316] font-semibold",
        outlineBtn: "border-white/15 text-slate-200 hover:bg-white/[0.06] bg-white/[0.02]",
      }
    : {
        page: "bg-[#F8F9FA] text-slate-900",
        sidebar: "bg-white border-slate-200",
        header: "bg-white/95 border-slate-200",
        card: "bg-white border-slate-200 shadow-[0_1px_2px_rgba(15,23,42,0.03)]",
        tableHead: "bg-slate-50/90 text-slate-500 border-slate-200",
        rowHover: "hover:bg-slate-50/70",
        input: "bg-white border-slate-200 text-slate-900 placeholder:text-slate-400 focus:border-[#0D7A72]",
        textMain: "text-slate-900",
        textSub: "text-slate-500",
        border: "border-slate-200",
        divider: "divide-slate-100",
        navActive: "bg-[#0D7A72] text-white font-medium shadow-xs",
        navIdle: "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
        primaryBtn: "bg-[#0D7A72] hover:bg-[#0A635C] text-white font-medium shadow-xs",
        outlineBtn: "border-slate-200 text-slate-700 hover:border-[#0D7A72]/40 hover:text-[#0D7A72] hover:bg-[#0D7A72]/[0.04] bg-white",
      };

  const badge = (status) => {
    const map = {
      Available: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Inspected: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      "Checked-In": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Paid: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Completed: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      "On Duty": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Present: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      "In Stock": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
      Confirmed: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Occupied: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Reserved: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Assigned: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Upcoming: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
      Pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      Dirty: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      Unpaid: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      "Low Stock": "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      "On Break": "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      High: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
      Cleaning: "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      "In Progress": "bg-violet-500/10 text-violet-600 dark:text-violet-400",
      Maintenance: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      Cancelled: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      Urgent: "bg-rose-500/10 text-rose-600 dark:text-rose-400",
      "Checked-Out": "bg-slate-500/10 text-slate-600 dark:text-slate-400",
      Normal: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
      Low: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
    };
    return (
      <span
        className={`inline-flex items-center whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-medium ${
          map[status] || "bg-slate-500/10 text-slate-600"
        }`}
      >
        {status}
      </span>
    );
  };

  // Calculations
  const getFolioTotal = (res) => {
    const fb = res.fbCharges.reduce((s, x) => s + x.amount, 0);
    const act = res.activityCharges.reduce((s, x) => s + x.amount, 0);
    return res.roomTotal + fb + act;
  };

  const getPaidAmount = (res) =>
    res.payments.reduce((s, p) => s + p.amount, 0);

  const isRoomDoubleBooked = (roomId, checkIn, checkOut, ignoreId = null) =>
    reservations.some(
      (r) =>
        r.id !== ignoreId &&
        r.roomId === Number(roomId) &&
        !["Cancelled", "Checked-Out"].includes(r.status) &&
        r.checkIn < checkOut &&
        r.checkOut > checkIn,
    );

  // Ready & Non-Overlapping Rooms for Walk-In Room Modal
  const readyWalkInRooms = useMemo(() => {
    return rooms.filter(
      (rm) =>
        ["Available", "Inspected"].includes(rm.status) &&
        !isRoomDoubleBooked(rm.id, walkInRoomForm.checkIn, walkInRoomForm.checkOut),
    );
  }, [rooms, reservations, walkInRoomForm.checkIn, walkInRoomForm.checkOut]);

  const inHouseReservations = useMemo(
    () => reservations.filter((r) => r.status === "Checked-In"),
    [reservations],
  );

  // Dashboard Metrics
  const stats = useMemo(() => {
    const lowStock = supplies.filter((s) => s.qty <= s.minQty).length;
    return {
      totalRooms: rooms.length,
      availableRooms: rooms.filter((r) => r.status === "Available").length,
      occupiedRooms: rooms.filter((r) => r.status === "Occupied").length,
      reservedRooms: rooms.filter((r) => r.status === "Reserved").length,
      todayArrivals: reservations.filter(
        (r) => r.checkIn === TODAY && r.status === "Confirmed",
      ),
      todayDepartures: reservations.filter(
        (r) => r.checkOut === TODAY && r.status === "Checked-In",
      ),
      pendingRes: reservations.filter((r) => r.status === "Pending").length,
      pendingTasks: tasks.filter((x) => x.status !== "Completed").length,
      unpaidBills: reservations.filter(
        (r) => r.status !== "Cancelled" && r.paymentStatus === "Unpaid",
      ).length,
      dirtyRooms: rooms.filter((r) => ["Dirty", "Cleaning"].includes(r.status)).length,
      lowStock,
    };
  }, [rooms, reservations, tasks, supplies]);

  // Open Direct / Walk-In Modal Helper
  const openDirectModal = (mode = "room") => {
    setDirectMode(mode);
    const firstReady = rooms.find((rm) => ["Available", "Inspected"].includes(rm.status));
    if (firstReady) {
      setWalkInRoomForm((prev) => ({ ...prev, roomId: firstReady.id }));
    }
    if (inHouseReservations[0]) {
      setDirectServiceForm((prev) => ({
        ...prev,
        reservationId: inHouseReservations[0].id,
      }));
    }
    setDirectModalOpen(true);
  };

  // Handler: Mode 1 — Express Walk-In Room Check-In / Reservation
  const handleDirectWalkInRoom = (e) => {
    e.preventDefault();
    if (walkInRoomForm.checkOut <= walkInRoomForm.checkIn) {
      notify("Check-out date must be after check-in date.");
      return;
    }

    const selectedRoom = rooms.find((r) => r.id === Number(walkInRoomForm.roomId));
    if (!selectedRoom || !["Available", "Inspected"].includes(selectedRoom.status)) {
      notify("Selected room is not ready for walk-in check-in.");
      return;
    }
    if (isRoomDoubleBooked(selectedRoom.id, walkInRoomForm.checkIn, walkInRoomForm.checkOut)) {
      notify("Double booking prevented: Room is already reserved for these dates.");
      return;
    }

    let guestObj;
    if (walkInRoomForm.isNewGuest) {
      guestObj = {
        id: `G-${Date.now().toString().slice(-4)}`,
        name: walkInRoomForm.newGuestName.trim(),
        phone: walkInRoomForm.newGuestPhone.trim(),
        email: "walkin@guest.local",
        nationality: walkInRoomForm.newGuestNationality.trim() || "Cambodian",
        idNumber: walkInRoomForm.newGuestIdNumber.trim() || "PENDING-ID",
        preferences: "Walk-in guest",
        specialRequests: "",
        staysCount: 1,
        history: [],
      };
      setGuests((prev) => [guestObj, ...prev]);
    } else {
      guestObj = guests.find((g) => g.id === walkInRoomForm.guestId);
    }

    const nights = Math.max(
      1,
      Math.round(
        (new Date(walkInRoomForm.checkOut) - new Date(walkInRoomForm.checkIn)) / 86400000,
      ),
    );
    const roomTotal = selectedRoom.rate * nights;
    const isCheckInNow = walkInRoomForm.actionType === "checkin";
    const isPaidNow = walkInRoomForm.paymentMode === "Pay Now";
    const bookingId = `KSR-2026-${Math.floor(1100 + Math.random() * 8800)}`;

    const newRes = {
      id: bookingId,
      source: "Walk-In",
      guestId: guestObj.id,
      guestName: guestObj.name,
      roomId: selectedRoom.id,
      roomNumber: selectedRoom.number,
      roomCategory: selectedRoom.category,
      bookingDate: TODAY,
      checkIn: walkInRoomForm.checkIn,
      checkOut: walkInRoomForm.checkOut,
      nights,
      guests: Number(walkInRoomForm.guests),
      status: isCheckInNow ? "Checked-In" : "Confirmed",
      paymentStatus: isPaidNow ? "Paid" : "Unpaid",
      roomTotal,
      fbCharges: [],
      activityCharges: [],
      payments: isPaidNow
        ? [
            {
              id: `PAY-${Math.floor(400 + Math.random() * 500)}`,
              method: walkInRoomForm.paymentMethod,
              amount: roomTotal,
              date: TODAY,
              staff: "Rathana Keo",
            },
          ]
        : [],
      logs: [
        `${TODAY} — Walk-in ${isCheckInNow ? "express check-in" : "reservation"} by Rathana Keo${
          isPaidNow ? ` (Paid $${roomTotal} via ${walkInRoomForm.paymentMethod})` : ""
        }`,
      ],
    };

    setReservations((prev) => [newRes, ...prev]);
    setRooms((prev) =>
      prev.map((rm) =>
        rm.id === selectedRoom.id
          ? { ...rm, status: isCheckInNow ? "Occupied" : "Reserved" }
          : rm,
      ),
    );
    setDirectModalOpen(false);
    setWalkInRoomForm((prev) => ({
      ...prev,
      isNewGuest: false,
      newGuestName: "",
      newGuestPhone: "",
      newGuestIdNumber: "",
    }));
    notify(
      isCheckInNow
        ? `Walk-In Checked In: ${guestObj.name} → Room ${selectedRoom.number} (#${bookingId})`
        : `Walk-In Reserved: ${guestObj.name} → Room ${selectedRoom.number} (#${bookingId})`,
    );
  };

  // Handler: Mode 2 — Direct Service / Activity / Day-Pass Booking
  const handleDirectServiceBooking = (e) => {
    e.preventDefault();
    const service = DIRECT_SERVICES.find((s) => s.id === directServiceForm.serviceId);
    if (!service) return;

    const qty = Math.max(1, Number(directServiceForm.quantity || 1));
    const total = service.price * qty;
    const isInHouse = directServiceForm.guestType === "inhouse";
    const chargeToRoom = isInHouse && directServiceForm.billingType === "Charge to Room";

    let targetLabel = directServiceForm.visitorName.trim() || "Walk-In Visitor";
    let targetRoom = "Lobby / Day-Pass";

    if (isInHouse) {
      const activeRes = reservations.find((r) => r.id === directServiceForm.reservationId);
      if (!activeRes) {
        notify("Please select an active in-house guest.");
        return;
      }
      targetLabel = activeRes.guestName;
      targetRoom = activeRes.roomNumber;

      if (chargeToRoom) {
        const isFB = service.dept === "F&B / Room Service";
        setReservations((prev) =>
          prev.map((r) => {
            if (r.id !== activeRes.id) return r;
            const chargeEntry = {
              id: `${isFB ? "FB" : "ACT"}-${Date.now().toString().slice(-3)}`,
              item: `${service.name} x${qty} (${directServiceForm.timeSlot})`,
              amount: total,
              status: "Confirmed",
            };
            return {
              ...r,
              paymentStatus: "Unpaid",
              fbCharges: isFB ? [...r.fbCharges, chargeEntry] : r.fbCharges,
              activityCharges: !isFB ? [...r.activityCharges, chargeEntry] : r.activityCharges,
              logs: [
                `${TODAY} — Added direct service "${service.name} x${qty}" ($${total}) to Room Folio`,
                ...r.logs,
              ],
            };
          }),
        );
      }
    }

    // Automatically dispatch a coordination task to the responsible department
    setTasks((prev) => [
      {
        id: `TSK-${Math.floor(500 + Math.random() * 499)}`,
        room: targetRoom,
        dept: service.dept,
        title: `${service.name} x${qty} — ${targetLabel} (${directServiceForm.timeSlot})`,
        priority: "Normal",
        status: "Assigned",
        notes: `${
          chargeToRoom
            ? "Charged to Room Folio"
            : `Paid $${total} via ${directServiceForm.paymentMethod}`
        }${directServiceForm.notes ? ` · ${directServiceForm.notes}` : ""}`,
        createdAt: "Just now",
      },
      ...prev,
    ]);

    setDirectModalOpen(false);
    setDirectServiceForm((prev) => ({
      ...prev,
      visitorName: "",
      visitorPhone: "",
      notes: "",
    }));
    notify(
      `Booked ${service.name} x${qty} ($${total}) for ${targetLabel} — dispatched to ${service.dept}.`,
    );
  };

  // Standard Room Operational Actions
  const handleCheckIn = (res) => {
    const rm = rooms.find((r) => r.id === res.roomId);
    if (rm && !["Available", "Reserved", "Inspected"].includes(rm.status)) {
      notify(`Cannot check in: Room ${rm.number} is currently ${rm.status}.`);
      return;
    }
    setReservations((p) =>
      p.map((r) =>
        r.id === res.id
          ? {
              ...r,
              status: "Checked-In",
              logs: [`${TODAY} — Checked in by Rathana Keo`, ...r.logs],
            }
          : r,
      ),
    );
    setRooms((p) =>
      p.map((r) => (r.id === res.roomId ? { ...r, status: "Occupied" } : r)),
    );
    notify(`Checked in ${res.guestName} to Room ${res.roomNumber}.`);
  };

  const handleCheckOut = (res) => {
    const balance = getFolioTotal(res) - getPaidAmount(res);
    setConfirmDialog({
      title: `Check Out ${res.guestName}?`,
      message:
        balance > 0
          ? `Outstanding balance is $${balance}. Confirming will settle check-out and mark Room ${res.roomNumber} as Dirty for housekeeping.`
          : `Room ${res.roomNumber} will be marked Dirty and added to the Housekeeping queue.`,
      onConfirm: () => {
        setReservations((p) =>
          p.map((r) =>
            r.id === res.id
              ? {
                  ...r,
                  status: "Checked-Out",
                  paymentStatus: "Paid",
                  logs: [`${TODAY} — Checked out by Rathana Keo`, ...r.logs],
                }
              : r,
          ),
        );
        setRooms((p) =>
          p.map((r) =>
            r.id === res.roomId
              ? { ...r, status: "Dirty", inspection: "Pending" }
              : r,
          ),
        );
        notify(`Checked out ${res.guestName}. Room ${res.roomNumber} marked Dirty.`);
        setConfirmDialog(null);
      },
    });
  };

  const handleRoomChange = (res, newRoomId) => {
    const nextRoom = rooms.find((r) => r.id === Number(newRoomId));
    if (!nextRoom || nextRoom.status !== "Available") return;
    setRooms((p) =>
      p.map((r) => {
        if (r.id === res.roomId) return { ...r, status: "Dirty" };
        if (r.id === nextRoom.id)
          return {
            ...r,
            status: res.status === "Checked-In" ? "Occupied" : "Reserved",
          };
        return r;
      }),
    );
    setReservations((p) =>
      p.map((r) =>
        r.id === res.id
          ? {
              ...r,
              roomId: nextRoom.id,
              roomNumber: nextRoom.number,
              roomCategory: nextRoom.category,
              logs: [
                `${TODAY} — Room changed from ${res.roomNumber} to ${nextRoom.number}`,
                ...r.logs,
              ],
            }
          : r,
      ),
    );
    notify(`Moved ${res.guestName} to Room ${nextRoom.number}.`);
  };

  const handleExtendStay = (res) => {
    const rm = rooms.find((r) => r.id === res.roomId);
    const rate = rm?.rate || 180;
    const nextDate = new Date(res.checkOut);
    nextDate.setDate(nextDate.getDate() + 1);
    const newOut = nextDate.toISOString().slice(0, 10);

    if (isRoomDoubleBooked(res.roomId, res.checkIn, newOut, res.id)) {
      notify(`Cannot extend: Room ${res.roomNumber} is reserved on ${res.checkOut}.`);
      return;
    }
    setReservations((p) =>
      p.map((r) =>
        r.id === res.id
          ? {
              ...r,
              nights: r.nights + 1,
              checkOut: newOut,
              roomTotal: r.roomTotal + rate,
              paymentStatus: "Unpaid",
              logs: [`${TODAY} — Stay extended +1 night (+$${rate})`, ...r.logs],
            }
          : r,
      ),
    );
    notify(`Extended ${res.guestName}'s stay to ${newOut} (+$${rate}).`);
  };

  const handleRecordPayment = (res) => {
    const balance = Math.max(0, getFolioTotal(res) - getPaidAmount(res));
    if (balance === 0) return;
    setReservations((p) =>
      p.map((r) =>
        r.id === res.id
          ? {
              ...r,
              paymentStatus: "Paid",
              payments: [
                ...r.payments,
                {
                  id: `PAY-${Math.floor(300 + Math.random() * 600)}`,
                  method: payMethod,
                  amount: balance,
                  date: TODAY,
                  staff: "Rathana Keo",
                },
              ],
              logs: [
                `${TODAY} — Recorded $${balance} payment (${payMethod})`,
                ...r.logs,
              ],
            }
          : r,
      ),
    );
    notify(`Recorded $${balance} payment via ${payMethod} for #${res.id}.`);
  };

  const advanceHouseStatus = (rm) => {
    const nextMap = {
      Dirty: { status: "Cleaning", inspection: "In Progress" },
      Cleaning: { status: "Inspected", inspection: "Passed" },
      Inspected: { status: "Available", inspection: "Passed" },
      Maintenance: { status: "Dirty", inspection: "Pending" },
    };
    const next = nextMap[rm.status];
    if (!next) return;
    setRooms((p) => p.map((r) => (r.id === rm.id ? { ...r, ...next } : r)));
    notify(`Room ${rm.number} transitioned: ${rm.status} → ${next.status}.`);
  };

  const advanceTaskStatus = (task) => {
    const flow = {
      Pending: "Assigned",
      Assigned: "In Progress",
      "In Progress": "Completed",
    };
    const next = flow[task.status];
    if (!next) return;
    setTasks((p) =>
      p.map((x) => (x.id === task.id ? { ...x, status: next } : x)),
    );
    notify(`Task ${task.id} updated to ${next}.`);
  };

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "room-op", label: "Room Operation", icon: KeyRound, count: stats.occupiedRooms },
    { id: "guests", label: "Guest Look-up", icon: Users },
    { id: "reservations", label: "Web Reservation", icon: Globe, count: stats.pendingRes },
    { id: "house-status", label: "House Status", icon: Sparkles, count: stats.dirtyRooms },
    { id: "tasks", label: "Task Management", icon: ClipboardList, count: stats.pendingTasks },
    { id: "schedules", label: "Staff Schedules", icon: CalendarClock },
    { id: "supplies", label: "Supply Log", icon: Package, count: stats.lowStock },
  ];

  const selectedRes = reservations.find((r) => r.id === selectedResId);
  const selectedGuest = guests.find((g) => g.id === selectedGuestId);

  // Live preview totals for Direct Modal
  const selectedWalkInRoom = rooms.find((r) => r.id === Number(walkInRoomForm.roomId));
  const walkInNights =
    walkInRoomForm.checkOut > walkInRoomForm.checkIn
      ? Math.max(
          1,
          Math.round(
            (new Date(walkInRoomForm.checkOut) - new Date(walkInRoomForm.checkIn)) / 86400000,
          ),
        )
      : 1;
  const walkInEstimatedTotal = (selectedWalkInRoom?.rate || 0) * walkInNights;

  const selectedDirectService = DIRECT_SERVICES.find(
    (s) => s.id === directServiceForm.serviceId,
  );
  const directServiceTotal =
    (selectedDirectService?.price || 0) * Math.max(1, Number(directServiceForm.quantity || 1));

  const renderSidebar = (closeBtn = false) => (
    <div className="flex flex-col h-full">
      <div className={`h-16 px-5 flex items-center justify-between border-b ${t.border}`}>
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#0D7A72] text-white flex items-center justify-center">
            <Waves className="w-4 h-4" />
          </div>
          <div>
            <div className={`text-xs font-bold tracking-wide leading-none ${t.textMain}`}>
              KHYAL SAMUT
            </div>
            <div className={`text-[11px] mt-0.5 ${t.textSub}`}>Front Desk Portal</div>
          </div>
        </div>
        {closeBtn && (
          <button onClick={() => setMobileNav(false)} className={`p-1.5 rounded-lg ${t.navIdle}`}>
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((it) => {
          const Icon = it.icon;
          const active = tab === it.id;
          return (
            <button
              key={it.id}
              onClick={() => {
                setTab(it.id);
                setMobileNav(false);
              }}
              className={`w-full h-10 px-3 rounded-lg text-sm flex items-center justify-between cursor-pointer transition-colors ${
                active ? t.navActive : t.navIdle
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{it.label}</span>
              </span>
              {it.count > 0 && (
                <span
                  className={`text-xs font-mono px-1.5 py-0.5 rounded-md ${
                    active
                      ? "bg-white/20 text-current"
                      : isDark
                        ? "bg-white/10 text-slate-300"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {it.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className={`p-3 border-t ${t.border}`}>
        <div className="flex items-center justify-between gap-2 px-2 py-1.5">
          <div className="min-w-0">
            <div className={`text-xs font-semibold truncate ${t.textMain}`}>Rathana Keo</div>
            <div className={`text-[11px] truncate ${t.textSub}`}>Front Desk · Morning Shift</div>
          </div>
          <button
            onClick={onSignOut}
            title="Sign Out"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex ${t.page}`}>
      {/* Desktop Sidebar */}
      <aside className={`hidden lg:block sticky top-0 h-screen w-64 shrink-0 border-r ${t.sidebar}`}>
        {renderSidebar(false)}
      </aside>

      {/* Mobile Sidebar */}
      {mobileNav && (
        <div onClick={() => setMobileNav(false)} className="fixed inset-0 z-50 lg:hidden bg-black/50 flex">
          <aside onClick={(e) => e.stopPropagation()} className={`w-64 h-full border-r ${t.sidebar}`}>
            {renderSidebar(true)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className={`sticky top-0 z-30 h-16 px-4 sm:px-8 border-b flex items-center justify-between gap-3 ${t.header}`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNav(true)}
              className={`lg:hidden p-2 rounded-lg border cursor-pointer ${t.outlineBtn}`}
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className={`text-lg font-semibold truncate ${t.textMain}`}>
              {navItems.find((n) => n.id === tab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative hidden md:block w-56">
              <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${t.textSub}`} />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search booking, guest, room..."
                className={`w-full h-9 pl-9 pr-3 rounded-lg border text-xs focus:outline-none ${t.input}`}
              />
            </div>

            {/* Persistent Quick Action for Direct / Walk-In Guests */}
            <button
              onClick={() => openDirectModal("room")}
              className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${t.primaryBtn}`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>+ Direct / Walk-In</span>
            </button>

            <button
              onClick={() => setIsDark(!isDark)}
              className={`h-9 w-9 rounded-lg border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
              title="Toggle Theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setTab("dashboard")}
              className={`relative h-9 w-9 rounded-lg border flex items-center justify-center cursor-pointer ${t.outlineBtn}`}
              title="Notifications"
            >
              <Bell className="w-4 h-4" />
              {stats.lowStock + stats.pendingRes > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-500" />
              )}
            </button>
          </div>
        </header>

        {toastMsg && (
          <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-lg bg-[#0D7A72] text-white text-xs font-medium shadow-lg">
            {toastMsg}
          </div>
        )}

        <main className="p-5 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* 1. DASHBOARD */}
          {tab === "dashboard" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { label: "Total Rooms", value: stats.totalRooms, go: "house-status" },
                  { label: "Available Rooms", value: stats.availableRooms, go: "house-status" },
                  { label: "Occupied Rooms", value: stats.occupiedRooms, go: "room-op" },
                  { label: "Reserved Rooms", value: stats.reservedRooms, go: "reservations" },
                  { label: "Today's Arrivals", value: stats.todayArrivals.length, go: "room-op" },
                  { label: "Today's Departures", value: stats.todayDepartures.length, go: "room-op" },
                  { label: "Pending Reservations", value: stats.pendingRes, go: "reservations" },
                  { label: "Pending Requests / Unpaid", value: `${stats.pendingTasks} / ${stats.unpaidBills}`, go: "tasks" },
                ].map((k) => (
                  <button
                    key={k.label}
                    onClick={() => setTab(k.go)}
                    className={`p-4 rounded-xl border text-left cursor-pointer transition-colors ${t.card} ${t.rowHover}`}
                  >
                    <div className={`text-xs font-medium ${t.textSub}`}>{k.label}</div>
                    <div className={`text-2xl font-bold font-mono mt-1.5 ${t.textMain}`}>{k.value}</div>
                  </button>
                ))}
              </div>

              <div className="grid lg:grid-cols-3 gap-6">
                <div className={`lg:col-span-2 rounded-xl border overflow-hidden ${t.card}`}>
                  <div className={`px-5 py-4 border-b flex items-center justify-between ${t.border}`}>
                    <h2 className={`text-sm font-semibold ${t.textMain}`}>Today&apos;s Arrivals &amp; Departures</h2>
                    <button onClick={() => setTab("room-op")} className="text-xs font-medium text-[#0D7A72] hover:underline cursor-pointer">
                      Open Room Operation
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                        <tr>
                          <th className="px-5 py-3">Guest / Booking</th>
                          <th className="px-5 py-3">Room</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y ${t.divider}`}>
                        {[...stats.todayArrivals, ...stats.todayDepartures].map((r) => (
                          <tr key={r.id} className={t.rowHover}>
                            <td className="px-5 py-3.5">
                              <div className={`font-medium ${t.textMain}`}>{r.guestName}</div>
                              <div className={`text-xs font-mono ${t.textSub}`}>{r.id}</div>
                            </td>
                            <td className="px-5 py-3.5 text-xs">{r.roomNumber} · {r.roomCategory}</td>
                            <td className="px-5 py-3.5">
                              {badge(r.status === "Confirmed" ? "Confirmed" : "Checked-In")}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              {r.status === "Confirmed" ? (
                                <button onClick={() => handleCheckIn(r)} className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}>
                                  Check In
                                </button>
                              ) : (
                                <button onClick={() => handleCheckOut(r)} className="h-8 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium cursor-pointer">
                                  Check Out
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className={`rounded-xl border overflow-hidden ${t.card}`}>
                  <div className={`px-5 py-4 border-b ${t.border}`}>
                    <h2 className={`text-sm font-semibold ${t.textMain}`}>Recent Activity &amp; Alerts</h2>
                  </div>
                  <div className={`divide-y ${t.divider}`}>
                    {activities.slice(0, 6).map((a) => (
                      <div key={a.id} className="px-5 py-3 text-xs">
                        <div className={t.textMain}>{a.text}</div>
                        <div className={`mt-1 text-[11px] ${t.textSub}`}>{a.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. ROOM OPERATION */}
          {tab === "room-op" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {["All", "Confirmed", "Checked-In", "Checked-Out"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setOpFilter(f)}
                      className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer ${
                        opFilter === f ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => openDirectModal("service")}
                  className={`h-8 px-3.5 rounded-lg border text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.outlineBtn}`}
                >
                  <Compass className="w-3.5 h-3.5" /> Book Guest Service / Activity
                </button>
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                    <tr>
                      <th className="px-5 py-3">Booking / Guest</th>
                      <th className="px-5 py-3">Room &amp; Stay</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3">Folio Balance</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {reservations
                      .filter(
                        (r) =>
                          r.status !== "Cancelled" &&
                          (opFilter === "All" || r.status === opFilter) &&
                          (!search.trim() ||
                            r.guestName.toLowerCase().includes(search.toLowerCase()) ||
                            r.id.toLowerCase().includes(search.toLowerCase()) ||
                            r.roomNumber.toLowerCase().includes(search.toLowerCase())),
                      )
                      .map((r) => {
                        const total = getFolioTotal(r);
                        const balance = total - getPaidAmount(r);
                        return (
                          <tr key={r.id} className={t.rowHover}>
                            <td className="px-5 py-4">
                              <div className={`font-medium ${t.textMain}`}>{r.guestName}</div>
                              <div className={`text-xs font-mono ${t.textSub}`}>{r.id} · {r.source}</div>
                            </td>
                            <td className="px-5 py-4 text-xs">
                              <div className={`font-medium ${t.textMain}`}>{r.roomNumber} · {r.roomCategory}</div>
                              <div className={t.textSub}>{r.checkIn} → {r.checkOut} ({r.nights}n)</div>
                            </td>
                            <td className="px-5 py-4">
                              <div className="flex flex-wrap gap-1.5">
                                {badge(r.status)}
                                {badge(balance > 0 ? "Unpaid" : "Paid")}
                              </div>
                            </td>
                            <td className="px-5 py-4 font-mono text-xs">
                              <div className={`font-semibold ${t.textMain}`}>${total}</div>
                              <div className={t.textSub}>Due: ${balance}</div>
                            </td>
                            <td className="px-5 py-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  onClick={() => setSelectedResId(r.id)}
                                  className={`h-8 px-3 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  Manage / Folio
                                </button>
                                {r.status === "Confirmed" && (
                                  <button onClick={() => handleCheckIn(r)} className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}>
                                    Check In
                                  </button>
                                )}
                                {r.status === "Checked-In" && (
                                  <button onClick={() => handleCheckOut(r)} className="h-8 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium cursor-pointer">
                                    Check Out
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. GUEST LOOK-UP */}
          {tab === "guests" && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    setGuestForm({ id: null, name: "", phone: "", email: "", nationality: "", idNumber: "", preferences: "", specialRequests: "" });
                    setGuestModal(true);
                  }}
                  className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" /> Register Guest
                </button>
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                    <tr>
                      <th className="px-5 py-3">Guest Name</th>
                      <th className="px-5 py-3">Contact</th>
                      <th className="px-5 py-3">Nationality</th>
                      <th className="px-5 py-3">ID / Passport (Protected)</th>
                      <th className="px-5 py-3 text-right">Profile</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {guests
                      .filter(
                        (g) =>
                          !search.trim() ||
                          g.name.toLowerCase().includes(search.toLowerCase()) ||
                          g.phone.includes(search) ||
                          g.email.toLowerCase().includes(search.toLowerCase()) ||
                          g.nationality.toLowerCase().includes(search.toLowerCase()),
                      )
                      .map((g) => (
                        <tr key={g.id} className={t.rowHover}>
                          <td className="px-5 py-3.5">
                            <div className={`font-medium ${t.textMain}`}>{g.name}</div>
                            <div className={`text-xs ${t.textSub}`}>{g.staysCount} stays</div>
                          </td>
                          <td className="px-5 py-3.5 text-xs">
                            <div className={t.textMain}>{g.phone}</div>
                            <div className={t.textSub}>{g.email}</div>
                          </td>
                          <td className={`px-5 py-3.5 text-xs ${t.textMain}`}>{g.nationality}</td>
                          <td className="px-5 py-3.5 text-xs font-mono">
                            <div className="inline-flex items-center gap-2">
                              <span>{revealedIds[g.id] ? g.idNumber : `••••••${g.idNumber.slice(-4)}`}</span>
                              <button
                                onClick={() =>
                                  setRevealedIds((p) => ({ ...p, [g.id]: !p[g.id] }))
                                }
                                className={`p-1 rounded border cursor-pointer ${t.outlineBtn}`}
                                title="Reveal/Mask ID"
                              >
                                {revealedIds[g.id] ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                              </button>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <button
                              onClick={() => setSelectedGuestId(g.id)}
                              className={`h-8 px-3 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                            >
                              View History
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 4. WEB RESERVATION */}
          {tab === "reservations" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {["All", "Pending", "Confirmed", "Cancelled"].map((f) => (
                    <button
                      key={f}
                      onClick={() => setResFilter(f)}
                      className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer ${
                        resFilter === f ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                  <input
                    type="date"
                    value={bookingDateFilter}
                    onChange={(e) => setBookingDateFilter(e.target.value)}
                    title="Filter by Booking Date"
                    className={`h-8 px-2.5 rounded-lg border text-xs ${t.input}`}
                  />
                  <input
                    type="date"
                    value={checkInDateFilter}
                    onChange={(e) => setCheckInDateFilter(e.target.value)}
                    title="Filter by Check-In Date"
                    className={`h-8 px-2.5 rounded-lg border text-xs ${t.input}`}
                  />
                </div>
                <button
                  onClick={() => openDirectModal("room")}
                  className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" /> Walk-In Reservation
                </button>
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                    <tr>
                      <th className="px-5 py-3">Booking / Source</th>
                      <th className="px-5 py-3">Guest &amp; Room</th>
                      <th className="px-5 py-3">Dates</th>
                      <th className="px-5 py-3">Status &amp; Payment</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {reservations
                      .filter(
                        (r) =>
                          (resFilter === "All" || r.status === resFilter) &&
                          (!bookingDateFilter || r.bookingDate === bookingDateFilter) &&
                          (!checkInDateFilter || r.checkIn === checkInDateFilter) &&
                          (!search.trim() ||
                            r.guestName.toLowerCase().includes(search.toLowerCase()) ||
                            r.id.toLowerCase().includes(search.toLowerCase())),
                      )
                      .map((r) => (
                        <tr key={r.id} className={t.rowHover}>
                          <td className="px-5 py-4">
                            <div className={`font-mono text-xs font-semibold ${t.textMain}`}>{r.id}</div>
                            <div className={`text-xs ${t.textSub}`}>{r.source} · Booked {r.bookingDate}</div>
                          </td>
                          <td className="px-5 py-4 text-xs">
                            <div className={`font-medium ${t.textMain}`}>{r.guestName}</div>
                            <div className={t.textSub}>{r.roomNumber} ({r.roomCategory})</div>
                          </td>
                          <td className={`px-5 py-4 text-xs font-mono ${t.textMain}`}>
                            {r.checkIn} → {r.checkOut}
                          </td>
                          <td className="px-5 py-4">
                            <div className="flex flex-wrap gap-1.5">
                              {badge(r.status)}
                              {badge(r.paymentStatus)}
                            </div>
                          </td>
                          <td className="px-5 py-4 text-right">
                            <div className="inline-flex gap-2">
                              {r.status === "Pending" && (
                                <button
                                  onClick={() => {
                                    setReservations((p) =>
                                      p.map((x) => (x.id === r.id ? { ...x, status: "Confirmed" } : x)),
                                    );
                                    setRooms((p) =>
                                      p.map((rm) => (rm.id === r.roomId ? { ...rm, status: "Reserved" } : rm)),
                                    );
                                    notify(`Confirmed reservation #${r.id}.`);
                                  }}
                                  className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                >
                                  Confirm
                                </button>
                              )}
                              {["Pending", "Confirmed"].includes(r.status) && (
                                <button
                                  onClick={() =>
                                    setConfirmDialog({
                                      title: `Cancel Reservation #${r.id}?`,
                                      message: `This will cancel ${r.guestName}'s booking according to resort policy and release Room ${r.roomNumber}.`,
                                      onConfirm: () => {
                                        setReservations((p) =>
                                          p.map((x) => (x.id === r.id ? { ...x, status: "Cancelled" } : x)),
                                        );
                                        setRooms((p) =>
                                          p.map((rm) =>
                                            rm.id === r.roomId && rm.status === "Reserved"
                                              ? { ...rm, status: "Available" }
                                              : rm,
                                          ),
                                        );
                                        notify(`Cancelled reservation #${r.id}.`);
                                        setConfirmDialog(null);
                                      },
                                    })
                                  }
                                  className="h-8 px-3 rounded-lg border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 text-xs cursor-pointer"
                                >
                                  Cancel
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. HOUSE STATUS */}
          {tab === "house-status" && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-2">
                {["All", "Available", "Occupied", "Reserved", "Dirty", "Cleaning", "Inspected", "Maintenance"].map((st) => (
                  <button
                    key={st}
                    onClick={() => setHouseFilter(st)}
                    className={`h-8 px-3 rounded-lg text-xs border cursor-pointer ${
                      houseFilter === st ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                    <tr>
                      <th className="px-5 py-3">Room</th>
                      <th className="px-5 py-3">Housekeeper</th>
                      <th className="px-5 py-3">Inspection</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Authorized Workflow</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {rooms
                      .filter(
                        (r) =>
                          (houseFilter === "All" || r.status === houseFilter) &&
                          (!search.trim() || r.number.toLowerCase().includes(search.toLowerCase())),
                      )
                      .map((rm) => (
                        <tr key={rm.id} className={t.rowHover}>
                          <td className="px-5 py-3.5">
                            <span className={`font-mono font-semibold mr-2 ${t.textMain}`}>{rm.number}</span>
                            <span className={`text-xs ${t.textSub}`}>{rm.category} · {rm.floor}</span>
                          </td>
                          <td className={`px-5 py-3.5 text-xs ${t.textMain}`}>{rm.housekeeper}</td>
                          <td className={`px-5 py-3.5 text-xs ${t.textSub}`}>{rm.inspection}</td>
                          <td className="px-5 py-3.5">{badge(rm.status)}</td>
                          <td className="px-5 py-3.5 text-right">
                            <div className="inline-flex gap-2">
                              {["Dirty", "Cleaning", "Inspected", "Maintenance"].includes(rm.status) && (
                                <button
                                  onClick={() => advanceHouseStatus(rm)}
                                  className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                >
                                  {rm.status === "Dirty"
                                    ? "Start Cleaning"
                                    : rm.status === "Cleaning"
                                      ? "Mark Inspected"
                                      : rm.status === "Inspected"
                                        ? "Set Available"
                                        : "Clear Maintenance"}
                                </button>
                              )}
                              {rm.status !== "Maintenance" && rm.status !== "Occupied" && (
                                <button
                                  onClick={() => {
                                    setMaintModal(rm);
                                    setMaintIssue("");
                                  }}
                                  className={`h-8 px-2.5 rounded-lg border text-xs inline-flex items-center gap-1 cursor-pointer ${t.outlineBtn}`}
                                  title="Report Maintenance"
                                >
                                  <Wrench className="w-3.5 h-3.5" /> Report Issue
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. TASK MANAGEMENT */}
          {tab === "tasks" && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={taskDeptFilter}
                    onChange={(e) => setTaskDeptFilter(e.target.value)}
                    className={`h-8 px-3 rounded-lg border text-xs focus:outline-none ${t.input}`}
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                  {["All", "Pending", "Assigned", "In Progress", "Completed"].map((st) => (
                    <button
                      key={st}
                      onClick={() => setTaskStatusFilter(st)}
                      className={`h-8 px-3 rounded-lg text-xs border cursor-pointer ${
                        taskStatusFilter === st ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => setTaskModal(true)}
                  className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                >
                  <Plus className="w-3.5 h-3.5" /> New Guest Request
                </button>
              </div>

              <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                <table className="w-full text-sm text-left">
                  <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                    <tr>
                      <th className="px-5 py-3">Room / Dept</th>
                      <th className="px-5 py-3">Request &amp; Notes</th>
                      <th className="px-5 py-3">Priority</th>
                      <th className="px-5 py-3">Status</th>
                      <th className="px-5 py-3 text-right">Workflow</th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${t.divider}`}>
                    {tasks
                      .filter(
                        (x) =>
                          (taskDeptFilter === "All Departments" || x.dept === taskDeptFilter) &&
                          (taskStatusFilter === "All" || x.status === taskStatusFilter) &&
                          (!search.trim() ||
                            x.title.toLowerCase().includes(search.toLowerCase()) ||
                            x.room.toLowerCase().includes(search.toLowerCase())),
                      )
                      .map((x) => (
                        <tr key={x.id} className={t.rowHover}>
                          <td className="px-5 py-4">
                            <div className={`font-mono font-semibold text-xs ${t.textMain}`}>{x.room}</div>
                            <div className={`text-xs ${t.textSub}`}>{x.dept}</div>
                          </td>
                          <td className="px-5 py-4 text-xs">
                            <div className={`font-medium ${t.textMain}`}>{x.title}</div>
                            <div className={t.textSub}>{x.notes} · {x.createdAt}</div>
                          </td>
                          <td className="px-5 py-4">{badge(x.priority)}</td>
                          <td className="px-5 py-4">{badge(x.status)}</td>
                          <td className="px-5 py-4 text-right">
                            {x.status !== "Completed" && (
                              <button
                                onClick={() => advanceTaskStatus(x)}
                                className={`h-8 px-3 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                              >
                                {x.status === "Pending"
                                  ? "Assign"
                                  : x.status === "Assigned"
                                    ? "Start"
                                    : "Complete"}
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. STAFF SCHEDULES (Operational Only — No Payroll) */}
          {tab === "schedules" && (
            <div className="space-y-4">
              <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-3 ${t.card}`}>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-[#0D7A72]" />
                  <div>
                    <div className={`text-sm font-semibold ${t.textMain}`}>Current Shift: Morning (07:00 - 15:00)</div>
                    <div className={`text-xs ${t.textSub}`}>
                      {schedules.filter((s) => s.status === "On Duty").length} staff currently on duty
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    const now = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
                    setAttendance((p) => [
                      { id: `ATT-${Date.now()}`, date: TODAY, staff: "Rathana Keo", dept: "Front Desk", shift: "Morning", clockIn: now, clockOut: "—", status: "Present" },
                      ...p,
                    ]);
                    notify(`Recorded attendance check-in at ${now}.`);
                  }}
                  className={`h-9 px-3.5 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                >
                  Record My Attendance
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex gap-2">
                  <button
                    onClick={() => setSchedSubTab("roster")}
                    className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer ${
                      schedSubTab === "roster" ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                    }`}
                  >
                    Shift Roster
                  </button>
                  <button
                    onClick={() => setSchedSubTab("attendance")}
                    className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer ${
                      schedSubTab === "attendance" ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                    }`}
                  >
                    Attendance History
                  </button>
                </div>

                {schedSubTab === "roster" && (
                  <div className="flex flex-wrap gap-2">
                    <select
                      value={schedDeptFilter}
                      onChange={(e) => setSchedDeptFilter(e.target.value)}
                      className={`h-8 px-3 rounded-lg border text-xs focus:outline-none ${t.input}`}
                    >
                      {DEPARTMENTS.map((d) => (
                        <option key={d}>{d}</option>
                      ))}
                    </select>
                    <select
                      value={schedShiftFilter}
                      onChange={(e) => setSchedShiftFilter(e.target.value)}
                      className={`h-8 px-3 rounded-lg border text-xs focus:outline-none ${t.input}`}
                    >
                      <option>All</option>
                      <option>Morning</option>
                      <option>Afternoon</option>
                      <option>Night</option>
                    </select>
                  </div>
                )}
              </div>

              {schedSubTab === "roster" ? (
                <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                  <table className="w-full text-sm text-left">
                    <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                      <tr>
                        <th className="px-5 py-3">Staff Member</th>
                        <th className="px-5 py-3">Department</th>
                        <th className="px-5 py-3">Shift &amp; Hours</th>
                        <th className="px-5 py-3">Internal Ext.</th>
                        <th className="px-5 py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${t.divider}`}>
                      {schedules
                        .filter(
                          (s) =>
                            (schedDeptFilter === "All Departments" || s.dept === schedDeptFilter) &&
                            (schedShiftFilter === "All" || s.shift === schedShiftFilter),
                        )
                        .map((s) => (
                          <tr key={s.id} className={t.rowHover}>
                            <td className={`px-5 py-3.5 font-medium ${t.textMain}`}>{s.name}</td>
                            <td className={`px-5 py-3.5 text-xs ${t.textSub}`}>{s.dept}</td>
                            <td className="px-5 py-3.5 text-xs">
                              <span className={t.textMain}>{s.shift}</span> ·{" "}
                              <span className={`font-mono ${t.textSub}`}>{s.hours}</span>
                            </td>
                            <td className={`px-5 py-3.5 text-xs font-mono ${t.textMain}`}>{s.ext}</td>
                            <td className="px-5 py-3.5 text-right">{badge(s.status)}</td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                  <table className="w-full text-sm text-left">
                    <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                      <tr>
                        <th className="px-5 py-3">Date</th>
                        <th className="px-5 py-3">Staff &amp; Dept</th>
                        <th className="px-5 py-3">Clock In</th>
                        <th className="px-5 py-3">Clock Out</th>
                        <th className="px-5 py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${t.divider}`}>
                      {attendance.map((a) => (
                        <tr key={a.id} className={t.rowHover}>
                          <td className={`px-5 py-3.5 text-xs font-mono ${t.textMain}`}>{a.date}</td>
                          <td className="px-5 py-3.5 text-xs">
                            <span className={`font-medium ${t.textMain}`}>{a.staff}</span> ·{" "}
                            <span className={t.textSub}>{a.dept}</span>
                          </td>
                          <td className={`px-5 py-3.5 text-xs font-mono ${t.textMain}`}>{a.clockIn}</td>
                          <td className={`px-5 py-3.5 text-xs font-mono ${t.textSub}`}>{a.clockOut}</td>
                          <td className="px-5 py-3.5 text-right">{badge(a.status)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* 8. SUPPLY LOG */}
          {tab === "supplies" && (
            <div className="space-y-4">
              {stats.lowStock > 0 && (
                <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/10 flex items-center gap-2.5 text-xs text-amber-700 dark:text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    <strong>{stats.lowStock} supply items</strong> are below minimum stock levels. Request restock soon.
                  </span>
                </div>
              )}

              <div className="flex gap-2">
                <button
                  onClick={() => setSupplySubTab("inventory")}
                  className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer ${
                    supplySubTab === "inventory" ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                  }`}
                >
                  Available Supplies
                </button>
                <button
                  onClick={() => setSupplySubTab("history")}
                  className={`h-8 px-3.5 rounded-lg text-xs border cursor-pointer ${
                    supplySubTab === "history" ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                  }`}
                >
                  Stock Movement History
                </button>
              </div>

              {supplySubTab === "inventory" ? (
                <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                  <table className="w-full text-sm text-left">
                    <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                      <tr>
                        <th className="px-5 py-3">Item</th>
                        <th className="px-5 py-3">Category</th>
                        <th className="px-5 py-3">Stock Qty</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${t.divider}`}>
                      {supplies.map((s) => {
                        const isLow = s.qty <= s.minQty;
                        return (
                          <tr key={s.id} className={t.rowHover}>
                            <td className={`px-5 py-3.5 font-medium ${t.textMain}`}>{s.name}</td>
                            <td className={`px-5 py-3.5 text-xs ${t.textSub}`}>{s.category}</td>
                            <td className={`px-5 py-3.5 font-mono text-xs ${t.textMain}`}>
                              {s.qty} {s.unit} <span className={t.textSub}>(min {s.minQty})</span>
                            </td>
                            <td className="px-5 py-3.5">{badge(isLow ? "Low Stock" : "In Stock")}</td>
                            <td className="px-5 py-3.5 text-right">
                              <div className="inline-flex gap-1.5">
                                <button
                                  onClick={() => {
                                    setSupplyModal({ item: s, type: "Usage" });
                                    setSupplyQty(1);
                                    setSupplyNote("");
                                  }}
                                  className={`h-8 px-2.5 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  Log Usage
                                </button>
                                <button
                                  onClick={() => {
                                    setSupplyModal({ item: s, type: "Requested" });
                                    setSupplyQty(20);
                                    setSupplyNote("");
                                  }}
                                  className={`h-8 px-2.5 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}
                                >
                                  Request
                                </button>
                                <button
                                  onClick={() => {
                                    setSupplyModal({ item: s, type: "Received" });
                                    setSupplyQty(20);
                                    setSupplyNote("");
                                  }}
                                  className={`h-8 px-2.5 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}
                                >
                                  Receive
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className={`rounded-xl border overflow-x-auto ${t.card}`}>
                  <table className="w-full text-sm text-left">
                    <thead className={`text-xs uppercase border-b ${t.tableHead}`}>
                      <tr>
                        <th className="px-5 py-3">Time</th>
                        <th className="px-5 py-3">Item</th>
                        <th className="px-5 py-3">Type</th>
                        <th className="px-5 py-3">Qty Change</th>
                        <th className="px-5 py-3">Note / Staff</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${t.divider}`}>
                      {movements.map((m) => (
                        <tr key={m.id} className={t.rowHover}>
                          <td className={`px-5 py-3.5 text-xs font-mono ${t.textSub}`}>{m.time}</td>
                          <td className={`px-5 py-3.5 font-medium ${t.textMain}`}>{m.item}</td>
                          <td className="px-5 py-3.5">{badge(m.type === "Received" ? "Completed" : m.type === "Usage" ? "Assigned" : "Pending")}</td>
                          <td className={`px-5 py-3.5 font-mono text-xs font-semibold ${m.qty > 0 ? "text-emerald-600" : "text-amber-600"}`}>
                            {m.qty > 0 ? `+${m.qty}` : m.qty}
                          </td>
                          <td className={`px-5 py-3.5 text-xs ${t.textSub}`}>{m.note} · {m.staff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* 2-MODE MODAL: DIRECT / WALK-IN ARRIVAL (ROOM OR SERVICE/ACTIVITY) */}
      {directModalOpen && (
        <div
          onClick={() => setDirectModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`max-w-lg w-full rounded-xl border shadow-xl overflow-hidden ${t.card}`}
          >
            {/* Header + Mode Switcher */}
            <div className={`px-6 py-4 border-b flex items-center justify-between ${t.border}`}>
              <div>
                <h3 className={`text-base font-semibold ${t.textMain}`}>Direct / Walk-In Arrival</h3>
                <p className={`text-xs ${t.textSub}`}>Respond to guests arriving directly at the resort</p>
              </div>
              <button onClick={() => setDirectModalOpen(false)} className={`p-1.5 rounded-lg cursor-pointer ${t.navIdle}`}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className={`grid grid-cols-2 p-2 gap-2 border-b ${t.border}`}>
              <button
                type="button"
                onClick={() => setDirectMode("room")}
                className={`h-9 rounded-lg text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  directMode === "room" ? t.primaryBtn : t.navIdle
                }`}
              >
                <BedDouble className="w-3.5 h-3.5" /> Walk-In Room
              </button>
              <button
                type="button"
                onClick={() => setDirectMode("service")}
                className={`h-9 rounded-lg text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  directMode === "service" ? t.primaryBtn : t.navIdle
                }`}
              >
                <Compass className="w-3.5 h-3.5" /> Direct Service / Day-Pass
              </button>
            </div>

            {/* MODE 1: WALK-IN ROOM (EXPRESS CHECK-IN) */}
            {directMode === "room" && (
              <form onSubmit={handleDirectWalkInRoom} className="p-6 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className={`font-medium ${t.textSub}`}>Guest Details</span>
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setWalkInRoomForm({ ...walkInRoomForm, isNewGuest: false })}
                      className={`h-7 px-2.5 rounded-md border cursor-pointer ${
                        !walkInRoomForm.isNewGuest ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                      }`}
                    >
                      Existing Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => setWalkInRoomForm({ ...walkInRoomForm, isNewGuest: true })}
                      className={`h-7 px-2.5 rounded-md border cursor-pointer ${
                        walkInRoomForm.isNewGuest ? `${t.primaryBtn} border-transparent` : t.outlineBtn
                      }`}
                    >
                      + New Guest
                    </button>
                  </div>
                </div>

                {!walkInRoomForm.isNewGuest ? (
                  <select
                    value={walkInRoomForm.guestId}
                    onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, guestId: e.target.value })}
                    className={`w-full h-10 px-3 rounded-lg border ${t.input}`}
                  >
                    {guests.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name} ({g.phone} · {g.nationality})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      placeholder="Full Name *"
                      value={walkInRoomForm.newGuestName}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, newGuestName: e.target.value })}
                      className={`h-9 px-3 rounded-lg border ${t.input}`}
                    />
                    <input
                      required
                      placeholder="Phone Number *"
                      value={walkInRoomForm.newGuestPhone}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, newGuestPhone: e.target.value })}
                      className={`h-9 px-3 rounded-lg border ${t.input}`}
                    />
                    <input
                      placeholder="Nationality"
                      value={walkInRoomForm.newGuestNationality}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, newGuestNationality: e.target.value })}
                      className={`h-9 px-3 rounded-lg border ${t.input}`}
                    />
                    <input
                      required
                      placeholder="Passport / National ID *"
                      value={walkInRoomForm.newGuestIdNumber}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, newGuestIdNumber: e.target.value })}
                      className={`h-9 px-3 rounded-lg border ${t.input}`}
                    />
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Check-In</label>
                    <input
                      type="date"
                      required
                      value={walkInRoomForm.checkIn}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, checkIn: e.target.value })}
                      className={`w-full h-9 px-2.5 rounded-lg border font-mono ${t.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Check-Out</label>
                    <input
                      type="date"
                      required
                      value={walkInRoomForm.checkOut}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, checkOut: e.target.value })}
                      className={`w-full h-9 px-2.5 rounded-lg border font-mono ${t.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={8}
                      value={walkInRoomForm.guests}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, guests: e.target.value })}
                      className={`w-full h-9 px-3 rounded-lg border font-mono ${t.input}`}
                    />
                  </div>
                </div>

                <div>
                  <label className={`block mb-1 ${t.textSub}`}>
                    Ready Room ({readyWalkInRooms.length} Available / Inspected)
                  </label>
                  <select
                    required
                    value={walkInRoomForm.roomId}
                    onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, roomId: Number(e.target.value) })}
                    className={`w-full h-10 px-3 rounded-lg border ${t.input}`}
                  >
                    {readyWalkInRooms.length === 0 ? (
                      <option value="">No rooms available for these dates</option>
                    ) : (
                      readyWalkInRooms.map((rm) => (
                        <option key={rm.id} value={rm.id}>
                          {rm.number} — {rm.category} (${rm.rate}/night · {rm.status})
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Payment</label>
                    <select
                      value={walkInRoomForm.paymentMode}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, paymentMode: e.target.value })}
                      className={`w-full h-9 px-2.5 rounded-lg border ${t.input}`}
                    >
                      <option>Pay Now</option>
                      <option>Unpaid</option>
                    </select>
                  </div>
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Method</label>
                    <select
                      disabled={walkInRoomForm.paymentMode === "Unpaid"}
                      value={walkInRoomForm.paymentMethod}
                      onChange={(e) => setWalkInRoomForm({ ...walkInRoomForm, paymentMethod: e.target.value })}
                      className={`w-full h-9 px-2.5 rounded-lg border disabled:opacity-50 ${t.input}`}
                    >
                      <option>ABA / KHQR</option>
                      <option>Cash</option>
                      <option>Card</option>
                    </select>
                  </div>
                </div>

                <div className={`p-3 rounded-lg border flex items-center justify-between ${t.border}`}>
                  <span className={t.textSub}>
                    Estimated Stay ({walkInNights} {walkInNights === 1 ? "night" : "nights"})
                  </span>
                  <span className={`text-base font-bold font-mono ${t.textMain}`}>
                    ${walkInEstimatedTotal}
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDirectModalOpen(false)}
                    className={`h-9 px-3.5 rounded-lg border cursor-pointer ${t.outlineBtn}`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    onClick={() => setWalkInRoomForm((p) => ({ ...p, actionType: "reserve" }))}
                    disabled={readyWalkInRooms.length === 0}
                    className={`h-9 px-3.5 rounded-lg border cursor-pointer disabled:opacity-50 ${t.outlineBtn}`}
                  >
                    Reserve Only
                  </button>
                  <button
                    type="submit"
                    onClick={() => setWalkInRoomForm((p) => ({ ...p, actionType: "checkin" }))}
                    disabled={readyWalkInRooms.length === 0}
                    className={`h-9 px-4 rounded-lg cursor-pointer disabled:opacity-50 ${t.primaryBtn}`}
                  >
                    Create &amp; Check In Now
                  </button>
                </div>
              </form>
            )}

            {/* MODE 2: DIRECT SERVICE / ACTIVITY / DAY-PASS */}
            {directMode === "service" && (
              <form onSubmit={handleDirectServiceBooking} className="p-6 space-y-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className={`font-medium ${t.textSub}`}>Guest Type</span>
                  <div className="inline-flex gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDirectServiceForm({
                          ...directServiceForm,
                          guestType: "walkin",
                          billingType: "Pay Now",
                        })
                      }
                      className={`h-7 px-2.5 rounded-md border cursor-pointer ${
                        directServiceForm.guestType === "walkin"
                          ? `${t.primaryBtn} border-transparent`
                          : t.outlineBtn
                      }`}
                    >
                      Walk-In Visitor
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDirectServiceForm({
                          ...directServiceForm,
                          guestType: "inhouse",
                          billingType: "Charge to Room",
                        })
                      }
                      className={`h-7 px-2.5 rounded-md border cursor-pointer ${
                        directServiceForm.guestType === "inhouse"
                          ? `${t.primaryBtn} border-transparent`
                          : t.outlineBtn
                      }`}
                    >
                      In-House Guest
                    </button>
                  </div>
                </div>

                {directServiceForm.guestType === "walkin" ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      required
                      placeholder="Visitor Name *"
                      value={directServiceForm.visitorName}
                      onChange={(e) =>
                        setDirectServiceForm({ ...directServiceForm, visitorName: e.target.value })
                      }
                      className={`h-9 px-3 rounded-lg border ${t.input}`}
                    />
                    <input
                      required
                      placeholder="Phone Number *"
                      value={directServiceForm.visitorPhone}
                      onChange={(e) =>
                        setDirectServiceForm({ ...directServiceForm, visitorPhone: e.target.value })
                      }
                      className={`h-9 px-3 rounded-lg border ${t.input}`}
                    />
                  </div>
                ) : (
                  <select
                    required
                    value={directServiceForm.reservationId}
                    onChange={(e) =>
                      setDirectServiceForm({ ...directServiceForm, reservationId: e.target.value })
                    }
                    className={`w-full h-10 px-3 rounded-lg border ${t.input}`}
                  >
                    {inHouseReservations.length === 0 ? (
                      <option value="">No checked-in guests currently</option>
                    ) : (
                      inHouseReservations.map((r) => (
                        <option key={r.id} value={r.id}>
                          Room {r.roomNumber} — {r.guestName} ({r.id})
                        </option>
                      ))
                    )}
                  </select>
                )}

                <div>
                  <label className={`block mb-1 ${t.textSub}`}>Select Resort Service / Activity</label>
                  <select
                    value={directServiceForm.serviceId}
                    onChange={(e) =>
                      setDirectServiceForm({ ...directServiceForm, serviceId: e.target.value })
                    }
                    className={`w-full h-10 px-3 rounded-lg border ${t.input}`}
                  >
                    {DIRECT_SERVICES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — ${s.price}/{s.unit} ({s.dept})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Quantity / Guests</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={directServiceForm.quantity}
                      onChange={(e) =>
                        setDirectServiceForm({ ...directServiceForm, quantity: e.target.value })
                      }
                      className={`w-full h-9 px-3 rounded-lg border font-mono ${t.input}`}
                    />
                  </div>
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Scheduled Time</label>
                    <input
                      type="time"
                      value={directServiceForm.timeSlot}
                      onChange={(e) =>
                        setDirectServiceForm({ ...directServiceForm, timeSlot: e.target.value })
                      }
                      className={`w-full h-9 px-3 rounded-lg border font-mono ${t.input}`}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Billing</label>
                    <select
                      value={directServiceForm.billingType}
                      onChange={(e) =>
                        setDirectServiceForm({ ...directServiceForm, billingType: e.target.value })
                      }
                      className={`w-full h-9 px-2.5 rounded-lg border ${t.input}`}
                    >
                      <option value="Pay Now">Pay Now</option>
                      {directServiceForm.guestType === "inhouse" && (
                        <option value="Charge to Room">Charge to Room Folio</option>
                      )}
                    </select>
                  </div>
                  <div>
                    <label className={`block mb-1 ${t.textSub}`}>Payment Method</label>
                    <select
                      disabled={directServiceForm.billingType === "Charge to Room"}
                      value={directServiceForm.paymentMethod}
                      onChange={(e) =>
                        setDirectServiceForm({
                          ...directServiceForm,
                          paymentMethod: e.target.value,
                        })
                      }
                      className={`w-full h-9 px-2.5 rounded-lg border disabled:opacity-50 ${t.input}`}
                    >
                      <option>ABA / KHQR</option>
                      <option>Cash</option>
                      <option>Card</option>
                    </select>
                  </div>
                </div>

                <input
                  placeholder="Optional notes (e.g. vegetarian, pickup gate)..."
                  value={directServiceForm.notes}
                  onChange={(e) =>
                    setDirectServiceForm({ ...directServiceForm, notes: e.target.value })
                  }
                  className={`w-full h-9 px-3 rounded-lg border ${t.input}`}
                />

                <div className={`p-3 rounded-lg border flex items-center justify-between ${t.border}`}>
                  <span className={t.textSub}>
                    Total · Dispatches to {selectedDirectService?.dept}
                  </span>
                  <span className={`text-base font-bold font-mono ${t.textMain}`}>
                    ${directServiceTotal}
                  </span>
                </div>

                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setDirectModalOpen(false)}
                    className={`h-9 px-4 rounded-lg border cursor-pointer ${t.outlineBtn}`}
                  >
                    Cancel
                  </button>
                  <button type="submit" className={`h-9 px-4 rounded-lg cursor-pointer ${t.primaryBtn}`}>
                    Confirm Service Booking
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* SLIDE-OVER DRAWER: ROOM OPERATION & INTEGRATED FOLIO */}
      {selectedRes && (
        <div onClick={() => setSelectedResId(null)} className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-lg h-full border-l p-6 overflow-y-auto space-y-5 ${t.card}`}>
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className={`text-base font-semibold ${t.textMain}`}>{selectedRes.guestName}</h3>
                <div className={`text-xs font-mono ${t.textSub}`}>
                  {selectedRes.id} · Room {selectedRes.roomNumber} ({selectedRes.roomCategory})
                </div>
              </div>
              <button onClick={() => setSelectedResId(null)} className={`p-1.5 rounded-lg ${t.navIdle}`}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleExtendStay(selectedRes)}
                className={`h-9 px-3 rounded-lg border text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer ${t.outlineBtn}`}
              >
                <CalendarPlus className="w-3.5 h-3.5" /> Extend +1 Night
              </button>
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) handleRoomChange(selectedRes, e.target.value);
                  e.target.value = "";
                }}
                className={`h-9 px-2.5 rounded-lg border text-xs ${t.input}`}
              >
                <option value="">Change Room (Available)...</option>
                {rooms
                  .filter((rm) => rm.status === "Available")
                  .map((rm) => (
                    <option key={rm.id} value={rm.id}>
                      Move to {rm.number} ({rm.category})
                    </option>
                  ))}
              </select>
            </div>

            <div className={`p-4 rounded-xl border space-y-3 ${t.border}`}>
              <div className={`text-xs font-semibold uppercase ${t.textSub}`}>Guest Folio &amp; Department Charges</div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Room Stay ({selectedRes.nights} nights)</span>
                  <span className="font-mono font-medium">${selectedRes.roomTotal}</span>
                </div>
                {selectedRes.fbCharges.map((f) => (
                  <div key={f.id} className="flex justify-between">
                    <span>F&amp;B: {f.item} ({f.status})</span>
                    <span className="font-mono font-medium">${f.amount}</span>
                  </div>
                ))}
                {selectedRes.activityCharges.map((a) => (
                  <div key={a.id} className="flex justify-between">
                    <span>Activity: {a.item} ({a.status})</span>
                    <span className="font-mono font-medium">${a.amount}</span>
                  </div>
                ))}
                <div className={`pt-2 border-t flex justify-between font-semibold ${t.border}`}>
                  <span>Total / Balance Due</span>
                  <span className="font-mono">
                    ${getFolioTotal(selectedRes)} / Due: ${getFolioTotal(selectedRes) - getPaidAmount(selectedRes)}
                  </span>
                </div>
              </div>

              {getFolioTotal(selectedRes) - getPaidAmount(selectedRes) > 0 && (
                <div className="flex gap-2 pt-2">
                  <select
                    value={payMethod}
                    onChange={(e) => setPayMethod(e.target.value)}
                    className={`h-9 px-2.5 rounded-lg border text-xs flex-1 ${t.input}`}
                  >
                    <option>ABA / KHQR</option>
                    <option>Cash</option>
                    <option>Card</option>
                  </select>
                  <button
                    onClick={() => handleRecordPayment(selectedRes)}
                    className={`h-9 px-3.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer ${t.primaryBtn}`}
                  >
                    <CreditCard className="w-3.5 h-3.5" /> Record Payment
                  </button>
                </div>
              )}
            </div>

            <div>
              <div className={`text-xs font-semibold uppercase mb-2 ${t.textSub}`}>Check-In / Check-Out Audit Log</div>
              <ul className={`space-y-1.5 text-xs ${t.textSub}`}>
                {selectedRes.logs.map((l, i) => (
                  <li key={i}>• {l}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* SLIDE-OVER DRAWER: GUEST PROFILE & HISTORY */}
      {selectedGuest && (
        <div onClick={() => setSelectedGuestId(null)} className="fixed inset-0 z-50 bg-black/50 flex justify-end">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-md h-full border-l p-6 overflow-y-auto space-y-5 ${t.card}`}>
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className={`text-base font-semibold ${t.textMain}`}>{selectedGuest.name}</h3>
                <div className={`text-xs ${t.textSub}`}>{selectedGuest.nationality}</div>
              </div>
              <button onClick={() => setSelectedGuestId(null)} className={`p-1.5 rounded-lg ${t.navIdle}`}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-xs">
              <div><strong>Phone:</strong> {selectedGuest.phone}</div>
              <div><strong>Email:</strong> {selectedGuest.email}</div>
              <div><strong>Preferences:</strong> {selectedGuest.preferences || "None"}</div>
              <div><strong>Special Requests:</strong> {selectedGuest.specialRequests || "None"}</div>
            </div>
            <div>
              <div className={`text-xs font-semibold uppercase mb-2 ${t.textSub}`}>Previous Stay History</div>
              {selectedGuest.history.length === 0 ? (
                <div className={`text-xs ${t.textSub}`}>No previous completed stays.</div>
              ) : (
                selectedGuest.history.map((h) => (
                  <div key={h.bookingId} className={`p-3 rounded-lg border text-xs mb-2 ${t.border}`}>
                    <div className="font-mono font-semibold">{h.bookingId} · Room {h.room}</div>
                    <div className={t.textSub}>{h.dates} · ${h.total}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: REGISTER GUEST */}
      {guestModal && (
        <div onClick={() => setGuestModal(false)} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setGuests((p) => [
                { ...guestForm, id: `G-${Date.now()}`, staysCount: 0, history: [] },
                ...p,
              ]);
              setGuestModal(false);
              notify(`Registered guest ${guestForm.name}.`);
            }}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full p-6 rounded-xl border space-y-3 ${t.card}`}
          >
            <h3 className={`text-base font-semibold ${t.textMain}`}>Register New Guest</h3>
            <input required placeholder="Full Name" value={guestForm.name} onChange={(e) => setGuestForm({ ...guestForm, name: e.target.value })} className={`w-full h-10 px-3 rounded-lg border text-xs ${t.input}`} />
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Phone" value={guestForm.phone} onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })} className={`h-10 px-3 rounded-lg border text-xs ${t.input}`} />
              <input required type="email" placeholder="Email" value={guestForm.email} onChange={(e) => setGuestForm({ ...guestForm, email: e.target.value })} className={`h-10 px-3 rounded-lg border text-xs ${t.input}`} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Nationality" value={guestForm.nationality} onChange={(e) => setGuestForm({ ...guestForm, nationality: e.target.value })} className={`h-10 px-3 rounded-lg border text-xs ${t.input}`} />
              <input required placeholder="Passport / National ID" value={guestForm.idNumber} onChange={(e) => setGuestForm({ ...guestForm, idNumber: e.target.value })} className={`h-10 px-3 rounded-lg border text-xs ${t.input}`} />
            </div>
            <input placeholder="Preferences / Special Requests" value={guestForm.preferences} onChange={(e) => setGuestForm({ ...guestForm, preferences: e.target.value })} className={`w-full h-10 px-3 rounded-lg border text-xs ${t.input}`} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setGuestModal(false)} className={`h-9 px-4 rounded-lg border text-xs ${t.outlineBtn}`}>Cancel</button>
              <button type="submit" className={`h-9 px-4 rounded-lg text-xs ${t.primaryBtn}`}>Save Guest</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: NEW GUEST REQUEST / TASK */}
      {taskModal && (
        <div onClick={() => setTaskModal(false)} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setTasks((p) => [
                { id: `TSK-${Math.floor(410 + Math.random() * 500)}`, ...taskForm, status: "Pending", createdAt: "Just now" },
                ...p,
              ]);
              setTaskModal(false);
              notify(`Created ${taskForm.dept} task for Room ${taskForm.room}.`);
            }}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full p-6 rounded-xl border space-y-3 ${t.card}`}
          >
            <h3 className={`text-base font-semibold ${t.textMain}`}>Create Guest Service Request</h3>
            <div className="grid grid-cols-2 gap-2">
              <input required placeholder="Room (e.g. V-101)" value={taskForm.room} onChange={(e) => setTaskForm({ ...taskForm, room: e.target.value })} className={`h-10 px-3 rounded-lg border text-xs ${t.input}`} />
              <select value={taskForm.dept} onChange={(e) => setTaskForm({ ...taskForm, dept: e.target.value })} className={`h-10 px-3 rounded-lg border text-xs ${t.input}`}>
                {DEPARTMENTS.filter((d) => d !== "All Departments").map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <input required placeholder="Request (e.g. Extra towels, AC repair)" value={taskForm.title} onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })} className={`w-full h-10 px-3 rounded-lg border text-xs ${t.input}`} />
            <select value={taskForm.priority} onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })} className={`w-full h-10 px-3 rounded-lg border text-xs ${t.input}`}>
              <option>Low</option>
              <option>Normal</option>
              <option>High</option>
              <option>Urgent</option>
            </select>
            <textarea rows={2} placeholder="Notes..." value={taskForm.notes} onChange={(e) => setTaskForm({ ...taskForm, notes: e.target.value })} className={`w-full p-3 rounded-lg border text-xs ${t.input}`} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setTaskModal(false)} className={`h-9 px-4 rounded-lg border text-xs ${t.outlineBtn}`}>Cancel</button>
              <button type="submit" className={`h-9 px-4 rounded-lg text-xs ${t.primaryBtn}`}>Create Task</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: REPORT MAINTENANCE */}
      {maintModal && (
        <div onClick={() => setMaintModal(null)} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setRooms((p) =>
                p.map((r) => (r.id === maintModal.id ? { ...r, status: "Maintenance", inspection: maintIssue } : r)),
              );
              setTasks((p) => [
                { id: `TSK-${Date.now().toString().slice(-3)}`, room: maintModal.number, dept: "Maintenance", title: maintIssue, priority: "High", status: "Pending", notes: "Reported from House Status", createdAt: "Just now" },
                ...p,
              ]);
              notify(`Reported maintenance issue for Room ${maintModal.number}.`);
              setMaintModal(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-md w-full p-6 rounded-xl border space-y-3 ${t.card}`}
          >
            <h3 className={`text-base font-semibold ${t.textMain}`}>Report Maintenance — Room {maintModal.number}</h3>
            <textarea required rows={3} placeholder="Describe problem (e.g. AC leak, broken lock)..." value={maintIssue} onChange={(e) => setMaintIssue(e.target.value)} className={`w-full p-3 rounded-lg border text-xs ${t.input}`} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setMaintModal(null)} className={`h-9 px-4 rounded-lg border text-xs ${t.outlineBtn}`}>Cancel</button>
              <button type="submit" className="h-9 px-4 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-medium cursor-pointer">Mark Maintenance</button>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: SUPPLY MOVEMENT */}
      {supplyModal && (
        <div onClick={() => setSupplyModal(null)} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const delta = supplyModal.type === "Usage" ? -Math.abs(Number(supplyQty)) : supplyModal.type === "Received" ? Math.abs(Number(supplyQty)) : 0;
              if (delta !== 0) {
                setSupplies((p) =>
                  p.map((s) => (s.id === supplyModal.item.id ? { ...s, qty: Math.max(0, s.qty + delta) } : s)),
                );
              }
              setMovements((p) => [
                {
                  id: `MV-${Date.now()}`,
                  time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                  item: supplyModal.item.name,
                  type: supplyModal.type,
                  qty: supplyModal.type === "Requested" ? Number(supplyQty) : delta,
                  note: supplyNote || supplyModal.type,
                  staff: "Rathana Keo",
                },
                ...p,
              ]);
              notify(`${supplyModal.type}: ${supplyQty} ${supplyModal.item.unit} of ${supplyModal.item.name}.`);
              setSupplyModal(null);
            }}
            onClick={(e) => e.stopPropagation()}
            className={`max-w-sm w-full p-6 rounded-xl border space-y-3 ${t.card}`}
          >
            <h3 className={`text-base font-semibold ${t.textMain}`}>
              {supplyModal.type} — {supplyModal.item.name}
            </h3>
            <input type="number" min={1} required value={supplyQty} onChange={(e) => setSupplyQty(e.target.value)} className={`w-full h-10 px-3 rounded-lg border text-xs font-mono ${t.input}`} />
            <input placeholder="Note (e.g. Room V-101 or Supplier delivery)" value={supplyNote} onChange={(e) => setSupplyNote(e.target.value)} className={`w-full h-10 px-3 rounded-lg border text-xs ${t.input}`} />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setSupplyModal(false)} className={`h-9 px-4 rounded-lg border text-xs ${t.outlineBtn}`}>Cancel</button>
              <button type="submit" className={`h-9 px-4 rounded-lg text-xs ${t.primaryBtn}`}>Confirm</button>
            </div>
          </form>
        </div>
      )}

      {/* CONFIRMATION DIALOG */}
      {confirmDialog && (
        <div onClick={() => setConfirmDialog(null)} className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div onClick={(e) => e.stopPropagation()} className={`max-w-sm w-full p-6 rounded-xl border space-y-4 ${t.card}`}>
            <h3 className={`text-base font-semibold ${t.textMain}`}>{confirmDialog.title}</h3>
            <p className={`text-xs leading-relaxed ${t.textSub}`}>{confirmDialog.message}</p>
            <div className="flex justify-end gap-2">
              <button onClick={() => setConfirmDialog(null)} className={`h-9 px-4 rounded-lg border text-xs cursor-pointer ${t.outlineBtn}`}>Cancel</button>
              <button onClick={confirmDialog.onConfirm} className={`h-9 px-4 rounded-lg text-xs cursor-pointer ${t.primaryBtn}`}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}