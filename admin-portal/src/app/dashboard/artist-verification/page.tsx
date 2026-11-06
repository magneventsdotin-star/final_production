"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { marketplaceStore } from '@database/marketplace-api';
import { ArtistProfile } from '@database/marketplace-store';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  XCircle,
  Search,
  Filter,
  CheckCircle2,
  ExternalLink,
  ChevronRight,
  User,
  MapPin,
  Sparkles,
  Layers
} from 'lucide-react';

export default function ArtistVerificationQueuePage() {
  const [artists, setArtists] = useState<ArtistProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await marketplaceStore.getArtists();
      setArtists(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filtered
  const filtered = artists.filter(a => {
    if (statusFilter !== 'all' && a.verification_status !== statusFilter) return false;
    if (categoryFilter !== 'all' && a.category.toLowerCase() !== categoryFilter.toLowerCase()) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        a.full_name.toLowerCase().includes(q) ||
        (a.stage_name && a.stage_name.toLowerCase().includes(q)) ||
        (a.city && a.city.toLowerCase().includes(q)) ||
        a.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Checkbox helpers
  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const selectAll = () => {
    if (selectedIds.length === filtered.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filtered.map(a => a.id));
    }
  };

  // Bulk Actions
  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) return;
    setIsProcessing(true);
    try {
      for (const id of selectedIds) {
        await marketplaceStore.updateVerificationStatus(id, 'verified', 'Approved via bulk review.');
      }
      toast.success(`Successfully approved ${selectedIds.length} artist(s)!`);
      setSelectedIds([]);
      await loadData();
    } catch (e) {
      toast.error('Bulk approval failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBulkRequestChanges = async () => {
    if (selectedIds.length === 0) return;
    const note = prompt('Enter change request feedback to send to selected artists:');
    if (!note) return;

    setIsProcessing(true);
    try {
      for (const id of selectedIds) {
        await marketplaceStore.updateVerificationStatus(id, 'changes_requested', note);
      }
      toast.success(`Requested changes for ${selectedIds.length} artist(s).`);
      setSelectedIds([]);
      await loadData();
    } catch (e) {
      toast.error('Bulk request failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Metrics
  const pendingCount = artists.filter(a => a.verification_status === 'pending_verification').length;
  const changesCount = artists.filter(a => a.verification_status === 'changes_requested').length;
  const verifiedCount = artists.filter(a => a.verification_status === 'verified').length;
  const rejectedCount = artists.filter(a => a.verification_status === 'rejected').length;

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Artist Verification & KYC Queue
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review government Aadhaar/PAN identity documents, selfie biometric match, and portfolio reels.
          </p>
        </div>

        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleBulkApprove}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve Selected ({selectedIds.length})
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleBulkRequestChanges}
              className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
            >
              <AlertTriangle className="w-4 h-4" />
              Request Changes ({selectedIds.length})
            </button>
          </div>
        )}
      </div>

      {/* Metrics Header */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              Pending Review
            </div>
            <div className="text-2xl font-black text-amber-900 mt-1">{pendingCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-200/60 flex items-center justify-center text-amber-800">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-rose-800">
              Changes Requested
            </div>
            <div className="text-2xl font-black text-rose-900 mt-1">{changesCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-200/60 flex items-center justify-center text-rose-800">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              Verified Artists
            </div>
            <div className="text-2xl font-black text-emerald-900 mt-1">{verifiedCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-200/60 flex items-center justify-center text-emerald-800">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
              Rejected / Ineligible
            </div>
            <div className="text-2xl font-black text-slate-800 mt-1">{rejectedCount}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-200 flex items-center justify-center text-slate-700">
            <XCircle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search artists by name, stage alias, city or email..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-2 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Statuses</option>
            <option value="pending_verification">Pending Review</option>
            <option value="changes_requested">Changes Requested</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="py-2 px-3 rounded-xl border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">All Categories</option>
            <option value="Singer">Singer</option>
            <option value="DJ">DJ</option>
            <option value="Band">Band</option>
            <option value="Comedian">Comedian</option>
            <option value="Anchor">Anchor</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={filtered.length > 0 && selectedIds.length === filtered.length}
                    onChange={selectAll}
                    className="w-4 h-4 rounded accent-indigo-600"
                  />
                </th>
                <th className="py-3 px-4">Artist Profile</th>
                <th className="py-3 px-4">Category & Genres</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Submitted At</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((artist) => {
                const isSelected = selectedIds.includes(artist.id);
                const isVerified = artist.verification_status === 'verified';
                const isPending = artist.verification_status === 'pending_verification';
                const isChangesReq = artist.verification_status === 'changes_requested';
                const isRejected = artist.verification_status === 'rejected';

                return (
                  <tr
                    key={artist.id}
                    className={`hover:bg-slate-50 transition-colors ${isSelected ? 'bg-indigo-50/40' : ''}`}
                  >
                    <td className="py-3.5 px-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelect(artist.id)}
                        className="w-4 h-4 rounded accent-indigo-600"
                      />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                          <img
                            src={artist.portfolio_links?.media?.[0] || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=200'}
                            alt={artist.full_name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <div className="font-bold text-slate-900">
                            {artist.stage_name || artist.full_name}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono">
                            {artist.email} • {artist.phone}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">{artist.category}</span>
                      <div className="text-[11px] text-slate-500 truncate max-w-[160px]">
                        {artist.sub_categories?.join(', ') || 'General Performance'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium">
                      <div className="flex items-center gap-1 text-slate-700">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{artist.city}, {artist.state}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-500">
                      {formatDate(artist.created_at)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                          isVerified
                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                            : isPending
                            ? 'bg-amber-100 text-amber-800 border border-amber-300 animate-pulse'
                            : isChangesReq
                            ? 'bg-rose-100 text-rose-800 border border-rose-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {isVerified && <ShieldCheck className="w-3 h-3" />}
                        {isPending && <Clock className="w-3 h-3" />}
                        {isChangesReq && <AlertTriangle className="w-3 h-3" />}
                        {artist.verification_status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        href={`/dashboard/artist-verification/${artist.id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 font-bold text-xs transition-all"
                      >
                        <span>Review KYC</span>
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
    </div>
  );
}

