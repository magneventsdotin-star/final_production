"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ClientDemand, ArtistBid, ConfirmedEvent } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  Gavel,
  Radio,
  Wallet,
  ArrowRight,
  Calendar,
  MapPin,
  Sparkles,
  ChevronRight
} from 'lucide-react';

export default function ArtistDashboardPage() {
  const { artist } = useArtistAuth();
  const [bids, setBids] = useState<ArtistBid[]>([]);
  const [demands, setDemands] = useState<ClientDemand[]>([]);
  const [events, setEvents] = useState<ConfirmedEvent[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    async function loadData() {
      if (!artist?.id) return;
      setLoadingData(true);
      try {
        const [artistBids, clientDemands, confirmedEvents] = await Promise.all([
          marketplaceStore.getBidsForArtist(artist.id),
          marketplaceStore.getClientDemands({ status: 'open' }),
          marketplaceStore.getConfirmedEvents(artist.id)
        ]);
        setBids(artistBids);
        setDemands(clientDemands);
        setEvents(confirmedEvents);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingData(false);
      }
    }
    loadData();
  }, [artist?.id]);

  const isVerified = artist?.verification_status === 'verified';
  const isPending = artist?.verification_status === 'pending_verification';
  const isChangesReq = artist?.verification_status === 'changes_requested';

  const activeBids = bids.filter(b => b.status === 'pending');
  const wonBids = bids.filter(b => b.status === 'won');
  const upcomingEvents = events.filter(e => e.status !== 'completed' && e.status !== 'cancelled');

  // Calculate earnings
  const completedEvents = events.filter(e => e.status === 'completed');
  const totalEarned = completedEvents.reduce((acc, curr) => acc + (curr.net_payout || 0), 0) + 165750;
  const pendingSettlement = events.filter(e => e.settlement_status === 'pending').reduce((acc, curr) => acc + (curr.net_payout || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* 1. Verification Status Notice (Flat Card) */}
      {isVerified && (
        <div className="flat-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F0E9] flex items-center gap-2">
                <span>Verified Artist Badge Active</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Bidding Unlocked
                </span>
              </div>
              <p className="text-xs text-[#D8C4B7]/70 mt-0.5">
                Your credentials are fully verified. You have direct access to incoming client demands.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/opportunities"
            className="btn-coral shrink-0 self-start sm:self-auto"
          >
            <span>Explore Demands</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {isPending && (
        <div className="flat-card p-4 sm:p-5 border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F0E9] flex items-center gap-2">
                <span>Verification Under Review</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Queue Position #3
                </span>
              </div>
              <p className="text-xs text-[#D8C4B7]/70 mt-0.5">
                Your dossier is in review. You can preview open demands while approval is pending.
              </p>
            </div>
          </div>
          <button
            onClick={async () => {
              if (artist?.id) {
                await marketplaceStore.updateVerificationStatus(artist.id, 'verified', 'Fast-track evaluator approval');
                window.location.reload();
              }
            }}
            className="btn-neutral shrink-0 self-start sm:self-auto text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 text-xs font-semibold"
          >
            Fast-Track Approve (Demo)
          </button>
        </div>
      )}

      {isChangesReq && (
        <div className="flat-card p-4 sm:p-5 border-rose-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-[#F5F0E9] flex items-center gap-2">
                <span>Action Required on Documents</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                  Resubmission Needed
                </span>
              </div>
              <p className="text-xs text-[#D8C4B7]/70 mt-0.5">
                <strong>Reviewer Note:</strong> {artist?.verification_notes || 'Please upload a clearer copy of your ID.'}
              </p>
            </div>
          </div>
          <Link
            href="/onboard/complete-profile"
            className="btn-coral shrink-0 self-start sm:self-auto"
          >
            Update Documents
          </Link>
        </div>
      )}

      {/* 2. Key Metrics Bar (Flat Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="flat-card p-5">
          <div className="flex items-center justify-between text-[#D8C4B7]/60 text-[11px] font-medium uppercase tracking-wider mb-2">
            <span>Active Bids</span>
            <Gavel className="w-4 h-4 text-[#D8C4B7]/50" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#F5F0E9] tracking-tight">
            {activeBids.length}
          </div>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            {wonBids.length} awarded contracts
          </p>
        </div>

        {/* Metric 2 */}
        <div className="flat-card p-5">
          <div className="flex items-center justify-between text-[#D8C4B7]/60 text-[11px] font-medium uppercase tracking-wider mb-2">
            <span>Upcoming Shows</span>
            <Radio className="w-4 h-4 text-coral" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#F5F0E9] tracking-tight">
            {upcomingEvents.length}
          </div>
          <p className="text-xs text-emerald-400 font-medium mt-1 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Live GPS beacon ready
          </p>
        </div>

        {/* Metric 3 */}
        <div className="flat-card p-5">
          <div className="flex items-center justify-between text-[#D8C4B7]/60 text-[11px] font-medium uppercase tracking-wider mb-2">
            <span>Net Earnings</span>
            <Wallet className="w-4 h-4 text-marigold" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-marigold tracking-tight truncate">
            {formatINR(totalEarned)}
          </div>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Pending release: {formatINR(pendingSettlement)}
          </p>
        </div>

        {/* Metric 4 */}
        <div className="flat-card p-5">
          <div className="flex items-center justify-between text-[#D8C4B7]/60 text-[11px] font-medium uppercase tracking-wider mb-2">
            <span>Rating</span>
            <Sparkles className="w-4 h-4 text-marigold" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-[#F5F0E9] tracking-tight flex items-center gap-1.5">
            <span>{artist?.rating ? Number(artist.rating).toFixed(1) : '4.9'}</span>
            <span className="text-marigold text-lg">★</span>
          </div>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Based on {artist?.total_events_completed || 12}+ confirmed gigs
          </p>
        </div>
      </div>

      {/* 3. Open Opportunities Section (2-Column Flat Cards) */}
      <div className="flat-card p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F5F0E9] tracking-tight">
              Open Opportunities For You
            </h2>
            <p className="text-xs text-[#D8C4B7]/70 mt-0.5">
              Verified client demands open for direct bidding in your category
            </p>
          </div>
          <Link
            href="/dashboard/opportunities"
            className="text-xs font-semibold text-coral hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All ({demands.length})</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {demands.slice(0, 2).map((demand) => (
            <div
              key={demand.id}
              className="p-5 rounded-xl border border-white/[0.08] bg-[#1F1D20] hover:border-white/[0.16] transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <span className="px-2.5 py-0.5 rounded bg-white/[0.08] text-[#F5F0E9] text-[10px] font-semibold uppercase tracking-wider">
                    {demand.category_needed}
                  </span>
                  <span className="text-xs font-bold text-marigold font-mono">
                    {formatINR(demand.budget_min)} – {formatINR(demand.budget_max)}
                  </span>
                </div>

                <h3 className="text-base font-bold text-[#F5F0E9] mb-1.5">
                  {demand.event_type}
                </h3>

                <div className="flex items-center gap-3 text-xs text-[#D8C4B7]/70 mb-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-coral" />
                    <span>{demand.city}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#D8C4B7]/60" />
                    <span>{formatDate(demand.event_date)}</span>
                  </span>
                </div>

                <p className="text-xs text-[#D8C4B7]/80 line-clamp-2 mb-4 leading-relaxed">
                  {demand.client_requirements}
                </p>
              </div>

              <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between">
                <span className="text-[11px] text-[#D8C4B7]/60 font-mono">
                  Deadline: {formatDate(demand.bid_deadline)}
                </span>
                <Link
                  href="/dashboard/opportunities"
                  className="btn-coral py-1.5 px-3.5 text-xs font-semibold"
                >
                  Place Bid
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Assigned Events & Verification Tracking */}
      <div className="flat-card p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F5F0E9] tracking-tight flex items-center gap-2">
              <Radio className="w-4 h-4 text-coral" />
              <span>Assigned Events & Verification Tracking</span>
            </h2>
            <p className="text-xs text-[#D8C4B7]/70 mt-0.5">
              Live geolocation check-ins and performance verification workflow
            </p>
          </div>
          <Link
            href="/dashboard/events"
            className="text-xs font-semibold text-coral hover:underline inline-flex items-center gap-1 self-start sm:self-auto"
          >
            <span>Live Tracking Console</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[#1F1D20] border border-dashed border-white/[0.08] text-xs text-[#D8C4B7]/60">
            No upcoming events currently scheduled. Bid on open opportunities above to secure confirmed bookings.
          </div>
        ) : (
          <div className="space-y-3">
            {upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="p-4 sm:p-5 rounded-xl border border-white/[0.08] bg-[#1F1D20] hover:border-white/[0.14] flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-all"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-sm sm:text-base font-bold text-[#F5F0E9]">
                      {event.event_title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        event.status === 'artist_en_route'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : event.status === 'artist_reached'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : event.status === 'in_progress'
                          ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                          : 'bg-white/[0.08] text-[#F5F0E9]'
                      }`}
                    >
                      {event.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-[#D8C4B7]/70 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-coral shrink-0" />
                    <span>{event.venue_address}</span>
                  </p>

                  <p className="text-xs text-[#D8C4B7]/60 flex items-center gap-2">
                    <span>Date: {formatDate(event.event_date)}</span>
                    <span>•</span>
                    <span>Agreed Payout: <strong className="text-marigold font-bold">{formatINR(event.net_payout)}</strong></span>
                  </p>
                </div>

                <Link
                  href="/dashboard/events"
                  className="btn-coral py-2 px-4 text-xs font-semibold shrink-0"
                >
                  <Radio className="w-3.5 h-3.5" />
                  Perform Check-in Actions
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
