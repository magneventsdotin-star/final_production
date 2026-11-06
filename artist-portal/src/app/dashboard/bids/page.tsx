"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ArtistBid, ClientDemand } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Gavel,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  Radio
} from 'lucide-react';

export default function MyBidsPage() {
  const { artist } = useArtistAuth();
  const [bids, setBids] = useState<ArtistBid[]>([]);
  const [demands, setDemands] = useState<Record<string, ClientDemand>>({});
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'won' | 'lost'>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBids() {
      if (!artist?.id) return;
      setLoading(true);
      try {
        const [artistBids, allDemands] = await Promise.all([
          marketplaceStore.getBidsForArtist(artist.id),
          marketplaceStore.getClientDemands()
        ]);
        setBids(artistBids);

        const demandMap: Record<string, ClientDemand> = {};
        allDemands.forEach(d => {
          demandMap[d.id] = d;
        });
        setDemands(demandMap);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadBids();
  }, [artist?.id]);

  const filteredBids = bids.filter(b => {
    if (activeTab === 'all') return true;
    return b.status === activeTab;
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
            <Gavel className="w-3.5 h-3.5" />
            Bidding Activity
          </div>
          <h1 className="font-cinzel text-3xl font-bold text-white">
            My Bids & Proposals
          </h1>
          <p className="text-xs sm:text-sm text-[#F5F0E9]/70 mt-1">
            Track your bids, awarded client events, and contract assignment status.
          </p>
        </div>

        <Link
          href="/dashboard/opportunities"
          className="gold-btn px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
        >
          <span>Explore New Demands</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-4">
        {[
          { key: 'all', label: `All Proposals (${bids.length})` },
          { key: 'pending', label: `Active (${bids.filter(b => b.status === 'pending').length})` },
          { key: 'won', label: `Won / Confirmed (${bids.filter(b => b.status === 'won').length})` },
          { key: 'lost', label: `Archived (${bids.filter(b => b.status === 'lost').length})` },
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-gold/20 text-gold border border-gold/40 shadow-sm'
                : 'text-[#F5F0E9]/60 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filteredBids.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <Gavel className="w-12 h-12 text-gold/40 mx-auto mb-3" />
          <h3 className="font-cinzel text-lg font-bold text-white">No Bids Found</h3>
          <p className="text-xs text-[#F5F0E9]/60 mt-1 mb-6">
            You don't have any bids in this category yet.
          </p>
          <Link
            href="/dashboard/opportunities"
            className="gold-btn px-6 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2"
          >
            Find High-Budget Client Demands
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBids.map((bid) => {
            const demand = demands[bid.demand_id];
            const isWon = bid.status === 'won';
            const isPending = bid.status === 'pending';
            const isLost = bid.status === 'lost';

            return (
              <div
                key={bid.id}
                className="glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase font-mono ${
                        isWon
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : isPending
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-white/10 text-white/50'
                      }`}
                    >
                      {isWon && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {isPending && <Clock className="w-3.5 h-3.5" />}
                      {isLost && <XCircle className="w-3.5 h-3.5" />}
                      {bid.status}
                    </span>

                    <span className="font-cinzel text-lg font-bold text-white">
                      {demand?.event_type || 'Private Performance'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#F5F0E9]/70">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gold" />
                      {demand?.city || 'India'}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-gold" />
                      Event Date: {demand?.event_date ? formatDate(demand.event_date) : 'Upcoming'}
                    </span>
                  </div>

                  <p className="text-xs text-[#F5F0E9]/80 bg-black/40 p-3 rounded-xl border border-white/5">
                    <strong>Proposed Package:</strong> {bid.proposed_package}
                  </p>
                </div>

                {/* Pricing & Outcome */}
                <div className="flex flex-col lg:items-end justify-between gap-3 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/10">
                  <div className="text-left lg:text-right">
                    <span className="text-[10px] text-[#F5F0E9]/50 uppercase tracking-wider block">
                      Your Proposed Bid
                    </span>
                    <span className="font-cinzel text-2xl font-bold gold-gradient-text">
                      {formatINR(bid.bid_amount)}
                    </span>
                    <span className="text-[11px] text-emerald-400 font-mono block">
                      Net Payout: {formatINR(Math.round(bid.bid_amount * 0.85))}
                    </span>
                  </div>

                  {isWon && (
                    <Link
                      href="/dashboard/events"
                      className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-xs font-bold inline-flex items-center gap-2 hover:bg-emerald-500/30 transition-all"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      Open Live Event Tracking
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

