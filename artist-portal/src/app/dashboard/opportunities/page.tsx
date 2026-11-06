"use client";

import React, { useState, useEffect } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ClientDemand, ArtistBid } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Compass,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  Gavel,
  CheckCircle2,
  AlertCircle,
  Filter,
  Search,
  Sparkles,
  Lock,
  ChevronRight,
  Send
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
      const bid = await marketplaceStore.placeBid({
        demand_id: activeDemand.id,
        artist_id: artist.id,
        bid_amount: Number(bidAmount),
        proposed_package: proposedPackage,
        proposed_duration_minutes: Number(proposedDuration),
        message_to_client: messageToClient
      });

      toast.success(`Bid of ${formatINR(bidAmount)} submitted successfully!`);
      setActiveDemand(null);

      // Refresh bids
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
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
            <Compass className="w-3.5 h-3.5" />
            Client Demand Broadcast Feed
          </div>
          <h1 className="font-cinzel text-3xl font-bold text-white">
            Live Performance Opportunities
          </h1>
          <p className="text-xs sm:text-sm text-[#F5F0E9]/70 mt-1">
            Real client bookings broadcasted by Magnevents booking concierge. Verified artists bid directly.
          </p>
        </div>

        {!isVerified && (
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5 max-w-md">
            <Lock className="w-5 h-5 shrink-0" />
            <span>
              Your profile is currently awaiting verification. Demands are visible in preview mode.
            </span>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-gold/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by event type, city or requirements..."
            className="glass-input w-full pl-10 pr-4 py-2.5 rounded-xl text-xs sm:text-sm"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="glass-input py-2.5 px-3 rounded-xl text-xs flex-1 md:flex-none"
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
            className="glass-input py-2.5 px-3 rounded-xl text-xs flex-1 md:flex-none"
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
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDemands.map((demand) => {
          const existingBid = myBids.find(b => b.demand_id === demand.id);
          const hasBid = Boolean(existingBid);

          return (
            <div
              key={demand.id}
              className="glass-panel glass-panel-hover rounded-3xl p-6 flex flex-col justify-between relative overflow-hidden"
            >
              {/* Top Category and Budget */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-bold font-mono">
                    {demand.category_needed}
                  </span>
                  <div className="text-right">
                    <span className="text-xs text-[#F5F0E9]/50 block text-[10px] uppercase">Budget</span>
                    <span className="font-cinzel text-sm font-bold text-white">
                      {formatINR(demand.budget_min)} - {formatINR(demand.budget_max)}
                    </span>
                  </div>
                </div>

                <h3 className="font-cinzel text-lg font-bold text-white mb-2 line-clamp-1">
                  {demand.event_type}
                </h3>

                <div className="space-y-1.5 text-xs text-[#F5F0E9]/75 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gold" />
                    <span>{demand.venue || demand.city}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-gold" />
                    <span>Event Date: <strong>{formatDate(demand.event_date)}</strong></span>
                  </div>
                  <div className="flex items-center gap-2 text-amber-300">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Bid Deadline: {formatDate(demand.bid_deadline)}</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 text-xs text-[#F5F0E9]/80 leading-relaxed mb-6">
                  {demand.client_requirements}
                </div>
              </div>

              {/* Bottom Action Footer */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                {hasBid ? (
                  <div className="w-full p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Bid Placed: {formatINR(existingBid?.bid_amount)}
                    </span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-emerald-500/20">
                      {existingBid?.status}
                    </span>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => openBidModal(demand)}
                    className="gold-btn w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Gavel className="w-4 h-4" />
                    <span>Submit Competitive Bid</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Place Bid Modal */}
      {activeDemand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-xl glass-panel rounded-3xl p-6 sm:p-8 relative border-gold/40 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <div>
                <span className="text-[10px] uppercase font-bold text-gold tracking-wider">
                  Place Artist Proposal
                </span>
                <h3 className="font-cinzel text-xl font-bold text-white">
                  {activeDemand.event_type}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveDemand(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleBidSubmit} className="space-y-4">
              <div className="p-3 rounded-xl bg-gold/10 border border-gold/25 text-xs text-gold flex items-center justify-between">
                <span>Client Budget: {formatINR(activeDemand.budget_min)} – {formatINR(activeDemand.budget_max)}</span>
                <span className="font-mono text-[11px] font-bold">{activeDemand.city}</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Your Bid Amount (INR) *
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-gold font-bold">₹</span>
                  <input
                    type="number"
                    required
                    step="1000"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(Number(e.target.value))}
                    className="glass-input w-full pl-9 pr-4 py-3 rounded-xl text-sm font-mono font-bold text-white"
                  />
                </div>
                <p className="text-[11px] text-[#F5F0E9]/50 mt-1">
                  Net estimated artist payout (after 15% platform fee): <strong className="text-gold">{formatINR(Math.round(bidAmount * 0.85))}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Proposed Performance Duration (Minutes)
                </label>
                <input
                  type="number"
                  step="30"
                  value={proposedDuration}
                  onChange={(e) => setProposedDuration(Number(e.target.value))}
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Proposed Package & Inclusions
                </label>
                <input
                  type="text"
                  required
                  value={proposedPackage}
                  onChange={(e) => setProposedPackage(e.target.value)}
                  placeholder="e.g. 4-hour performance + sound equipment + DJ console"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Pitch to Client / Personal Note
                </label>
                <textarea
                  rows={3}
                  value={messageToClient}
                  onChange={(e) => setMessageToClient(e.target.value)}
                  className="glass-input w-full p-3 rounded-xl text-xs"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveDemand(null)}
                  className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingBid}
                  className="gold-btn flex-1 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {isSubmittingBid ? 'Submitting Bid...' : 'Confirm & Submit Bid'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

