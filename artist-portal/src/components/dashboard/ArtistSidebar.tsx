"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import {
  LayoutDashboard,
  Compass,
  Gavel,
  Radio,
  Wallet,
  UserCheck,
  Settings,
  LogOut,
  ShieldCheck,
  AlertTriangle,
  Clock,
  Sparkles,
  ExternalLink
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard Overview', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Client Opportunities', href: '/dashboard/opportunities', icon: Compass, badge: 'HOT' },
  { name: 'My Bids', href: '/dashboard/bids', icon: Gavel },
  { name: 'Live Event Tracker', href: '/dashboard/events', icon: Radio, pulse: true },
  { name: 'Earnings & Payouts', href: '/dashboard/earnings', icon: Wallet },
  { name: 'Artist Profile', href: '/dashboard/profile', icon: UserCheck },
  { name: 'Settings & Calendar', href: '/dashboard/settings', icon: Settings },
];

export function ArtistSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { artist, logout } = useArtistAuth();

  const isVerified = artist?.verification_status === 'verified';
  const isPending = artist?.verification_status === 'pending_verification';
  const isChangesReq = artist?.verification_status === 'changes_requested';

  return (
    <aside className="w-64 h-full flex flex-col justify-between bg-[#0E0E12] border-r border-[#E8B943]/15 text-[#F5F0E9] select-none">
      {/* Brand Header */}
      <div>
        <div className="p-6 border-b border-white/10">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold to-gold-700 flex items-center justify-center shadow-gold">
              <span className="font-cinzel text-xl font-black text-black">M</span>
            </div>
            <div>
              <div className="font-cinzel font-bold text-base gold-gradient-text tracking-wide">
                MAGNEVENTS
              </div>
              <div className="text-[10px] uppercase tracking-widest text-[#F5F0E9]/50 font-semibold">
                Artist Portal v3.0
              </div>
            </div>
          </Link>

          {/* Artist mini badge card */}
          <div className="mt-5 p-3 rounded-xl bg-black/40 border border-white/10 flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden border border-gold/40 shrink-0">
              <img
                src={artist?.portfolio_links?.media?.[0] || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=400'}
                alt={artist?.stage_name || 'Artist'}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="truncate flex-1">
              <div className="text-xs font-bold text-white truncate">
                {artist?.stage_name || artist?.full_name || 'Verified Artist'}
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                {isVerified && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                    <ShieldCheck className="w-3 h-3" />
                    Verified
                  </span>
                )}
                {isPending && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 font-bold">
                    <Clock className="w-3 h-3" />
                    In Review
                  </span>
                )}
                {isChangesReq && (
                  <span className="inline-flex items-center gap-1 text-[10px] text-rose-400 font-bold">
                    <AlertTriangle className="w-3 h-3" />
                    Action Req
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="p-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-gold/20 to-gold/5 text-gold border border-gold/30 font-bold shadow-sm'
                    : 'text-[#F5F0E9]/75 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-gold' : 'text-[#F5F0E9]/60'}`} />
                  <span>{item.name}</span>
                </div>

                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[9px] font-black rounded-md bg-gold text-black uppercase tracking-wider">
                    {item.badge}
                  </span>
                )}

                {item.pulse && (
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-white/10 space-y-2">
        <a
          href="http://localhost:3000"
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-between px-3.5 py-2 rounded-xl text-xs text-[#F5F0E9]/60 hover:text-gold hover:bg-white/5 transition-all"
        >
          <span>View Public Platform</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>

        <button
          type="button"
          onClick={() => logout()}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400/80 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}

