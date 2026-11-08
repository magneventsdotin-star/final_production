"use client";

import React, { useState, useEffect } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ClientDemand, ArtistBid } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  MapPin,
  Calendar,
  Clock,
  Gavel,
  CheckCircle2,
  Search,
  Lock,
  Send,
  X
} from 'lucide-react';

export default function OpportunitiesPage() {
  const { artist } = useArtistAuth();
  const [demands, setDemands] = useState<ClientDemand[]>([]);
  const [myBids, setMyBids] = useState<ArtistBid[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedCity, setSelectedCity] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Modal State for Placing a Bid
  const [activeDemand, setActiveDemand] = useState<ClientDemand | null>(null);
  const [bidAmount, setBidAmount] = useState<number>(0);
  const [proposedPackage, setProposedPackage] = useState('');
  const [proposedDuration, setProposedDuration] = useState(180);
  const [messageToClient, setMessageToClient] = useState('');
  const [isSubmittingBid, setIsSubmittingBid] = useState(false);

  const isVerified = artist?.verification_status === 'verified';

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const [allDemands, bids] = await Promise.all([
          marketplaceStore.getClientDemands({ status: 'open' }),
          artist?.id ? marketplaceStore.getBidsForArtist(artist.id) : []
        ]);
        setDemands(allDemands);
        setMyBids(bids);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [artist?.id]);

  const openBidModal = (demand: ClientDemand) => {
    if (!isVerified) {
      toast.error('Only verified artists can place commercial bids. Please complete verification or switch to verified demo.');
      return;
    }
    setActiveDemand(demand);
    setBidAmount(demand.budget_min || 75000);
    setProposedPackage(`Exclusive ${demand.category_needed} Performance with premium wireless gear & customized repertoire.`);
    setMessageToClient(`Hello ${demand.client_name || 'Client'}, I would love to perform for your ${demand.event_type}. We will ensure a memorable celebration!`);
  };

  const handleBidSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDemand || !artist?.id) return;

    if (!bidAmount || bidAmount <= 0) {
      toast.error('Please enter a valid bid amount');
      return;
    }

    setIsSubmittingBid(true);
    try {
      await marketplaceStore.placeBid({
        demand_id: activeDemand.id,
        artist_id: artist.id,
        bid_amount: Number(bidAmount),
        proposed_package: proposedPackage,
        proposed_duration_minutes: Number(proposedDuration),
        message_to_client: messageToClient
      });

      toast.success(`Bid of ${formatINR(bidAmount)} submitted successfully!`);
      setActiveDemand(null);

      const refreshedBids = await marketplaceStore.getBidsForArtist(artist.id);
      setMyBids(refreshedBids);
    } catch (err: any) {
      toast.error('Error submitting bid: ' + (err.message || 'Please retry'));
    } finally {
      setIsSubmittingBid(false);
    }
  };

  const filteredDemands = demands.filter(d => {
    if (selectedCategory !== 'all' && d.category_needed.toLowerCase() !== selectedCategory.toLowerCase()) {
      return false;
    }
    if (selectedCity !== 'all' && d.city.toLowerCase() !== selectedCity.toLowerCase()) {
      return false;
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        d.event_type.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.client_requirements.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-[#F5F0E9]">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Client Opportunities
          </h1>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Browse verified client performance requirements and place competitive bids directly
          </p>
        </div>

        {!isVerified && (
          <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2 max-w-md">
            <Lock className="w-4 h-4 shrink-0 text-amber-400" />
            <span>Profile is in preview mode. Fast-track verification to unlock bidding.</span>
          </div>
        )}
      </div>

      {/* Filter & Search Bar (Flat Card) */}
      <div className="flat-card p-3 sm:p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-[#D8C4B7]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search opportunities by title, city, or requirements..."
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-[#F5F0E9] focus:border-coral focus:ring-1 focus:ring-coral outline-none"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="py-2 px-3 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-[#F5F0E9] flex-1 md:flex-none outline-none focus:border-coral"
          >
            <option value="all">All Categories</option>
            <option value="Singer">Singer</option>
            <option value="DJ">DJ</option>
            <option value="Band">Band</option>
            <option value="Comedian">Comedian</option>
            <option value="Anchor">Anchor</option>
          </select>

          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="py-2 px-3 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-[#F5F0E9] flex-1 md:flex-none outline-none focus:border-coral"
          >
            <option value="all">All Cities</option>
            <option value="Delhi">Delhi</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Udaipur">Udaipur</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Jaipur">Jaipur</option>
          </select>
        </div>
      </div>

      {/* Demand Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredDemands.map((demand) => {
          const existingBid = myBids.find(b => b.demand_id === demand.id);
          const hasBid = Boolean(existingBid);

          return (
            <div
              key={demand.id}
              className="flat-card p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2.5">
                  <span className="px-2.5 py-0.5 rounded bg-white/[0.08] text-[#F5F0E9] text-[10px] font-semibold uppercase tracking-wider">
                    {demand.category_needed}
                  </span>
                  <div className="text-right">
                    <span className="text-[10px] text-[#D8C4B7]/50 uppercase block">Budget</span>
                    <span className="text-xs font-bold text-marigold font-mono">
                      {formatINR(demand.budget_min)} – {formatINR(demand.budget_max)}
                    </span>
                  </div>
                </div>

                <h3 className="text-base font-bold text-white mb-2 line-clamp-1">
                  {demand.event_type}
                </h3>

                <div className="space-y-1.5 text-xs text-[#D8C4B7]/70 mb-3">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-coral shrink-0" />
                    <span>{demand.venue || demand.city}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#D8C4B7]/60 shrink-0" />
                    <span>Event Date: <strong className="text-white">{formatDate(demand.event_date)}</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 text-amber-300">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Bid Deadline: {formatDate(demand.bid_deadline)}</span>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#171518] border border-white/[0.06] text-xs text-[#D8C4B7]/80 leading-relaxed mb-4 line-clamp-3">
                  {demand.client_requirements}
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="pt-3 border-t border-white/[0.08]">
                {hasBid ? (
                  <div className="w-full p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Bid: {formatINR(existingBid?.bid_amount)}
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                      {existingBid?.status}
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openBidModal(demand)}
                    className="btn-coral w-full py-2 text-xs font-semibold"
                  >
                    <Gavel className="w-3.5 h-3.5" />
                    <span>Submit Proposal</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Place Bid Modal */}
      {activeDemand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-[#252327] rounded-xl p-6 sm:p-7 relative border border-white/[0.12] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-coral tracking-wider">
                  Place Proposal
                </span>
                <h3 className="text-base font-bold text-white">
                  {activeDemand.event_type}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDemand(null)}
                className="w-7 h-7 rounded-full hover:bg-white/[0.06] text-[#D8C4B7]/70 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBidSubmit} className="space-y-3.5">
              <div className="p-3 rounded-lg bg-[#171518] border border-white/[0.08] text-xs text-[#D8C4B7]/80 flex items-center justify-between">
                <span>Client Budget: <strong className="text-marigold">{formatINR(activeDemand.budget_min)} – {formatINR(activeDemand.budget_max)}</strong></span>
                <span className="font-semibold text-white">{activeDemand.city}</span>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Your Bid Amount (INR) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-[#D8C4B7]/60 font-bold">₹</span>
                  <input
                    type="number"
                    required
                    step="1000"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(Number(e.target.value))}
                    className="w-full pl-8 pr-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs font-mono font-bold text-white focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                  />
                </div>
                <p className="text-[11px] text-[#D8C4B7]/60 mt-1">
                  Estimated net payout (after 15% platform fee): <strong className="text-marigold">{formatINR(Math.round(bidAmount * 0.85))}</strong>
                </p>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Performance Duration (Minutes)
                </label>
                <input
                  type="number"
                  step="30"
                  value={proposedDuration}
                  onChange={(e) => setProposedDuration(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Proposed Inclusions & Equipment
                </label>
                <input
                  type="text"
                  required
                  value={proposedPackage}
                  onChange={(e) => setProposedPackage(e.target.value)}
                  placeholder="e.g. 3-hour set with live acoustic backing and wireless microphones"
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Client Note / Pitch
                </label>
                <textarea
                  rows={2}
                  value={messageToClient}
                  onChange={(e) => setMessageToClient(e.target.value)}
                  className="w-full p-2.5 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral focus:ring-1 focus:ring-coral outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveDemand(null)}
                  className="btn-neutral flex-1 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBid}
                  className="btn-coral flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {isSubmittingBid ? 'Submitting...' : 'Submit Proposal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
