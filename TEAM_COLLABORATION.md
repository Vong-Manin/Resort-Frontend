# Sea Breeze Resort — GitHub Team Collaboration Guide (Next.js + Laravel)

## Folder Ownership (Prevent Merge Conflicts)
- `src/components/layout/` (**Shared Header & Footer**): `SiteHeader.jsx`, `SiteFooter.jsx`
- `src/components/common/` (**Shared UI**): `LuxuryDateRangePicker.jsx`, `LuxuryDatePicker.jsx`, `LuxuryReceiptVoucher.jsx`, `NotificationBellMenu.jsx`, `LanguageAndThemeBar.jsx`, `UIPrimitives.jsx`
- `src/components/cards/` (**Cards**): `ShowcaseCards.jsx`
- `src/components/modals/` (**Auth**): `AuthSplitModal.jsx`
- `src/views/guest/` (**Guest Website**): `GuestHome.jsx`, `GuestSuites.jsx`, `GuestRestaurant.jsx`, `GuestActivities.jsx`, `GuestRoomDetail.jsx`, `GuestBookingFlow.jsx`, `GuestGallery.jsx`, `GuestAbout.jsx`, `GuestContact.jsx`, `GuestAccount.jsx`
- `src/views/admin/` (**Front Desk Role**): `AdminDesk.jsx`
- `src/views/owner/` (**Owner Role**): `OwnerSuite.jsx`
- `src/services/api.js` & `database/schema.sql` (**Backend Laravel Engineer**): REST API client and MySQL schema

> Note: View modules live under `src/views/` (not `src/pages/`) so Next.js App Router never confuses component files with legacy Pages Router routes.

## Suggested Git Branches
- `main` — stable integrated branch
- `daro/front-endV1` — Guest UI & Home/Header/Cards
- `feat/frontdesk-owner` — `src/views/admin/AdminDesk.jsx` & `src/views/owner/OwnerSuite.jsx`
- `feat/backend-laravel` — Laravel API + `src/services/api.js` & `database/schema.sql`
