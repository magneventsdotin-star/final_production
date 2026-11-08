import type { Metadata } from 'next';
import './globals.css';
import { ArtistAuthProvider } from '@/contexts/ArtistAuthContext';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'Magnevents Artist Portal',
  description: 'Artist dashboard, client bidding marketplace, and live event tracking.',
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
      <body className="min-h-screen bg-[#1F1D20] text-[#F5F0E9] antialiased">
        <ArtistAuthProvider>
          {children}
          <Toaster
            position="top-right"
            theme="dark"
            toastOptions={{
              style: {
                background: '#252327',
                border: '1px solid rgba(255, 255, 255, 0.12)',
                color: '#F5F0E9',
              },
            }}
          />
        </ArtistAuthProvider>
      </body>
    </html>
  );
}
