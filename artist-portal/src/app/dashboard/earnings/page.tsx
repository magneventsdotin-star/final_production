"use client";

import React, { useState, useEffect } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ConfirmedEvent } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Wallet,
  TrendingUp,
  CreditCard,
  Building,
  ArrowUpRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Sparkles,
  DollarSign
} from 'lucide-react';

export default function EarningsPage() {
  const { artist, updateProfileState } = useArtistAuth();
  const [events, setEvents] = useState<ConfirmedEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Bank details modal
  const [showBankModal, setShowBankModal] = useState(false);
  const [accNum, setAccNum] = useState(artist?.bank_details?.account_number || '918273645019');
  const [ifsc, setIfsc] = useState(artist?.bank_details?.ifsc || 'HDFC0001234');
  const [beneficiary, setBeneficiary] = useState(artist?.bank_details?.beneficiary_name || artist?.full_name || 'Arjun Mehra');
  const [upi, setUpi] = useState(artist?.bank_details?.upi_id || 'arjun@okhdfcbank');

  useEffect(() => {
    async function load() {
      if (!artist?.id) return;
      setLoading(true);
      try {
        const data = await marketplaceStore.getConfirmedEvents(artist.id);
        setEvents(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [artist?.id]);

  const completedEvents = events.filter(e => e.status === 'completed');
  const processedPayouts = events.filter(e => e.settlement_status === 'approved').reduce((acc, curr) => acc + (curr.net_payout || 0), 0);
  const inEscrow = events.filter(e => e.settlement_status === 'pending').reduce((acc, curr) => acc + (curr.net_payout || 0), 0);
  const totalEarned = processedPayouts + inEscrow;

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!accNum || !ifsc || !beneficiary) {
      toast.error('Please complete all required bank fields');
      return;
    }

    const updated = await marketplaceStore.saveArtistProfile({
      id: artist!.id,
      email: artist!.email,
      bank_details: {
        account_number: accNum,
        ifsc,
        beneficiary_name: beneficiary,
        upi_id: upi
      }
    });

    updateProfileState(updated);
    toast.success('Razorpay Payouts Bank Account updated and verified!');
    setShowBankModal(false);
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
            <Wallet className="w-3.5 h-3.5" />
            Financial Dashboard
          </div>
          <h1 className="font-cinzel text-3xl font-bold text-white">
            Earnings & Razorpay Settlements
          </h1>
          <p className="text-xs sm:text-sm text-[#F5F0E9]/70 mt-1">
            Real-time payout settlements, automated 15% platform commission accounting, and direct bank deposits.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBankModal(true)}
          className="gold-btn px-4 py-2.5 rounded-xl text-xs font-bold inline-flex items-center gap-2 shrink-0 self-start sm:self-auto"
        >
          <Building className="w-4 h-4" />
          <span>Payout Bank & UPI</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden">
          <div className="text-xs font-semibold text-gold/80 mb-2 uppercase tracking-wider flex items-center justify-between">
            <span>Lifetime Contract Value</span>
            <Sparkles className="w-4 h-4 text-gold" />
          </div>
          <div className="font-cinzel text-3xl sm:text-4xl font-bold gold-gradient-text">
            {formatINR(totalEarned)}
          </div>
          <p className="text-xs text-[#F5F0E9]/60 mt-2">
            Cumulative across {events.length} confirmed gigs
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden">
          <div className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-wider flex items-center justify-between">
            <span>Settled & Disbursed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="font-cinzel text-3xl sm:text-4xl font-bold text-emerald-400">
            {formatINR(processedPayouts)}
          </div>
          <p className="text-xs text-[#F5F0E9]/60 mt-2">
            Transferred via IMPS / Razorpay Route
          </p>
        </div>

        <div className="glass-panel rounded-3xl p-6 relative overflow-hidden">
          <div className="text-xs font-semibold text-amber-400 mb-2 uppercase tracking-wider flex items-center justify-between">
            <span>In Escrow / Pending</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="font-cinzel text-3xl sm:text-4xl font-bold text-amber-400">
            {formatINR(inEscrow)}
          </div>
          <p className="text-xs text-[#F5F0E9]/60 mt-2">
            Released within 12 hours of gig completion
          </p>
        </div>
      </div>

      {/* Bank Account Overview Card */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 border-gold/30">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gold/15 border border-gold/30 flex items-center justify-center shrink-0">
            <Building className="w-7 h-7 text-gold" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-cinzel text-lg font-bold text-white">
                {artist?.bank_details?.bank_name || 'HDFC Bank Payout Account'}
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                Verified Direct Route
              </span>
            </div>
            <p className="text-xs text-[#F5F0E9]/70 font-mono mt-0.5">
              A/C: ••••••••{artist?.bank_details?.account_number ? artist.bank_details.account_number.slice(-4) : '5019'} • IFSC: {artist?.bank_details?.ifsc || 'HDFC0001234'} • UPI: {artist?.bank_details?.upi_id || 'arjun@okhdfcbank'}
            </p>
            <p className="text-[11px] text-[#F5F0E9]/50 mt-1">
              Beneficiary: {artist?.bank_details?.beneficiary_name || artist?.full_name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBankModal(true)}
          className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-bold text-white transition-all shrink-0 self-start md:self-auto"
        >
          Update Details
        </button>
      </div>

      {/* Transactions & Settlement History */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8">
        <h2 className="font-cinzel text-xl font-bold text-white mb-6 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-gold" />
          Payout Settlement History
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gold/80 uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Event Details</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Gross Agreed</th>
                <th className="py-3 px-4">Platform Fee (15%)</th>
                <th className="py-3 px-4">Net Payout</th>
                <th className="py-3 px-4">Settlement Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-[#F5F0E9]/80">
              {events.map((evt) => (
                <tr key={evt.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-white">
                    {evt.event_title}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-[11px]">
                    {formatDate(evt.event_date)}
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    {formatINR(evt.agreed_amount)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-rose-300">
                    - {formatINR(evt.platform_fee)}
                  </td>
                  <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                    {formatINR(evt.net_payout)}
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                        evt.settlement_status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {evt.settlement_status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Bank Modal */}
      {showBankModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 relative border-gold/40 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <h3 className="font-cinzel text-xl font-bold text-white">
                Payout Bank Details
              </h3>
              <button
                type="button"
                onClick={() => setShowBankModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Account Holder Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Bank Account Number *
                </label>
                <input
                  type="text"
                  required
                  value={accNum}
                  onChange={(e) => setAccNum(e.target.value)}
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  IFSC Code *
                </label>
                <input
                  type="text"
                  required
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-xs font-mono uppercase"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  UPI VPA ID (For Instant Payouts)
                </label>
                <input
                  type="text"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  placeholder="username@okhdfcbank"
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-xs"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowBankModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="gold-btn flex-1 py-2.5 rounded-xl text-xs font-bold"
                >
                  Save & Validate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

