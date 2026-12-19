import './globals.css';

export const metadata = {
  title: 'Sea Breeze Resort — Coastal Sanctuary & RMS',
  description:
    'Architectural limestone & teak coastal sanctuary along Kep Bay, Cambodia — Guest Website, Front Desk Portal, and Owner Dashboard.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">{children}</body>
    </html>
  );
}
