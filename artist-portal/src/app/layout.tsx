import type { Metadata } from 'next';
import './globals.css';
import { ArtistAuthProvider } from '@/contexts/ArtistAuthContext';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'Magnevents Artist Portal | Official Artist & Performer Platform',
  description: 'Verified artist dashboard, live event tracking, and client opportunity bidding system.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-[#0A0A0A] text-[#F5F0E9] antialiased">
        <ArtistAuthProvider>
          {children}
          <Toaster
            position="top-right"
            theme="dark"
            toastOptions={{
              style: {
                background: 'rgba(20, 20, 25, 0.95)',
                border: '1px solid rgba(232, 185, 67, 0.25)',
                color: '#F5F0E9',
                backdropFilter: 'blur(16px)',
              },
            }}
          />
        </ArtistAuthProvider>
      </body>
    </html>
  );
}

