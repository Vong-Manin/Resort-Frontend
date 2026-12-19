# Sea Breeze Resort — Next.js App Router + Laravel API Ready

Full multi-role hospitality web application migrated from Vite + React to **Next.js (App Router)** + Tailwind CSS, including:

- **Guest Website (`src/views/guest/`):** Editorial Home with 2-month Check-In / Check-Out picker, Suites, Room Detail, 4-Step Booking Flow with QR Voucher, separate Restaurant & Activities pages, Gallery, About, Contact, and Guest Account.
- **Front Desk Portal (`src/views/admin/AdminDesk.jsx`):** Daily operations, Check-in/out desk, Housekeeping room board, Service schedule, Live guest requests, Staff schedules, and Supply log.
- **Owner Suite (`src/views/owner/OwnerSuite.jsx`):** Animated Revenue vs. Expenses dashboard, Finance ledger, Master reservations, Room availability tape chart, Dynamic rates, Services toggle, Staff & inventory, Front-desk permissions, and Security logs.

## Quick Start

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo Accounts (2FA Code: `202688`)

- **Owner:** `owner@gmail.com` / `owner123`
- **Front Desk:** `admin@gmail.com` / `admin123`
- **Guest:** Any email + password (4+ chars) or Social Login buttons
