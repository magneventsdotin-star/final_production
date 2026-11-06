"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { ArtistSidebar } from '@/components/dashboard/ArtistSidebar';
import {
  Menu,
  X,
  ShieldCheck,
  Clock,
  AlertTriangle,
  ChevronDown,
  Sparkles,
  Bell,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { artist, loading, switchDemoArtist } = useArtistAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [demoMenuOpen, setDemoMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !artist) {
      router.replace('/login');
    }
  }, [artist, loading, router]);

  if (loading || !artist) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0A0A0A]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-2 border-gold border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-gold/80 tracking-widest font-mono">LOADING ARTIST VAULT...</p>
        </div>
      </div>
    );
  }

  const isVerified = artist.verification_status === 'verified';
  const isPending = artist.verification_status === 'pending_verification';
  const isChangesReq = artist.verification_status === 'changes_requested';

  return (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-row overflow-x-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        <ArtistSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-64 h-full">
            <ArtistSidebar onClose={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 px-4 sm:px-8 border-b border-[#E8B943]/15 bg-[#0A0A0A]/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-cinzel font-bold text-sm sm:text-base text-white">
                Magnevents Artist Suite
              </span>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-gold/15 text-gold text-[10px] font-bold">
                PRO 3.0
              </span>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            {/* Quick Artist Switcher Dropdown (Evaluator Convenience) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white/90 flex items-center gap-2 transition-all"
              >
                <span className="w-2 h-2 rounded-full bg-gold animate-pulse" />
                <span className="max-w-[120px] sm:max-w-none truncate">{artist.stage_name || artist.full_name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-white/50" />
              </button>

              {demoMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#121217] border border-gold/30 shadow-2xl p-2 z-50 text-xs space-y-1">
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-gold/70">
                    Switch Active Persona:
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      switchDemoArtist('artist-001');
                      setDemoMenuOpen(false);
                      toast.success('Switched to DJ Arjun (Verified)');
                    }}
                    className="w-full p-2 rounded-xl hover:bg-gold/15 text-left flex items-center gap-2.5 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-white">DJ Arjun</div>
                      <div className="text-[10px] text-emerald-400 font-semibold">Verified Performer</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      switchDemoArtist('artist-002');
                      setDemoMenuOpen(false);
                      toast.success('Switched to Priya Sharma (Pending)');
                    }}
                    className="w-full p-2 rounded-xl hover:bg-gold/15 text-left flex items-center gap-2.5 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-white">Priya Sharma Live</div>
                      <div className="text-[10px] text-amber-400 font-semibold">Under Review</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      switchDemoArtist('artist-003');
                      setDemoMenuOpen(false);
                      toast.success('Switched to Kabir Sen (Changes Req)');
                    }}
                    className="w-full p-2 rounded-xl hover:bg-gold/15 text-left flex items-center gap-2.5 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-white">The Kabir Sen Col.</div>
                      <div className="text-[10px] text-rose-400 font-semibold">Changes Requested</div>
                    </div>
                  </button>
                </div>
              )}
            </div>

            {/* Verification Status Pill */}
            {isVerified && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Artist
              </span>
            )}
            {isPending && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                Pending Verification
              </span>
            )}
            {isChangesReq && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-bold">
                <AlertTriangle className="w-3.5 h-3.5" />
                Changes Needed
              </span>
            )}
          </div>
        </header>

        {/* Dynamic page content */}
        <main className="p-4 sm:p-8 flex-1 min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}

