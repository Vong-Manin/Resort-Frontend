/**
 * Mock operational records used by the Front Desk and Owner dashboards:
 * reservations, service schedules, guest requests, staff, inventory,
 * expenses, and audit logs.
 */

export const INITIAL_RESERVATIONS = [
  {
    id: 'SBR-2026-1042', guestName: 'Sophea Sok', guestEmail: 'sophea@example.com', guestPhone: '+855 12 884 201',
    roomId: 'RM-1', roomNumber: 'V-101', roomName: 'Oceanfront Horizon Villa', category: 'Villa',
    checkIn: '2026-12-13', checkOut: '2026-12-16', nights: 3, guests: 2,
    services: ['Artisan Coastal Breakfast'], total: 1177.0,
    status: 'Confirmed', paymentStatus: 'Paid', paymentMethod: 'Bank Transfer',
  },
  {
    id: 'SBR-2026-1043', guestName: 'Claire Moreau', guestEmail: 'claire@example.com', guestPhone: '+33 6 42 19 88 10',
    roomId: 'RM-2', roomNumber: 'V-102', roomName: 'Coastal Cliff Pool Villa', category: 'Villa',
    checkIn: '2026-12-12', checkOut: '2026-12-16', nights: 4, guests: 3,
    services: ['Tide & Stone Couples Spa Ritual'], total: 1545.5,
    status: 'Checked-In', paymentStatus: 'Paid', paymentMethod: 'Credit Card',
  },
  {
    id: 'SBR-2026-1044', guestName: 'David Chen', guestEmail: 'david@example.com', guestPhone: '+65 9120 4482',
    roomId: 'RM-5', roomNumber: 'S-201', roomName: 'Limestone Garden Suite', category: 'Suite',
    checkIn: '2026-12-15', checkOut: '2026-12-17', nights: 2, guests: 2,
    services: [], total: 484.0,
    status: 'Confirmed', paymentStatus: 'Pending', paymentMethod: 'Pay at Resort',
  },
  {
    id: 'SBR-2026-1045', guestName: 'Vannak Pich', guestEmail: 'vannak@example.com', guestPhone: '+855 96 410 339',
    roomId: 'RM-9', roomNumber: 'D-301', roomName: 'Coastal Deluxe King', category: 'Deluxe',
    checkIn: '2026-12-10', checkOut: '2026-12-13', nights: 3, guests: 2,
    services: ['Artisan Coastal Breakfast'], total: 572.0,
    status: 'Checked-Out', paymentStatus: 'Paid', paymentMethod: 'Cash',
  },
];

export const INITIAL_SERVICE_BOOKINGS = [
  { id: 'SB-1', time: '13:30', guest: 'Claire Moreau', room: 'V-102', service: 'Tide & Stone Couples Spa Ritual', staff: 'Sreymom K.', payment: 'Paid', status: 'In Progress' },
  { id: 'SB-2', time: '17:00', guest: 'Sophea Sok', room: 'V-101', service: 'Private Yacht Island Charter', staff: 'Capt. Dara', payment: 'Charge to Room', status: 'Scheduled' },
  { id: 'SB-3', time: '19:00', guest: 'David Chen', room: 'S-201', service: 'Lantern Beachfront Crab Tasting', staff: 'Chef Piseth', payment: 'Charge to Room', status: 'Scheduled' },
];

export const INITIAL_REQUESTS = [
  { id: 'REQ-1', room: 'V-102', guest: 'Claire Moreau', dept: 'Housekeeping', priority: 'Urgent', note: 'Extra hypoallergenic pillows & fresh pool towels', elapsed: '45 mins ago', overdue: true, assigned: 'Bopha N.', status: 'Open' },
  { id: 'REQ-2', room: 'V-101', guest: 'Sophea Sok', dept: 'Front Desk', priority: 'High', note: 'Confirm airport SUV pickup time for Dec 16', elapsed: '18 mins ago', overdue: false, assigned: 'Rathana K.', status: 'In Progress' },
  { id: 'REQ-3', room: 'S-201', guest: 'David Chen', dept: 'F&B', priority: 'Normal', note: 'Chilled coconut water & Kampot fruit basket', elapsed: '10 mins ago', overdue: false, assigned: 'Vichea M.', status: 'Open' },
];

export const DEFAULT_STAFF = [
  { id: 'STF-1', name: 'Rathana Keo', role: 'Front Desk Lead', dept: 'Front Desk', shift: 'Morning', hours: '07:00 – 15:00', status: 'On Duty', phone: '+855 12 301 900' },
  { id: 'STF-2', name: 'Bopha Nhem', role: 'Housekeeping Supervisor', dept: 'Housekeeping', shift: 'Morning', hours: '07:30 – 15:30', status: 'On Duty', phone: '+855 12 442 118' },
  { id: 'STF-3', name: 'Chef Piseth Ouk', role: 'Executive Coastal Chef', dept: 'Dining', shift: 'Split', hours: '10:00 – 21:00', status: 'On Break', phone: '+855 12 778 210' },
  { id: 'STF-4', name: 'Sreymom Kong', role: 'Senior Spa Therapist', dept: 'Spa & Wellness', shift: 'Afternoon', hours: '13:00 – 21:00', status: 'Upcoming', phone: '+855 12 650 329' },
];

export const DEFAULT_INVENTORY = [
  { id: 'INV-1', code: 'LIN-401', name: 'Organic Cotton Bath Towels', category: 'Housekeeping', unit: 'pcs', qty: 48, threshold: 20 },
  { id: 'INV-2', code: 'SPA-202', name: 'Wild Lemongrass Massage Oil', category: 'Spa', unit: 'bottles', qty: 9, threshold: 15 },
  { id: 'INV-3', code: 'BAR-105', name: 'Sparkling Mineral Water', category: 'Minibar', unit: 'boxes', qty: 34, threshold: 12 },
  { id: 'INV-4', code: 'LIN-408', name: 'Egyptian Cotton King Duvet Sets', category: 'Housekeeping', unit: 'sets', qty: 14, threshold: 16 },
];

export const DEFAULT_EXPENSES = [
  { id: 'EXP-1', date: '2026-12-15', title: 'Fresh Kep Crab & Seafood Supply', category: 'Dining Supplies', vendor: 'Kep Bay Fisheries', amount: 860 },
  { id: 'EXP-2', date: '2026-12-12', title: 'Pool Filtration & Salt Service', category: 'Maintenance', vendor: 'Coastal AquaTech', amount: 640 },
  { id: 'EXP-3', date: '2026-12-10', title: 'Electricity & Solar Grid', category: 'Utilities', vendor: 'EDC Kep', amount: 940 },
];

export const DEFAULT_LOGS = [
  { id: 'LOG-1', dateGroup: 'Today — Dec 17, 2026', time: '09:05 AM', actor: 'Sovannarith Chan', role: 'Owner', action: 'Signed in via 2-step security verification', device: 'Mac · Chrome · Phnom Penh', type: 'security' },
  { id: 'LOG-2', dateGroup: 'Today — Dec 17, 2026', time: '08:40 AM', actor: 'Rathana Keo', role: 'Front Desk', action: 'Updated Suite V-101 status to Clean & Ready', device: 'Windows · Edge · Kep Front Desk', type: 'ops' },
  { id: 'LOG-3', dateGroup: 'Today — Dec 17, 2026', time: '08:15 AM', actor: 'System Guard', role: 'System', action: 'Automated daily encrypted backup completed', device: 'Cloud Server · SG-1', type: 'system' },
  { id: 'LOG-4', dateGroup: 'Yesterday — Dec 16, 2026', time: '06:20 PM', actor: 'Sovannarith Chan', role: 'Owner', action: 'Updated Front-Desk Payment Recording permission', device: 'Mac · Chrome · Phnom Penh', type: 'security' },
];

