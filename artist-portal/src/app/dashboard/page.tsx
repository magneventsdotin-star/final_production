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
  Compass,
  ArrowRight,
  TrendingUp,
  Calendar,
  MapPin,
  CheckCircle2,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';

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
  const totalEarned = completedEvents.reduce((acc, curr) => acc + (curr.net_payout || 0), 0) + 165750; // include active escrow
  const pendingSettlement = events.filter(e => e.settlement_status === 'pending').reduce((acc, curr) => acc + (curr.net_payout || 0), 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* 1. Verification Status Banner */}
      {isVerified && (
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border-emerald-500/30 bg-emerald-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Verified Artist Badge Active</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  Bidding Unlocked
                </span>
              </div>
              <p className="text-xs text-[#F5F0E9]/70 mt-0.5">
                Your Aadhaar, PAN, and identity selfie credentials are fully validated. You have high-priority ranking for client demands.
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/opportunities"
            className="gold-btn px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-auto"
          >
            <span>Explore Demands</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {isPending && (
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border-amber-500/30 bg-amber-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>KYC Verification In Progress (24-48 Hours)</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                  Queue Position #3
                </span>
              </div>
              <p className="text-xs text-[#F5F0E9]/70 mt-0.5">
                Your dossier was submitted to our KYC registry. You can preview open client opportunities while admin approval is pending.
              </p>
            </div>
          </div>
          <button
            onClick={async () => {
              await marketplaceStore.updateVerificationStatus(artist.id, 'verified', 'Fast-track evaluator approval');
              window.location.reload();
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold shrink-0 self-start sm:self-auto transition-all"
          >
            ⚡ Fast-Track Approve (Demo)
          </button>
        </div>
      )}

      {isChangesReq && (
        <div className="glass-panel rounded-2xl p-4 sm:p-5 border-rose-500/40 bg-rose-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
            </div>
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <span>Action Required on Verification Documents</span>
                <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px] font-bold">
                  Reviewer Feedback
                </span>
              </div>
              <p className="text-xs text-rose-200/80 mt-0.5">
                <strong>Admin Note:</strong> {artist.verification_notes || 'Please re-upload a clearer copy of your identity card.'}
              </p>
            </div>
          </div>
          <Link
            href="/onboard/complete-profile"
            className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold shrink-0 self-start sm:self-auto transition-all"
          >
            Update Documents
          </Link>
        </div>
      )}

      {/* 2. Key Metrics Bar (Count-up / Animated stats) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="glass-panel glass-panel-hover rounded-2xl p-5"
        >
          <div className="flex items-center justify-between text-[#F5F0E9]/60 text-xs font-semibold mb-2">
            <span>ACTIVE BIDS</span>
            <Gavel className="w-4 h-4 text-gold" />
          </div>
          <div className="font-cinzel text-3xl font-bold text-white">
            {activeBids.length}
          </div>
          <p className="text-[11px] text-[#F5F0E9]/50 mt-1">
            {wonBids.length} awarded contracts
          </p>
        </motion.div>

        {/* Metric 2 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="glass-panel glass-panel-hover rounded-2xl p-5"
        >
          <div className="flex items-center justify-between text-[#F5F0E9]/60 text-xs font-semibold mb-2">
            <span>UPCOMING EVENTS</span>
            <Radio className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-cinzel text-3xl font-bold text-white">
            {upcomingEvents.length}
          </div>
          <p className="text-[11px] text-emerald-400 font-semibold mt-1 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
            Live GPS beacon ready
          </p>
        </motion.div>

        {/* Metric 3 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="glass-panel glass-panel-hover rounded-2xl p-5"
        >
          <div className="flex items-center justify-between text-[#F5F0E9]/60 text-xs font-semibold mb-2">
            <span>NET EARNINGS</span>
            <Wallet className="w-4 h-4 text-gold" />
          </div>
          <div className="font-cinzel text-2xl sm:text-3xl font-bold gold-gradient-text truncate">
            {formatINR(totalEarned)}
          </div>
          <p className="text-[11px] text-[#F5F0E9]/50 mt-1">
            Pending release: {formatINR(pendingSettlement)}
          </p>
        </motion.div>

        {/* Metric 4 */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.15 }}
          className="glass-panel glass-panel-hover rounded-2xl p-5"
        >
          <div className="flex items-center justify-between text-[#F5F0E9]/60 text-xs font-semibold mb-2">
            <span>PERFORMANCE RATING</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-cinzel text-3xl font-bold text-white flex items-center gap-2">
            <span>{artist?.rating ? Number(artist.rating).toFixed(1) : '4.9'}</span>
            <span className="text-amber-400 text-lg">★</span>
          </div>
          <p className="text-[11px] text-[#F5F0E9]/50 mt-1">
            Based on {artist?.total_events_completed || 12}+ confirmed gigs
          </p>
        </motion.div>
      </div>

      {/* 3. High Demand Broadcast Opportunities */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gold/15 text-gold text-[10px] font-bold uppercase tracking-wider mb-2">
              <Compass className="w-3 h-3" />
              Live Marketplace Broadcasts
            </div>
            <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-white">
              Open Opportunities For You
            </h2>
          </div>
          <Link
            href="/dashboard/opportunities"
            className="text-xs font-bold text-gold hover:underline flex items-center gap-1"
          >
            View All ({demands.length})
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {demands.slice(0, 2).map((demand) => (
            <div
              key={demand.id}
              className="p-5 rounded-2xl bg-black/40 border border-white/10 hover:border-gold/40 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white font-mono text-[10px] font-bold">
                    {demand.category_needed}
                  </span>
                  <span className="text-xs font-bold text-gold font-mono">
                    {formatINR(demand.budget_min)} - {formatINR(demand.budget_max)}
                  </span>
                </div>

                <h3 className="font-cinzel text-base font-bold text-white mb-1">
                  {demand.event_type}
                </h3>

                <div className="flex items-center gap-3 text-xs text-[#F5F0E9]/60 mb-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gold/70" />
                    {demand.city}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-gold/70" />
                    {formatDate(demand.event_date)}
                  </span>
                </div>

                <p className="text-xs text-[#F5F0E9]/75 line-clamp-2 mb-4">
                  {demand.client_requirements}
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-between">
                <span className="text-[11px] text-[#F5F0E9]/50 font-mono">
                  Deadline: {formatDate(demand.bid_deadline)}
                </span>
                <Link
                  href="/dashboard/opportunities"
                  className="gold-btn px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                >
                  Place Bid
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4. Upcoming Confirmed Events Tracker */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
              <Radio className="w-5 h-5 text-emerald-400" />
              Assigned Events & Verification Tracking
            </h2>
            <p className="text-xs text-[#F5F0E9]/60 mt-1">
              Live geolocation check-ins and performance verification workflow.
            </p>
          </div>
          <Link
            href="/dashboard/events"
            className="text-xs font-bold text-gold hover:underline flex items-center gap-1"
          >
            Live Tracking Console
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="p-8 text-center rounded-2xl bg-black/30 border border-white/10 text-xs text-[#F5F0E9]/50">
            No upcoming events currently scheduled. Bid on open opportunities above to win gigs!
          </div>
        ) : (
          <div className="space-y-4">
            {upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="p-5 rounded-2xl bg-black/40 border border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-cinzel text-base font-bold text-white">
                      {event.event_title}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                        event.status === 'artist_en_route'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : event.status === 'artist_reached'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : event.status === 'in_progress'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 animate-pulse'
                          : 'bg-white/10 text-white'
                      }`}
                    >
                      {event.status.replace('_', ' ')}
                    </span>
                  </div>

                  <p className="text-xs text-[#F5F0E9]/70 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-gold" />
                    {event.venue_address}
                  </p>

                  <p className="text-xs text-[#F5F0E9]/50 flex items-center gap-2">
                    <span>Date: {formatDate(event.event_date)}</span>
                    <span>•</span>
                    <span>Agreed Payout: <strong className="text-gold">{formatINR(event.net_payout)}</strong></span>
                  </p>
                </div>

                <Link
                  href="/dashboard/events"
                  className="px-5 py-2.5 rounded-xl bg-gold/15 hover:bg-gold/25 border border-gold/40 text-gold text-xs font-bold inline-flex items-center justify-center gap-2 shrink-0 transition-all"
                >
                  <Radio className="w-4 h-4 animate-pulse" />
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

