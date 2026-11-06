"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { marketplaceStore } from '@database/marketplace-api';
import { ClientDemand, ArtistBid, ConfirmedEvent } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Compass,
  ArrowLeft,
  Gavel,
  CheckCircle2,
  Calendar,
  MapPin,
  Clock,
  User,
  Phone,
  Mail,
  ShieldCheck,
  Star,
  Award,
  Radio,
  SlidersHorizontal
} from 'lucide-react';

export default function SingleDemandBidsPage() {
  const params = useParams();
  const router = useRouter();
  const demandId = params?.id as string;

  const [demand, setDemand] = useState<ClientDemand | null>(null);
  const [bids, setBids] = useState<ArtistBid[]>([]);
  const [sortBy, setSortBy] = useState<'price_low' | 'price_high' | 'rating' | 'earliest'>('price_low');
  const [loading, setLoading] = useState(true);

  // Assign confirmation modal
  const [selectedBidForWin, setSelectedBidForWin] = useState<ArtistBid | null>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  const loadData = async () => {
    if (!demandId) return;
    setLoading(true);
    try {
      const [d, b] = await Promise.all([
        marketplaceStore.getDemandById(demandId),
        marketplaceStore.getBidsForDemand(demandId)
      ]);
      setDemand(d);
      setBids(b);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [demandId]);

  if (loading || !demand) {
    return <div className="p-8 text-center text-slate-500">Loading opportunity & bids...</div>;
  }

  // Sorting
  const sortedBids = [...bids].sort((a, b) => {
    if (sortBy === 'price_low') return a.bid_amount - b.bid_amount;
    if (sortBy === 'price_high') return b.bid_amount - a.bid_amount;
    if (sortBy === 'rating') return (b.artist_rating || 0) - (a.artist_rating || 0);
    if (sortBy === 'earliest') return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    return 0;
  });

  // Assign Winner Handler
  const handleConfirmWinner = async () => {
    if (!selectedBidForWin || !demand) return;

    setIsAssigning(true);
    try {
      const result = await marketplaceStore.assignWinner(demand.id, selectedBidForWin.id);
      toast.success(`Winner Assigned! ${selectedBidForWin.artist_name} confirmed for this event.`);
      toast.info('Winning & losing notification triggers sent via Outbox queue.');
      setSelectedBidForWin(null);
      await loadData();
    } catch (e: any) {
      toast.error('Assignment failed: ' + e.message);
    } finally {
      setIsAssigning(false);
    }
  };

  const isAssigned = demand.status === 'assigned';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Breadcrumb & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/client-demands"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                {demand.event_type}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                  isAssigned
                    ? 'bg-purple-100 text-purple-800'
                    : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {demand.status}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Category: <strong className="text-slate-800">{demand.category_needed}</strong> • City: {demand.city} • Date: {formatDate(demand.event_date)}
            </p>
          </div>
        </div>

        {isAssigned && (
          <Link
            href="/dashboard/live-events"
            className="px-4 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold flex items-center gap-2"
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Track on Live Events Console
          </Link>
        )}
      </div>

      {/* Demand & Client Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Opportunity Specs */}
        <div className="md:col-span-2 p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-900 text-sm border-b pb-2">
            Demand Scope & Budget Parameters
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Budget Range</span>
              <span className="font-mono font-bold text-slate-900">{formatINR(demand.budget_min)} - {formatINR(demand.budget_max)}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Event Date</span>
              <span className="font-semibold text-slate-900">{formatDate(demand.event_date)}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Venue</span>
              <span className="font-semibold text-slate-900 truncate block">{demand.venue || demand.city}</span>
            </div>
            <div className="p-3 rounded-xl bg-slate-50">
              <span className="text-slate-500 text-[10px] uppercase font-bold block">Bids Received</span>
              <span className="font-mono font-bold text-indigo-700">{bids.length} Submitted</span>
            </div>
          </div>

          <div>
            <span className="text-xs font-bold text-slate-700 block mb-1">Client Performance Requirements:</span>
            <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed">
              {demand.client_requirements}
            </p>
          </div>
        </div>

        {/* Client Private Contact Info (Admin Only) */}
        <div className="p-6 rounded-2xl bg-slate-900 text-white shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-white/10 pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Client Details (Internal)
            </span>
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded font-mono">Confidential</span>
          </div>

          <div className="space-y-2 text-xs">
            <div>
              <span className="text-slate-400 text-[10px] uppercase block">Client Name</span>
              <span className="font-bold text-white text-sm">{demand.client_name || 'Client Contact'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Phone className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono">{demand.client_phone || '+91 98111 22334'}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-300">
              <Mail className="w-3.5 h-3.5 text-amber-400" />
              <span className="font-mono">{demand.client_email || 'client@example.com'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bids Grid Header & Sorting Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-200">
        <div>
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Gavel className="w-5 h-5 text-indigo-600" />
            Competitive Artist Bids ({bids.length})
          </h2>
          <p className="text-xs text-slate-500">
            Compare packages, ratings, and quotes to assign the optimal performer.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-slate-400" />
          <span className="text-xs text-slate-500 font-medium">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="py-1.5 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 bg-white"
          >
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="rating">Highest Artist Rating</option>
            <option value="earliest">Earliest Response Time</option>
          </select>
        </div>
      </div>

      {/* Bids Cards */}
      {sortedBids.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white border border-slate-200">
          <Gavel className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-800">No Bids Placed Yet</h3>
          <p className="text-xs text-slate-500 mt-1">
            Matching verified artists received notifications. Bids will appear here as they submit proposals.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedBids.map((bid) => {
            const isWinner = bid.status === 'won';
            const isLost = bid.status === 'lost';

            return (
              <div
                key={bid.id}
                className={`p-6 rounded-2xl bg-white border transition-all flex flex-col justify-between shadow-sm relative overflow-hidden ${
                  isWinner
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 bg-emerald-50/20'
                    : 'border-slate-200 hover:border-indigo-400'
                }`}
              >
                {isWinner && (
                  <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-black uppercase px-3 py-1 rounded-bl-xl flex items-center gap-1 shadow-sm">
                    <Award className="w-3 h-3" />
                    Assigned Winner
                  </div>
                )}

                <div>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                      <img
                        src={bid.artist_photo || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=200'}
                        alt={bid.artist_name || 'Artist'}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {bid.artist_name || 'Verified Performer'}
                      </h4>
                      <div className="flex items-center gap-1 text-amber-500 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        <span>{bid.artist_rating?.toFixed(1) || '4.9'}</span>
                        <span className="text-slate-400 font-normal">({bid.artist_city || demand.city})</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 mb-3 space-y-1">
                    <div className="text-[10px] text-slate-500 uppercase font-bold">Proposed Quote</div>
                    <div className="text-xl font-black text-indigo-700 font-mono">
                      {formatINR(bid.bid_amount)}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Duration: {bid.proposed_duration_minutes || 180} mins performance
                    </div>
                  </div>

                  <div className="space-y-2 text-xs mb-4">
                    <div className="text-slate-700">
                      <strong className="text-slate-900">Package:</strong> {bid.proposed_package}
                    </div>
                    {bid.message_to_client && (
                      <div className="p-2.5 rounded-lg bg-amber-50/60 text-slate-600 text-[11px] italic border border-amber-100">
                        "{bid.message_to_client}"
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {formatDate(bid.created_at)}
                  </span>

                  {!isAssigned ? (
                    <button
                      type="button"
                      onClick={() => setSelectedBidForWin(bid)}
                      className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all"
                    >
                      <Award className="w-3.5 h-3.5" />
                      <span>Assign Winner</span>
                    </button>
                  ) : isWinner ? (
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" /> Selected
                    </span>
                  ) : (
                    <span className="text-xs text-slate-400 font-mono">Lost</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Confirmation Modal to Assign Winner */}
      {selectedBidForWin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-emerald-700 border-b pb-3">
              <Award className="w-6 h-6" />
              <h3 className="font-bold text-slate-900 text-base">
                Confirm Winner Selection
              </h3>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              You are about to assign <strong className="text-slate-900">{selectedBidForWin.artist_name}</strong> for the contract <strong className="text-slate-900">{demand.event_type}</strong> at <strong className="text-indigo-700">{formatINR(selectedBidForWin.bid_amount)}</strong>.
            </p>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Creates row in <strong>confirmed_events</strong></span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Notifies winning artist with confirmation flow</span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Notifies client with artist portfolio & details</span>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedBidForWin(null)}
                className="flex-1 py-2.5 rounded-xl border text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isAssigning}
                onClick={handleConfirmWinner}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                {isAssigning ? 'Assigning...' : 'Confirm & Lock Event'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

