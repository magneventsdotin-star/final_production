"use client";

import React, { useState } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { toast } from 'sonner';
import {
  Lock,
  ShieldCheck,
  Save
} from 'lucide-react';

export default function ArtistProfilePage() {
  const { artist, updateProfileState } = useArtistAuth();

  const isVerified = artist?.verification_status === 'verified';

  // State
  const [fullName] = useState(artist?.full_name || '');
  const [category] = useState(artist?.category || 'DJ');
  const [stageName, setStageName] = useState(artist?.stage_name || '');
  const [bio, setBio] = useState(artist?.bio || '');
  const [experienceYears, setExperienceYears] = useState(artist?.experience_years || 5);
  const [city, setCity] = useState(artist?.city || 'Mumbai');
  const [state, setState] = useState(artist?.state || 'Maharashtra');
  const [travelRadius, setTravelRadius] = useState(artist?.travel_radius_km || 300);
  const [baseMin, setBaseMin] = useState(artist?.base_price_min || 50000);
  const [baseMax, setBaseMax] = useState(artist?.base_price_max || 120000);
  const [youtube, setYoutube] = useState(artist?.portfolio_links?.youtube || '');
  const [instagram, setInstagram] = useState(artist?.portfolio_links?.instagram || '');
  const [spotify, setSpotify] = useState(artist?.portfolio_links?.spotify || '');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artist?.id) return;

    setIsSaving(true);
    try {
      const updated = await marketplaceStore.saveArtistProfile({
        id: artist.id,
        email: artist.email,
        stage_name: stageName,
        bio,
        experience_years: Number(experienceYears),
        city,
        state,
        travel_radius_km: Number(travelRadius),
        base_price_min: Number(baseMin),
        base_price_max: Number(baseMax),
        portfolio_links: {
          ...artist.portfolio_links,
          youtube,
          instagram,
          spotify
        }
      });

      updateProfileState(updated);
      toast.success('Artist profile updated successfully!');
    } catch (e) {
      toast.error('Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto text-[#F5F0E9]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Artist Profile
          </h1>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Manage your stage identity, commercial pricing, and portfolio links
          </p>
        </div>

        {isVerified && (
          <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5 shrink-0 self-start sm:self-auto font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Identity Verified</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Core Identity Panel */}
        <div className="flat-card p-6 sm:p-7 space-y-4">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-white/[0.08] pb-2.5">
            Identity & Credentials
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Legal Name */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider">
                  Full Legal Name
                </label>
                {isVerified && (
                  <span className="text-[10px] text-amber-400 flex items-center gap-1 font-medium">
                    <Lock className="w-3 h-3" /> Locked (KYC)
                  </span>
                )}
              </div>
              <input
                type="text"
                disabled={isVerified}
                value={fullName}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium border border-white/[0.08] ${
                  isVerified
                    ? 'bg-[#171518] text-[#D8C4B7]/50 cursor-not-allowed'
                    : 'bg-[#171518] text-white'
                }`}
              />
            </div>

            {/* Category */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider">
                  Primary Category
                </label>
                {isVerified && (
                  <span className="text-[10px] text-amber-400 flex items-center gap-1 font-medium">
                    <Lock className="w-3 h-3" /> Locked (KYC)
                  </span>
                )}
              </div>
              <input
                type="text"
                disabled={isVerified}
                value={category}
                className={`w-full px-3 py-2 rounded-lg text-xs font-medium border border-white/[0.08] ${
                  isVerified
                    ? 'bg-[#171518] text-[#D8C4B7]/50 cursor-not-allowed'
                    : 'bg-[#171518] text-white'
                }`}
              />
            </div>

            {/* Stage Name */}
            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Stage Name / Artist Alias *
              </label>
              <input
                type="text"
                required
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Years of Experience
              </label>
              <input
                type="number"
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>

            {/* Bio */}
            <div className="sm:col-span-2">
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider">
                  Short Bio
                </label>
                <span className="text-[10px] text-[#D8C4B7]/50">{bio.length}/500</span>
              </div>
              <textarea
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>
          </div>
        </div>

        {/* Location & Commercial Rates */}
        <div className="flat-card p-6 sm:p-7 space-y-4">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-white/[0.08] pb-2.5">
            Location & Standard Pricing
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Base City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                State
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Min Performance Rate (INR)
              </label>
              <input
                type="number"
                step="5000"
                value={baseMin}
                onChange={(e) => setBaseMin(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs font-mono text-marigold focus:border-coral outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Max Performance Rate (INR)
              </label>
              <input
                type="number"
                step="5000"
                value={baseMax}
                onChange={(e) => setBaseMax(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs font-mono text-marigold focus:border-coral outline-none"
              />
            </div>
          </div>
        </div>

        {/* Social Showcase */}
        <div className="flat-card p-6 sm:p-7 space-y-4">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-white/[0.08] pb-2.5">
            Portfolio & Social Links
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                YouTube URL
              </label>
              <input
                type="url"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                placeholder="https://youtube.com/..."
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Instagram URL
              </label>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                placeholder="https://instagram.com/..."
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                Spotify URL
              </label>
              <input
                type="url"
                value={spotify}
                onChange={(e) => setSpotify(e.target.value)}
                placeholder="https://spotify.com/..."
                className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="btn-coral py-2.5 px-6 text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
