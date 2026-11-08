"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ArtistBid, ClientDemand } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import {
  Gavel,
  CheckCircle2,
  Clock,
  XCircle,
  Calendar,
  MapPin,
  ArrowRight,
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
    <div className="space-y-6 max-w-7xl mx-auto text-[#F5F0E9]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            My Bids & Proposals
          </h1>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Track submitted bids, awarded engagements, and contract confirmation status
          </p>
        </div>

        <Link
          href="/dashboard/opportunities"
          className="btn-coral self-start sm:self-auto"
        >
          <span>Explore Opportunities</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
        {[
          { key: 'all', label: `All (${bids.length})` },
          { key: 'pending', label: `Active (${bids.filter(b => b.status === 'pending').length})` },
          { key: 'won', label: `Won (${bids.filter(b => b.status === 'won').length})` },
          { key: 'lost', label: `Archived (${bids.filter(b => b.status === 'lost').length})` },
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === tab.key
                ? 'bg-coral text-white shadow-xs'
                : 'text-[#D8C4B7]/70 hover:bg-white/[0.04] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      {filteredBids.length === 0 ? (
        <div className="flat-card p-10 text-center">
          <Gavel className="w-10 h-10 text-[#D8C4B7]/40 mx-auto mb-2.5" />
          <h3 className="text-base font-bold text-white">No Proposals Found</h3>
          <p className="text-xs text-[#D8C4B7]/60 mt-1 mb-5">
            You don't have any proposals in this category yet.
          </p>
          <Link
            href="/dashboard/opportunities"
            className="btn-coral"
          >
            Browse Open Demands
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
                className="flat-card p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        isWon
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : isPending
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-white/[0.08] text-[#D8C4B7]/60'
                      }`}
                    >
                      {isWon && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {isPending && <Clock className="w-3.5 h-3.5" />}
                      {isLost && <XCircle className="w-3.5 h-3.5" />}
                      {bid.status}
                    </span>

                    <span className="text-base font-bold text-white">
                      {demand?.event_type || 'Private Performance'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#D8C4B7]/70">
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-coral shrink-0" />
                      <span>{demand?.city || 'India'}</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D8C4B7]/60 shrink-0" />
                      <span>Event Date: {demand?.event_date ? formatDate(demand.event_date) : 'Upcoming'}</span>
                    </span>
                  </div>

                  <p className="text-xs text-[#D8C4B7]/80 bg-[#171518] p-3 rounded-lg border border-white/[0.06] leading-relaxed">
                    <strong className="text-white">Inclusions:</strong> {bid.proposed_package}
                  </p>
                </div>

                {/* Pricing & Outcome */}
                <div className="flex flex-col lg:items-end justify-between gap-3 shrink-0 pt-4 lg:pt-0 border-t lg:border-t-0 border-white/[0.08]">
                  <div className="text-left lg:text-right">
                    <span className="text-[10px] text-[#D8C4B7]/50 uppercase font-medium block">
                      Your Proposed Bid
                    </span>
                    <span className="text-xl sm:text-2xl font-bold text-marigold font-mono">
                      {formatINR(bid.bid_amount)}
                    </span>
                    <span className="text-[11px] text-emerald-400 font-semibold block">
                      Net Payout: {formatINR(Math.round(bid.bid_amount * 0.85))}
                    </span>
                  </div>

                  {isWon && (
                    <Link
                      href="/dashboard/events"
                      className="btn-coral py-2 px-3.5 text-xs font-semibold"
                    >
                      <Radio className="w-3.5 h-3.5" />
                      <span>Open Live Event Tracking</span>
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
