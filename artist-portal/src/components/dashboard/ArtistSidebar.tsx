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
  Plus,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';

const NAV_SECTIONS = [
  {
    title: 'MARKETPLACE',
    items: [
      { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { name: 'Client Demands', href: '/dashboard/opportunities', icon: Compass, badge: 'HOT' },
      { name: 'My Bids', href: '/dashboard/bids', icon: Gavel },
    ]
  },
  {
    title: 'OPERATIONS',
    items: [
      { name: 'Live Event Tracker', href: '/dashboard/events', icon: Radio, pulse: true },
      { name: 'Earnings & Payouts', href: '/dashboard/earnings', icon: Wallet },
      { name: 'Artist Profile', href: '/dashboard/profile', icon: UserCheck },
      { name: 'Settings & Calendar', href: '/dashboard/settings', icon: Settings },
    ]
  }
];

export function ArtistSidebar({ onClose }: { onClose?: () => void }) {
  const pathname = usePathname();
  const { artist, logout } = useArtistAuth();

  const getInitials = (name?: string) => {
    if (!name) return 'AP';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const displayName = artist?.stage_name || artist?.full_name || 'Artist Account';
  const displayEmail = artist?.email || 'artist@magnevents.com';
  const initials = getInitials(displayName);

  return (
    <aside className="w-64 h-full flex flex-col justify-between bg-[#1B191C] border-r border-white/[0.08] text-[#F5F0E9] select-none">
      <div className="flex-1 overflow-y-auto">
        {/* Brand Header */}
        <div className="p-4 pb-3">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-coral flex items-center justify-center text-white font-bold text-sm shadow-xs">
              M
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white tracking-tight">
                Magnevents
              </span>
              <span className="text-[10px] font-semibold text-[#D8C4B7]/50 uppercase tracking-wider">
                Artist
              </span>
            </div>
          </Link>

          {/* Primary CTA (Inspired by "+ New payment link" in reference) */}
          <div className="mt-4">
            <Link
              href="/dashboard/opportunities"
              onClick={onClose}
              className="w-full py-2.5 px-3.5 rounded-lg bg-coral hover:bg-[#d64f50] text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Explore Demands</span>
            </Link>
          </div>
        </div>

        {/* Navigation Sections */}
        <nav className="px-3 py-2 space-y-5">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title}>
              <div className="px-2.5 mb-1.5 text-[10px] font-semibold tracking-wider text-[#D8C4B7]/45 uppercase">
                {section.title}
              </div>

              <div className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={onClose}
                      className={`flex items-center justify-between px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-[#38262B] text-[#E45F60] border border-[#E45F60]/40 font-semibold shadow-xs'
                          : 'text-[#D8C4B7]/75 hover:bg-white/[0.04] hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 ${isActive ? 'text-[#E45F60]' : 'text-[#D8C4B7]/60'}`} />
                        <span>{item.name}</span>
                      </div>

                      {item.badge && (
                        <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-coral/20 text-coral">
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
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* User Profile at Bottom (Matching UPI Gateway Reference footer) */}
      <div className="p-3 border-t border-white/[0.08]">
        <div className="flex items-center justify-between gap-2.5 p-1.5 rounded-lg hover:bg-white/[0.03] transition-colors">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#7E3044] text-[#F5F0E9] font-bold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">
                {displayName}
              </div>
              <div className="text-[11px] text-[#D8C4B7]/60 truncate">
                {displayEmail}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => logout()}
            title="Sign Out"
            className="p-1.5 text-[#D8C4B7]/50 hover:text-coral transition-colors rounded-md hover:bg-white/[0.04] shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
