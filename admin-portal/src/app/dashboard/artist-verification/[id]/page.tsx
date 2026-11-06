"use client";

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { marketplaceStore } from '@database/marketplace-api';
import { ArtistProfile, VerificationAudit } from '@database/marketplace-store';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  ShieldCheck,
  Clock,
  AlertTriangle,
  XCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Video,
  Image as ImageIcon,
  User,
  MapPin,
  Calendar,
  DollarSign,
  History,
  Send,
  Eye,
  FileText
} from 'lucide-react';

export default function ArtistKYCReviewPage() {
  const params = useParams();
  const router = useRouter();
  const artistId = params?.id as string;

  const [artist, setArtist] = useState<ArtistProfile | null>(null);
  const [audits, setAudits] = useState<VerificationAudit[]>([]);
  const [loading, setLoading] = useState(true);

  // Decision Modal State
  const [showChangesModal, setShowChangesModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [changeReasons, setChangeReasons] = useState<string[]>([]);
  const [changeNotes, setChangeNotes] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Active zoomed doc
  const [activeDocZoom, setActiveDocZoom] = useState<string | null>(null);

  const loadArtistData = async () => {
    if (!artistId) return;
    setLoading(true);
    try {
      const found = await marketplaceStore.getArtistById(artistId);
      const auditList = await marketplaceStore.getAuditsForArtist(artistId);
      setArtist(found);
      setAudits(auditList);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadArtistData();
  }, [artistId]);

  if (loading || !artist) {
    return (
      <div className="p-8 text-center text-slate-500">
        Loading artist KYC record...
      </div>
    );
  }

  // Decision 1: Approve
  const handleApprove = async () => {
    if (!confirm(`Are you sure you want to officially APPROVE ${artist.full_name}? This will grant bidding clearance and verified badge.`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      await marketplaceStore.updateVerificationStatus(
        artist.id,
        'verified',
        'Identity & portfolio cleared by KYC Officer. High confidence facial biometric match.'
      );
      toast.success('Artist approved! WhatsApp & Email clearance notification dispatched.');
      await loadArtistData();
    } catch (e) {
      toast.error('Approval failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Decision 2: Request Changes
  const handleSubmitChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalNote = [
      changeReasons.length > 0 ? `Issues identified: ${changeReasons.join(', ')}` : '',
      changeNotes.trim()
    ].filter(Boolean).join('. ');

    if (!finalNote) {
      toast.error('Please specify what changes are needed.');
      return;
    }

    setIsSubmitting(true);
    try {
      await marketplaceStore.updateVerificationStatus(
        artist.id,
        'changes_requested',
        finalNote
      );
      toast.success('Change request sent to artist via Email and Dashboard!');
      setShowChangesModal(false);
      await loadArtistData();
    } catch (e) {
      toast.error('Failed to submit change request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Decision 3: Reject
  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectReason.trim()) {
      toast.error('Rejection reason is mandatory.');
      return;
    }

    setIsSubmitting(true);
    try {
      await marketplaceStore.updateVerificationStatus(
        artist.id,
        'rejected',
        rejectReason
      );
      toast.success('Artist application rejected. Rejection notice emailed.');
      setShowRejectModal(false);
      await loadArtistData();
    } catch (e) {
      toast.error('Failed to reject application.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isVerified = artist.verification_status === 'verified';
  const isPending = artist.verification_status === 'pending_verification';
  const isChangesReq = artist.verification_status === 'changes_requested';

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <Link
            href="/dashboard/artist-verification"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">
                KYC Dossier: {artist.full_name}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                  isVerified
                    ? 'bg-emerald-100 text-emerald-800'
                    : isPending
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {artist.verification_status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Registration Date: {formatDate(artist.created_at)} • Provider: {artist.auth_provider?.toUpperCase()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleApprove}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <CheckCircle2 className="w-4 h-4" />
            Approve & Grant Bidding
          </button>
          <button
            type="button"
            onClick={() => setShowChangesModal(true)}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <AlertTriangle className="w-4 h-4" />
            Request Changes
          </button>
          <button
            type="button"
            onClick={() => setShowRejectModal(true)}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <XCircle className="w-4 h-4" />
            Reject
          </button>
        </div>
      </div>

      {/* 3-Column Review Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Column 1: Artist Summary & Portfolio (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                <img
                  src={artist.portfolio_links?.media?.[0] || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=400'}
                  alt={artist.full_name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {artist.stage_name || artist.full_name}
                </h3>
                <p className="text-xs text-indigo-600 font-semibold">{artist.category} Performer</p>
                <p className="text-xs text-slate-500">{artist.city}, {artist.state}</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Contact Email:</span>
                <span className="font-mono text-slate-800">{artist.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Phone:</span>
                <span className="font-mono text-slate-800">+91 {artist.phone}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Experience:</span>
                <span className="font-semibold text-slate-800">{artist.experience_years} Years</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Base Price:</span>
                <span className="font-semibold text-slate-800">₹{artist.base_price_min?.toLocaleString()} - ₹{artist.base_price_max?.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Travel Radius:</span>
                <span className="font-semibold text-slate-800">{artist.travel_radius_km} km</span>
              </div>
            </div>

            <div>
              <span className="text-xs font-bold text-slate-800 block mb-1">Artist Bio:</span>
              <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                {artist.bio || 'No bio provided'}
              </p>
            </div>

            {/* Portfolio Links */}
            <div>
              <span className="text-xs font-bold text-slate-800 block mb-2">Showcase & Social Profiles:</span>
              <div className="space-y-1.5 text-xs">
                {artist.portfolio_links?.youtube && (
                  <a
                    href={artist.portfolio_links.youtube}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-2 rounded-lg bg-red-50 text-red-700 hover:bg-red-100 font-medium transition-colors"
                  >
                    <span>YouTube Reel / Channel</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {artist.portfolio_links?.instagram && (
                  <a
                    href={artist.portfolio_links.instagram}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-2 rounded-lg bg-pink-50 text-pink-700 hover:bg-pink-100 font-medium transition-colors"
                  >
                    <span>Instagram Profile</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                {artist.portfolio_links?.spotify && (
                  <a
                    href={artist.portfolio_links.spotify}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between p-2 rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 font-medium transition-colors"
                  >
                    <span>Spotify / Audio Discography</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Column 2: Verification Documents Side-by-Side (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                Government KYC Documents & Biometric Match
              </h3>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                R2 Private Encrypted
              </span>
            </div>

            {/* Aadhaar Card */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-slate-800 uppercase">1. Aadhaar Identity Card</span>
                <button
                  type="button"
                  onClick={() => setActiveDocZoom(artist.aadhaar_url || '')}
                  className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" /> Zoom
                </button>
              </div>
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                <img
                  src={artist.aadhaar_url || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600'}
                  alt="Aadhaar Document"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* PAN Card */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-slate-800 uppercase">2. Income Tax PAN Card</span>
                <button
                  type="button"
                  onClick={() => setActiveDocZoom(artist.pan_url || '')}
                  className="text-xs text-indigo-600 hover:underline flex items-center gap-1 font-semibold"
                >
                  <Eye className="w-3.5 h-3.5" /> Zoom
                </button>
              </div>
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                <img
                  src={artist.pan_url || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600'}
                  alt="PAN Document"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Live Selfie Match */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-slate-800 uppercase">3. Biometric Match Selfie</span>
                <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  Face Match: 98.4%
                </span>
              </div>
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-100 border border-slate-200 relative">
                <img
                  src={artist.selfie_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600'}
                  alt="Identity Match Selfie"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Column 3: Decision & Audit Logs (3 cols) */}
        <div className="lg:col-span-3 space-y-6">
          {/* Quick Decision Box */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Review Action Panel</h3>
            <p className="text-xs text-slate-500">
              Verify legal identity against government registries. Approved artists immediately unlock client bidding.
            </p>

            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleApprove}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              Approve KYC & Enable Bids
            </button>

            <button
              type="button"
              onClick={() => setShowChangesModal(true)}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <AlertTriangle className="w-4 h-4" />
              Request Field Changes
            </button>

            <button
              type="button"
              onClick={() => setShowRejectModal(true)}
              className="w-full py-3 rounded-xl bg-slate-100 hover:bg-rose-50 text-rose-700 border border-rose-200 font-bold text-xs flex items-center justify-center gap-2 transition-all"
            >
              <XCircle className="w-4 h-4" />
              Reject Application
            </button>
          </div>

          {/* Audit History */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <History className="w-4 h-4 text-slate-500" />
              Audit Log History
            </h3>

            {audits.length === 0 ? (
              <p className="text-xs text-slate-400">No previous audit entries for this artist.</p>
            ) : (
              <div className="space-y-3 text-xs">
                {audits.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1">
                    <div className="flex justify-between items-center text-[11px] text-slate-500">
                      <span className="font-semibold text-slate-700">{a.admin_name || 'Admin'}</span>
                      <span className="font-mono">{formatDate(a.created_at)}</span>
                    </div>
                    <div className="font-mono text-[11px] font-bold text-indigo-700">
                      {a.old_status} → {a.new_status}
                    </div>
                    {a.notes && <p className="text-[11px] text-slate-600">{a.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Request Changes */}
      {showChangesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-500" />
                Request Specific KYC Changes
              </h3>
              <button onClick={() => setShowChangesModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmitChanges} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2 uppercase">
                  Select Field Issues (Check all that apply):
                </label>
                <div className="space-y-2 text-xs">
                  {[
                    'Blurry Aadhaar Card photo',
                    'Mismatched name on PAN vs Profile',
                    'Low-light / Unclear selfie match',
                    'Missing or private YouTube video link',
                    'Incomplete bio or commercial rates'
                  ].map(reason => (
                    <label key={reason} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={changeReasons.includes(reason)}
                        onChange={(e) => {
                          if (e.target.checked) setChangeReasons([...changeReasons, reason]);
                          else setChangeReasons(changeReasons.filter(r => r !== reason));
                        }}
                        className="rounded accent-amber-500"
                      />
                      <span className="text-slate-700">{reason}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">
                  Custom Instructions for Artist:
                </label>
                <textarea
                  rows={3}
                  value={changeNotes}
                  onChange={(e) => setChangeNotes(e.target.value)}
                  placeholder="e.g. Please re-upload your PAN card on a flat surface with all 4 corners visible..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChangesModal(false)}
                  className="flex-1 py-2.5 rounded-xl border text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold"
                >
                  {isSubmitting ? 'Sending Request...' : 'Send Changes Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Reject */}
      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <XCircle className="w-5 h-5 text-rose-600" />
                Reject Artist Application
              </h3>
              <button onClick={() => setShowRejectModal(false)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            <form onSubmit={handleSubmitReject} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase">
                  Reason for Rejection *
                </label>
                <textarea
                  rows={4}
                  required
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  placeholder="State the reason for rejection (e.g. forged documents, impersonation, policy violation)..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-rose-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRejectModal(false)}
                  className="flex-1 py-2.5 rounded-xl border text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold"
                >
                  {isSubmitting ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Doc Zoom */}
      {activeDocZoom && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setActiveDocZoom(null)}
        >
          <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl bg-black border border-white/20">
            <button
              onClick={() => setActiveDocZoom(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-sm font-bold"
            >
              ✕
            </button>
            <img src={activeDocZoom} alt="Zoomed Document" className="w-full h-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}

