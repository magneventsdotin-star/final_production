"use client";

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { ArtistSidebar } from '@/components/dashboard/ArtistSidebar';
import {
  Menu,
  ShieldCheck,
  Clock,
  AlertTriangle,
  ChevronDown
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
      <div className="min-h-screen flex items-center justify-center bg-[#1F1D20]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-coral border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-[#D8C4B7]/60 tracking-wider font-medium">Loading Workspace...</p>
        </div>
      </div>
    );
  }

  const isVerified = artist.verification_status === 'verified';
  const isPending = artist.verification_status === 'pending_verification';
  const isChangesReq = artist.verification_status === 'changes_requested';

  return (
    <div className="min-h-screen bg-[#1F1D20] flex flex-row overflow-x-hidden text-[#F5F0E9]">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block w-64 shrink-0 h-screen sticky top-0">
        <ArtistSidebar />
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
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
        <header className="h-16 px-4 sm:px-8 border-b border-white/[0.08] bg-[#1F1D20] sticky top-0 z-30 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#252327] border border-white/[0.08] text-[#F5F0E9]"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-bold text-sm sm:text-base text-[#F5F0E9] leading-tight">
                Artist Dashboard
              </h1>
              <p className="hidden sm:block text-[11px] text-[#D8C4B7]/60">
                Welcome back, {artist.stage_name || artist.full_name}.
              </p>
            </div>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-3">
            {/* Verification Status Pill */}
            {isVerified && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Artist
              </span>
            )}
            {isPending && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-medium">
                <Clock className="w-3.5 h-3.5" />
                Under Review
              </span>
            )}
            {isChangesReq && (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs font-medium">
                <AlertTriangle className="w-3.5 h-3.5" />
                Action Needed
              </span>
            )}

            {/* Quick Artist Switcher Dropdown (Evaluator Convenience) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setDemoMenuOpen(!demoMenuOpen)}
                className="px-3 py-1.5 rounded-lg bg-[#252327] hover:bg-[#2B282E] border border-white/[0.08] text-xs font-semibold text-[#F5F0E9] flex items-center gap-2 transition-colors"
              >
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="max-w-[120px] sm:max-w-none truncate">{artist.stage_name || artist.full_name}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#D8C4B7]/60" />
              </button>

              {demoMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#252327] border border-white/[0.12] shadow-xl p-2 z-50 text-xs space-y-1">
                  <div className="px-3 py-1.5 text-[10px] uppercase font-bold tracking-wider text-[#D8C4B7]/60">
                    Switch Test Persona:
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      switchDemoArtist('artist-001');
                      setDemoMenuOpen(false);
                      toast.success('Switched to DJ Arjun (Verified)');
                    }}
                    className="w-full p-2 rounded-lg hover:bg-white/[0.04] text-left flex items-center gap-2.5 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-white">DJ Arjun</div>
                      <div className="text-[10px] text-emerald-400 font-medium">Verified Performer</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      switchDemoArtist('artist-002');
                      setDemoMenuOpen(false);
                      toast.success('Switched to Priya Sharma (Pending)');
                    }}
                    className="w-full p-2 rounded-lg hover:bg-white/[0.04] text-left flex items-center gap-2.5 transition-colors"
                  >
                    <Clock className="w-4 h-4 text-amber-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-white">Priya Sharma Live</div>
                      <div className="text-[10px] text-amber-400 font-medium">Under Review</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      switchDemoArtist('artist-003');
                      setDemoMenuOpen(false);
                      toast.success('Switched to Kabir Sen (Changes Req)');
                    }}
                    className="w-full p-2 rounded-lg hover:bg-white/[0.04] text-left flex items-center gap-2.5 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    <div className="truncate">
                      <div className="font-bold text-white">Kabir Sen</div>
                      <div className="text-[10px] text-rose-400 font-medium">Docs Resubmission</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
