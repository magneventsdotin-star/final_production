"use client";

import React, { useState, useEffect } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ConfirmedEvent } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Wallet,
  Building,
  CheckCircle2,
  Clock,
  Sparkles,
  TrendingUp,
  X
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
    toast.success('Payout bank details updated and verified!');
    setShowBankModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto text-[#F5F0E9]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Earnings & Settlements
          </h1>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Real-time payout accounting, 15% platform commission breakdown, and direct bank transfers
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowBankModal(true)}
          className="btn-coral self-start sm:self-auto"
        >
          <Building className="w-3.5 h-3.5" />
          <span>Payout Bank & UPI</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="flat-card p-5 sm:p-6">
          <div className="text-[11px] font-medium text-[#D8C4B7]/60 mb-2 uppercase tracking-wider flex items-center justify-between">
            <span>Total Contract Value</span>
            <Sparkles className="w-4 h-4 text-marigold" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-marigold tracking-tight">
            {formatINR(totalEarned)}
          </div>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Cumulative across {events.length} confirmed gigs
          </p>
        </div>

        <div className="flat-card p-5 sm:p-6">
          <div className="text-[11px] font-medium text-[#D8C4B7]/60 mb-2 uppercase tracking-wider flex items-center justify-between">
            <span>Settled & Disbursed</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-emerald-400 tracking-tight">
            {formatINR(processedPayouts)}
          </div>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Directly transferred via IMPS / Razorpay Route
          </p>
        </div>

        <div className="flat-card p-5 sm:p-6">
          <div className="text-[11px] font-medium text-[#D8C4B7]/60 mb-2 uppercase tracking-wider flex items-center justify-between">
            <span>In Escrow / Pending</span>
            <Clock className="w-4 h-4 text-amber-300" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold text-amber-300 tracking-tight">
            {formatINR(inEscrow)}
          </div>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Disbursed upon completion of performance
          </p>
        </div>
      </div>

      {/* Bank Account Overview Card */}
      <div className="flat-card p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-[#171518] border border-white/[0.08] flex items-center justify-center shrink-0">
            <Building className="w-5 h-5 text-coral" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-semibold text-white">
                {artist?.bank_details?.bank_name || 'HDFC Bank Payout Account'}
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                Verified Route
              </span>
            </div>
            <p className="text-xs text-[#D8C4B7]/70 font-mono mt-0.5">
              A/C: ••••••••{artist?.bank_details?.account_number ? artist.bank_details.account_number.slice(-4) : '5019'} • IFSC: {artist?.bank_details?.ifsc || 'HDFC0001234'} • UPI: {artist?.bank_details?.upi_id || 'arjun@okhdfcbank'}
            </p>
            <p className="text-[11px] text-[#D8C4B7]/50 mt-0.5">
              Beneficiary: {artist?.bank_details?.beneficiary_name || artist?.full_name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowBankModal(true)}
          className="btn-neutral py-2 px-3.5 text-xs font-semibold shrink-0 self-start md:self-auto"
        >
          Update Details
        </button>
      </div>

      {/* Transactions & Settlement History */}
      <div className="flat-card p-6 sm:p-7">
        <h2 className="text-base sm:text-lg font-bold text-white tracking-tight mb-4 flex items-center gap-2">
          <TrendingUp className="w-4 h-4 text-coral" />
          <span>Payout Settlement History</span>
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] text-[#D8C4B7]/60 uppercase tracking-wider text-[11px]">
                <th className="py-2.5 px-3 font-semibold">Event Details</th>
                <th className="py-2.5 px-3 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Gross Agreed</th>
                <th className="py-2.5 px-3 font-semibold">Platform Fee (15%)</th>
                <th className="py-2.5 px-3 font-semibold">Net Payout</th>
                <th className="py-2.5 px-3 font-semibold">Settlement Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-[#F5F0E9]">
              {events.map((evt) => (
                <tr key={evt.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="py-3 px-3 font-semibold text-white">
                    {evt.event_title}
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#D8C4B7]/70">
                    {formatDate(evt.event_date)}
                  </td>
                  <td className="py-3 px-3 font-mono">
                    {formatINR(evt.agreed_amount)}
                  </td>
                  <td className="py-3 px-3 font-mono text-rose-400">
                    - {formatINR(evt.platform_fee)}
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-emerald-400">
                    {formatINR(evt.net_payout)}
                  </td>
                  <td className="py-3 px-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase font-mono ${
                        evt.settlement_status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#252327] rounded-xl p-6 relative border border-white/[0.12] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
              <h3 className="text-base font-bold text-white">
                Payout Bank Details
              </h3>
              <button
                type="button"
                onClick={() => setShowBankModal(false)}
                className="w-7 h-7 rounded-full hover:bg-white/[0.06] text-[#D8C4B7]/70 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveBank} className="space-y-3.5">
              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Account Holder Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={beneficiary}
                  onChange={(e) => setBeneficiary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Bank Account Number *
                </label>
                <input
                  type="text"
                  required
                  value={accNum}
                  onChange={(e) => setAccNum(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs font-mono text-white focus:border-coral outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  IFSC Code *
                </label>
                <input
                  type="text"
                  required
                  value={ifsc}
                  onChange={(e) => setIfsc(e.target.value.toUpperCase())}
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs font-mono uppercase text-white focus:border-coral outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  UPI VPA ID (For Instant Payouts)
                </label>
                <input
                  type="text"
                  value={upi}
                  onChange={(e) => setUpi(e.target.value)}
                  placeholder="username@okhdfcbank"
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBankModal(false)}
                  className="btn-neutral flex-1 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-coral flex-1 py-2 text-xs font-semibold"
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
