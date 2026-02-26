import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Todo — Scalekit + Supabase',
  description: 'Todo app with Scalekit auth and Supabase',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-stone-100 text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
