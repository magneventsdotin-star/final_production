"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { Loader2 } from 'lucide-react';

export default function RootPage() {
  const router = useRouter();
  const { artist, loading } = useArtistAuth();

  useEffect(() => {
    if (!loading) {
      if (artist) {
        router.replace('/dashboard');
      } else {
        router.replace('/login');
      }
    }
  }, [artist, loading, router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0A0A0A]">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-gold to-gold-700 flex items-center justify-center shadow-gold animate-pulse">
        <span className="font-cinzel text-2xl font-black text-black">M</span>
      </div>
      <div className="mt-6 flex items-center gap-3 text-gold/80">
        <Loader2 className="w-5 h-5 animate-spin" />
        <span className="text-sm font-medium tracking-wide">Connecting to Magnevents Artist Portal...</span>
      </div>
    </div>
  );
}

