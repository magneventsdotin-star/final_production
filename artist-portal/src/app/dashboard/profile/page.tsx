"use client";

import React, { useState } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { toast } from 'sonner';
import {
  UserCheck,
  Lock,
  ShieldCheck,
  Sparkles,
  Save,
  Upload,
  ExternalLink,
  MapPin,
  DollarSign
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
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
            <UserCheck className="w-3.5 h-3.5" />
            Profile Management
          </div>
          <h1 className="font-cinzel text-3xl font-bold text-white">
            Artist Brand & Performance Profile
          </h1>
          <p className="text-xs sm:text-sm text-[#F5F0E9]/70 mt-1">
            Keep your bio, commercial rates, and audio/video portfolio updated for prospective clients.
          </p>
        </div>

        {isVerified && (
          <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 shrink-0 self-start sm:self-auto font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Identity Verified Profile</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core Identity Panel */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="font-cinzel text-lg font-bold text-white border-b border-white/10 pb-3">
            1. Verified Credentials & Identity
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Locked Legal Name if Verified */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-gold/90 uppercase">
                  Full Legal Name
                </label>
                {isVerified && (
                  <span className="text-[10px] text-amber-300 flex items-center gap-1 font-semibold">
                    <Lock className="w-3 h-3" /> Locked (Verified)
                  </span>
                )}
              </div>
              <input
                type="text"
                disabled={isVerified}
                value={fullName}
                className={`w-full px-4 py-3 rounded-xl text-xs font-medium ${
                  isVerified
                    ? 'bg-black/50 border border-white/10 text-white/50 cursor-not-allowed'
                    : 'glass-input'
                }`}
              />
              {isVerified && (
                <p className="text-[10px] text-[#F5F0E9]/40 mt-1">
                  Legal name is tied to your Aadhaar/PAN KYC. Contact operations to update.
                </p>
              )}
            </div>

            {/* Locked Category if Verified */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-gold/90 uppercase">
                  Primary Category
                </label>
                {isVerified && (
                  <span className="text-[10px] text-amber-300 flex items-center gap-1 font-semibold">
                    <Lock className="w-3 h-3" /> Locked (Verified)
                  </span>
                )}
              </div>
              <input
                type="text"
                disabled={isVerified}
                value={category}
                className={`w-full px-4 py-3 rounded-xl text-xs font-medium ${
                  isVerified
                    ? 'bg-black/50 border border-white/10 text-white/50 cursor-not-allowed'
                    : 'glass-input'
                }`}
              />
            </div>

            {/* Editable Stage Name */}
            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Stage Name / Artist Alias *
              </label>
              <input
                type="text"
                required
                value={stageName}
                onChange={(e) => setStageName(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            {/* Experience */}
            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Years of Professional Experience
              </label>
              <input
                type="number"
                value={experienceYears}
                onChange={(e) => setExperienceYears(Number(e.target.value))}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            {/* Bio */}
            <div className="sm:col-span-2">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-semibold text-gold/90 uppercase">
                  Bio (500 chars limit)
                </label>
                <span className="text-[11px] text-white/50">{bio.length}/500</span>
              </div>
              <textarea
                rows={4}
                maxLength={500}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="glass-input w-full p-4 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Location & Commercial Rates */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="font-cinzel text-lg font-bold text-white border-b border-white/10 pb-3">
            2. Location & Commercial Pricing
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Base City
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                State
              </label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Min Performance Rate (INR)
              </label>
              <input
                type="number"
                step="5000"
                value={baseMin}
                onChange={(e) => setBaseMin(Number(e.target.value))}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Max Performance Rate (INR)
              </label>
              <input
                type="number"
                step="5000"
                value={baseMax}
                onChange={(e) => setBaseMax(Number(e.target.value))}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Social Showcase */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="font-cinzel text-lg font-bold text-white border-b border-white/10 pb-3">
            3. Portfolio & Social Links
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                YouTube URL
              </label>
              <input
                type="url"
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Instagram URL
              </label>
              <input
                type="url"
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Spotify URL
              </label>
              <input
                type="url"
                value={spotify}
                onChange={(e) => setSpotify(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-xs"
              />
            </div>
          </div>
        </div>

        {/* Save CTA */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="gold-btn px-8 py-3 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}

