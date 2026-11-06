"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { marketplaceStore } from '@database/marketplace-api';
import { ClientDemand, ArtistBid } from '@database/marketplace-store';
import { formatINR, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Compass,
  Plus,
  Search,
  Filter,
  Calendar,
  MapPin,
  Clock,
  Gavel,
  ChevronRight,
  Send,
  Users,
  CheckCircle2,
  DollarSign
} from 'lucide-react';

export default function ClientDemandsAdminPage() {
  const [demands, setDemands] = useState<ClientDemand[]>([]);
  const [bidsCountMap, setBidsCountMap] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal State for New Demand Broadcast
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [eventType, setEventType] = useState('Grand Wedding Sangeet');
  const [categoryNeeded, setCategoryNeeded] = useState('DJ');
  const [city, setCity] = useState('Delhi');
  const [venue, setVenue] = useState('The Leela Palace, Chanakyapuri');
  const [eventDate, setEventDate] = useState('2026-12-10');
  const [budgetMin, setBudgetMin] = useState(80000);
  const [budgetMax, setBudgetMax] = useState(150000);
  const [requirements, setRequirements] = useState('High energy crowd entertainment with Bollywood EDM & custom tracks.');
  const [deadlineHours, setDeadlineHours] = useState(48);
  const [clientName, setClientName] = useState('Rajesh Singhania');
  const [clientPhone, setClientPhone] = useState('+91 98111 22334');
  const [clientEmail, setClientEmail] = useState('singhania.events@example.com');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadDemands = async () => {
    setLoading(true);
    try {
      const data = await marketplaceStore.getClientDemands();
      setDemands(data);

      const counts: Record<string, number> = {};
      for (const d of data) {
        const bids = await marketplaceStore.getBidsForDemand(d.id);
        counts[d.id] = bids.length;
      }
      setBidsCountMap(counts);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDemands();
  }, []);

  const handleCreateDemand = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const deadline = new Date(Date.now() + deadlineHours * 3600 * 1000).toISOString();
      const newDemand = await marketplaceStore.createClientDemand({
        event_type: eventType,
        category_needed: categoryNeeded,
        city,
        venue,
        event_date: eventDate,
        budget_min: Number(budgetMin),
        budget_max: Number(budgetMax),
        client_requirements: requirements,
        bid_deadline: deadline,
        client_name: clientName,
        client_phone: clientPhone,
        client_email: clientEmail
      });

      toast.success(`Client demand broadcasted! Matching verified ${categoryNeeded}s within 50km notified.`);
      setShowCreateModal(false);
      await loadDemands();
    } catch (e) {
      toast.error('Failed to broadcast demand.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredDemands = demands.filter(d => {
    if (statusFilter !== 'all' && d.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        d.event_type.toLowerCase().includes(q) ||
        d.city.toLowerCase().includes(q) ||
        d.category_needed.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Client Demands & Bidding Marketplace
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Broadcast verified client inquiries to qualified artists, manage competitive bidding, and assign winners.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateModal(true)}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Broadcast New Demand</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by event type, city or category..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="py-2 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
        >
          <option value="all">All Statuses</option>
          <option value="open">Open (Bidding Active)</option>
          <option value="assigned">Assigned (Winner Selected)</option>
          <option value="closed">Closed / Expired</option>
        </select>
      </div>

      {/* Demands Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4">Opportunity</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Location & Date</th>
                <th className="py-3 px-4">Budget Range</th>
                <th className="py-3 px-4">Bids Received</th>
                <th className="py-3 px-4">Deadline</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredDemands.map((demand) => {
                const bidsCount = bidsCountMap[demand.id] || 0;
                const isOpen = demand.status === 'open';
                const isAssigned = demand.status === 'assigned';

                return (
                  <tr key={demand.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900">{demand.event_type}</div>
                      <div className="text-[11px] text-slate-500 line-clamp-1 max-w-[200px]">
                        {demand.client_requirements}
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 font-bold font-mono text-[10px]">
                        {demand.category_needed}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      <div className="flex items-center gap-1 text-slate-800 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{demand.city}</span>
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {formatDate(demand.event_date)}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {formatINR(demand.budget_min)} - {formatINR(demand.budget_max)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold font-mono">
                        <Gavel className="w-3.5 h-3.5" />
                        {bidsCount} Bid{bidsCount !== 1 ? 's' : ''}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {formatDate(demand.bid_deadline)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                          isOpen
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : isAssigned
                            ? 'bg-purple-100 text-purple-800 border border-purple-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {demand.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/client-demands/${demand.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm transition-all"
                      >
                        <span>View Bids & Assign</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Broadcast New Client Demand */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <Compass className="w-5 h-5 text-indigo-600" />
                Broadcast Client Demand as Opportunity
              </h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleCreateDemand} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    Event Title / Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    placeholder="e.g. Sangeet Celebration"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    Category Needed *
                  </label>
                  <select
                    value={categoryNeeded}
                    onChange={(e) => setCategoryNeeded(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Singer">Singer</option>
                    <option value="DJ">DJ</option>
                    <option value="Band">Band</option>
                    <option value="Comedian">Comedian</option>
                    <option value="Anchor">Anchor</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    Event Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    Venue Address
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="e.g. The Taj Mahal Palace, Colaba"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    Budget Min (INR)
                  </label>
                  <input
                    type="number"
                    step="5000"
                    value={budgetMin}
                    onChange={(e) => setBudgetMin(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                    Budget Max (INR)
                  </label>
                  <input
                    type="number"
                    step="5000"
                    value={budgetMax}
                    onChange={(e) => setBudgetMax(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                  Client Requirements & Crowd Notes
                </label>
                <textarea
                  rows={2}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Client Info (Admin-only visibility) */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
                <span className="text-[11px] font-bold uppercase text-slate-500 block">Client Contact (Internal):</span>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client Name"
                    className="p-1.5 border rounded-lg bg-white"
                  />
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Phone"
                    className="p-1.5 border rounded-lg bg-white"
                  />
                  <input
                    type="email"
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="Email"
                    className="p-1.5 border rounded-lg bg-white"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl border text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                >
                  {isSubmitting ? 'Broadcasting...' : 'Broadcast to Verified Artists'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

