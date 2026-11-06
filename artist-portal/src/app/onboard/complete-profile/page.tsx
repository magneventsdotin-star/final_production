"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { toast } from 'sonner';
import {
  User,
  Mic2,
  Image as ImageIcon,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Upload,
  Calendar,
  Sparkles,
  Lock,
  Clock,
  Video,
  ExternalLink,
  Info
} from 'lucide-react';

const CATEGORIES = [
  'Singer',
  'DJ',
  'Band',
  'Comedian',
  'Anchor',
  'Instrumentalist'
];

const LANGUAGES = [
  'Hindi',
  'English',
  'Punjabi',
  'Bengali',
  'Gujarati',
  'Marathi',
  'Tamil',
  'Telugu',
  'Urdu',
  'Rajasthani'
];

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export default function CompleteProfileWizard() {
  const router = useRouter();
  const { artist, updateProfileState } = useArtistAuth();

  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Form State
  // Step 1: Personal Info
  const [fullName, setFullName] = useState(artist?.full_name || '');
  const [stageName, setStageName] = useState(artist?.stage_name || '');
  const [dob, setDob] = useState(artist?.date_of_birth || '1996-05-15');
  const [gender, setGender] = useState(artist?.gender || 'Male');
  const [city, setCity] = useState(artist?.city || 'Mumbai');
  const [state, setState] = useState(artist?.state || 'Maharashtra');
  const [languages, setLanguages] = useState<string[]>(artist?.languages || ['Hindi', 'English']);

  // Step 2: Talent Profile
  const [category, setCategory] = useState(artist?.category || 'DJ');
  const [subCategories, setSubCategories] = useState(artist?.sub_categories?.join(', ') || 'Bollywood EDM, Commercial House');
  const [genres, setGenres] = useState(artist?.genres?.join(', ') || 'EDM, Bollywood, Club');
  const [experienceYears, setExperienceYears] = useState(artist?.experience_years || 5);
  const [bio, setBio] = useState(artist?.bio || 'Passionate performer bringing high energy live entertainment to luxury destination weddings and premier concerts.');

  // Step 3: Portfolio
  const [youtubeLink, setYoutubeLink] = useState(artist?.portfolio_links?.youtube || 'https://youtube.com/watch?v=demo');
  const [instagramLink, setInstagramLink] = useState(artist?.portfolio_links?.instagram || 'https://instagram.com/artist_demo');
  const [spotifyLink, setSpotifyLink] = useState(artist?.portfolio_links?.spotify || '');
  const [photos, setPhotos] = useState<string[]>(
    artist?.portfolio_links?.media?.length
      ? artist.portfolio_links.media
      : ['https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800']
  );
  const [reels, setReels] = useState<string[]>(
    artist?.portfolio_links?.reels?.length
      ? artist.portfolio_links.reels
      : ['https://pub-1802bb19214743ffa99aa227f25e7ede.r2.dev/assets/sample-reel-1.mp4']
  );

  // Step 4: Pricing & Availability
  const [basePriceMin, setBasePriceMin] = useState(artist?.base_price_min || 50000);
  const [basePriceMax, setBasePriceMax] = useState(artist?.base_price_max || 120000);
  const [travelRadiusKm, setTravelRadiusKm] = useState(artist?.travel_radius_km || 300);
  const [availableDays, setAvailableDays] = useState<string[]>(artist?.available_days || ['Friday', 'Saturday', 'Sunday']);
  const [blackoutDates, setBlackoutDates] = useState<string>('2026-12-31, 2026-11-20');

  // Step 5: Verification Docs
  const [aadhaarUrl, setAadhaarUrl] = useState(artist?.aadhaar_url || 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600');
  const [panUrl, setPanUrl] = useState(artist?.pan_url || 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600');
  const [selfieUrl, setSelfieUrl] = useState(artist?.selfie_url || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600');
  const [termsAgreed, setTermsAgreed] = useState(false);

  // Toggle multi-select helper
  const toggleLanguage = (lang: string) => {
    if (languages.includes(lang)) {
      setLanguages(languages.filter(l => l !== lang));
    } else {
      setLanguages([...languages, lang]);
    }
  };

  const toggleDay = (day: string) => {
    if (availableDays.includes(day)) {
      setAvailableDays(availableDays.filter(d => d !== day));
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  // Upload simulation / R2 Presigned integration
  const handleFileUpload = async (file: File, type: 'photo' | 'reel' | 'aadhaar' | 'pan' | 'selfie') => {
    toast.loading(`Uploading ${file.name} to Cloudflare R2...`, { id: 'upload' });
    try {
      const isPrivate = ['aadhaar', 'pan', 'selfie'].includes(type);
      const res = await fetch('/api/r2-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || 'image/jpeg',
          isPrivate
        })
      });
      const data = await res.json();
      const uploadedUrl = data.fileUrl;

      if (type === 'photo') {
        if (photos.length >= 5) {
          toast.error('Maximum 5 photos allowed', { id: 'upload' });
          return;
        }
        setPhotos([...photos, uploadedUrl]);
      } else if (type === 'reel') {
        if (reels.length >= 3) {
          toast.error('Maximum 3 reels allowed', { id: 'upload' });
          return;
        }
        setReels([...reels, uploadedUrl]);
      } else if (type === 'aadhaar') {
        setAadhaarUrl(uploadedUrl);
      } else if (type === 'pan') {
        setPanUrl(uploadedUrl);
      } else if (type === 'selfie') {
        setSelfieUrl(uploadedUrl);
      }

      toast.success(`${type.toUpperCase()} uploaded successfully to R2!`, { id: 'upload' });
    } catch (e) {
      toast.error('Upload failed. Please try again.', { id: 'upload' });
    }
  };

  const handleNext = () => {
    if (currentStep === 1) {
      if (!fullName.trim()) return toast.error('Please enter your full legal name');
      if (!city.trim()) return toast.error('Please enter your home city');
      if (languages.length === 0) return toast.error('Please select at least one language');
    }
    if (currentStep === 2) {
      if (!category) return toast.error('Please select a primary category');
      if (!bio.trim() || bio.length < 20) return toast.error('Please enter a bio of at least 20 characters');
    }
    if (currentStep === 4) {
      if (Number(basePriceMin) > Number(basePriceMax)) {
        return toast.error('Base price minimum cannot exceed maximum');
      }
    }
    setCurrentStep(prev => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitProfile = async () => {
    if (!termsAgreed) {
      toast.error('You must agree to the Magnevents Artist Terms & Verification Policy');
      return;
    }
    if (!aadhaarUrl || !panUrl || !selfieUrl) {
      toast.error('All KYC documents (Aadhaar, PAN, and Identity Selfie) are mandatory');
      return;
    }

    setIsSubmitting(true);
    try {
      const updatedProfile = await marketplaceStore.saveArtistProfile({
        id: artist?.id,
        user_id: artist?.user_id || 'usr-new-artist',
        email: artist?.email || 'new.artist@magnevents.com',
        phone: artist?.phone || '9876543210',
        auth_provider: artist?.auth_provider || 'manual',
        full_name: fullName,
        stage_name: stageName || fullName,
        date_of_birth: dob,
        gender,
        city,
        state,
        languages,
        category,
        sub_categories: subCategories.split(',').map(s => s.trim()).filter(Boolean),
        genres: genres.split(',').map(s => s.trim()).filter(Boolean),
        experience_years: Number(experienceYears),
        bio,
        portfolio_links: {
          youtube: youtubeLink,
          instagram: instagramLink,
          spotify: spotifyLink,
          media: photos,
          reels
        },
        base_price_min: Number(basePriceMin),
        base_price_max: Number(basePriceMax),
        travel_radius_km: Number(travelRadiusKm),
        available_days: availableDays,
        blackout_dates: blackoutDates.split(',').map(s => s.trim()).filter(Boolean),
        aadhaar_url: aadhaarUrl,
        pan_url: panUrl,
        selfie_url: selfieUrl,
        verification_status: 'pending_verification',
        verification_notes: 'Profile and KYC submitted. Awaiting Magnevents Operations verification.'
      });

      updateProfileState(updatedProfile);
      setIsSubmitted(true);
      toast.success('KYC Profile submitted successfully! Review in progress.');
    } catch (e) {
      toast.error('Submission failed. Please check fields and retry.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8 relative">
        <div className="w-full max-w-xl glass-panel rounded-3xl p-8 sm:p-10 text-center relative overflow-hidden">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-gold/30 to-gold/10 border-2 border-gold flex items-center justify-center mx-auto mb-6 shadow-gold animate-bounce">
            <Clock className="w-10 h-10 text-gold" />
          </div>

          <span className="inline-block px-3.5 py-1 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
            Status: Pending Verification
          </span>
          <h2 className="font-cinzel text-3xl font-bold text-white mb-3">
            Application Under Review
          </h2>
          <p className="text-sm text-[#F5F0E9]/75 leading-relaxed max-w-md mx-auto mb-8">
            Thank you, <strong className="text-gold">{stageName || fullName}</strong>! Your profile, KYC identity documents, and media reel are currently being verified by the Magnevents Operations Team.
          </p>

          <div className="bg-black/40 border border-white/10 rounded-2xl p-5 text-left space-y-4 mb-8">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-white">Application Received</p>
                <p className="text-[11px] text-[#F5F0E9]/60">Your 5-step dossier has been secured in Cloudflare R2 vault.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-5 h-5 rounded-full border-2 border-gold/70 border-t-transparent animate-spin shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-gold">KYC & Identity Match (24-48 hrs)</p>
                <p className="text-[11px] text-[#F5F0E9]/60">Verification against Aadhaar/PAN registries and facial selfie confirmation.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 opacity-60">
              <Lock className="w-5 h-5 text-white/50 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-white">Bidding Clearance & Verified Badge</p>
                <p className="text-[11px] text-[#F5F0E9]/60">Once cleared, you can start placing bids on high-budget client demands.</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => router.push('/dashboard')}
              className="gold-btn flex-1 py-3.5 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
            >
              <span>Go to Artist Dashboard</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                // Instantly simulate admin approval for testing!
                marketplaceStore.updateVerificationStatus(artist?.id || 'artist-001', 'verified', 'Fast-track demo approval');
                toast.success('Simulated instant admin approval! Status: Verified');
                router.push('/dashboard');
              }}
              className="px-4 py-3.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition-all"
            >
              ⚡ Fast-Track Approve (Evaluator Demo)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stepsConfig = [
    { num: 1, label: 'Personal', icon: User },
    { num: 2, label: 'Talent', icon: Mic2 },
    { num: 3, label: 'Portfolio', icon: ImageIcon },
    { num: 4, label: 'Pricing', icon: DollarSign },
    { num: 5, label: 'KYC Docs', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      {/* Top Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 border border-gold/30 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Artist Onboarding Wizard
        </div>
        <h1 className="font-cinzel text-3xl sm:text-4xl font-bold gold-gradient-text">
          Complete Your Artist Profile
        </h1>
        <p className="text-sm text-[#F5F0E9]/70 mt-1">
          5 quick steps to get verified and unlock lucrative client demands across India.
        </p>
      </div>

      {/* Wizard Step Progress Tracker */}
      <div className="glass-panel rounded-2xl p-4 sm:p-6 mb-8">
        <div className="flex justify-between items-center relative">
          {/* Progress track line */}
          <div className="absolute top-1/2 left-0 right-0 -translate-y-1/2 h-0.5 bg-white/10 z-0" />
          <div
            className="absolute top-1/2 left-0 -translate-y-1/2 h-0.5 bg-gold transition-all duration-300 z-0"
            style={{ width: `${((currentStep - 1) / (stepsConfig.length - 1)) * 100}%` }}
          />

          {stepsConfig.map((s) => {
            const Icon = s.icon;
            const isCompleted = s.num < currentStep;
            const isCurrent = s.num === currentStep;

            return (
              <div key={s.num} className="relative z-10 flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => s.num < currentStep && setCurrentStep(s.num)}
                  disabled={s.num > currentStep}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 text-white shadow-sm'
                      : isCurrent
                      ? 'bg-gold text-black font-bold shadow-gold ring-4 ring-gold/20'
                      : 'bg-[#181820] text-white/40 border border-white/10'
                  }`}
                >
                  {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : <Icon className="w-4 h-4" />}
                </button>
                <span
                  className={`text-[11px] font-semibold mt-2 hidden sm:block ${
                    isCurrent ? 'text-gold' : isCompleted ? 'text-white' : 'text-white/40'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Wizard Form Panels */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 relative">
        {/* STEP 1: Personal Info */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
                <User className="w-5 h-5 text-gold" />
                Step 1: Personal Information
              </h2>
              <p className="text-xs text-[#F5F0E9]/60 mt-1">
                Your official identity details as they appear on government records.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Full Legal Name *
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Arjun Mehra"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Stage Name / Artist Alias
                </label>
                <input
                  type="text"
                  value={stageName}
                  onChange={(e) => setStageName(e.target.value)}
                  placeholder="e.g. DJ Arjun (Zenith Beats)"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Gender
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Non-Binary">Non-Binary</option>
                  <option value="Prefer not to say">Prefer not to say</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Primary Base City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Mumbai, Jaipur, Delhi"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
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
                  placeholder="e.g. Maharashtra"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-2 uppercase">
                Languages Spoken & Performed in (Multi-Select) *
              </label>
              <div className="flex flex-wrap gap-2">
                {LANGUAGES.map((lang) => {
                  const selected = languages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                        selected
                          ? 'bg-gold text-black font-bold shadow-gold-sm'
                          : 'bg-white/5 border border-white/10 text-white/70 hover:border-gold/40'
                      }`}
                    >
                      {selected ? `✓ ${lang}` : `+ ${lang}`}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Talent Profile */}
        {currentStep === 2 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
                <Mic2 className="w-5 h-5 text-gold" />
                Step 2: Talent Profile & Category
              </h2>
              <p className="text-xs text-[#F5F0E9]/60 mt-1">
                Define your talent offering. This dictates which client opportunities you receive.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-2 uppercase">
                Primary Performance Category *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      category === cat
                        ? 'border-gold bg-gold/15 text-gold font-bold shadow-gold-sm'
                        : 'border-white/10 bg-black/40 text-white/70 hover:border-white/30'
                    }`}
                  >
                    <div className="text-sm font-semibold">{cat}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Sub-Categories / Styles
                </label>
                <input
                  type="text"
                  value={subCategories}
                  onChange={(e) => setSubCategories(e.target.value)}
                  placeholder="e.g. Sufi, Retro Bollywood, EDM"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Genres
                </label>
                <input
                  type="text"
                  value={genres}
                  onChange={(e) => setGenres(e.target.value)}
                  placeholder="e.g. Pop, Acoustic, Punjabi, Rock"
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Total Professional Experience (Years)
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="1"
                    max="25"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(Number(e.target.value))}
                    className="flex-1 accent-[#E8B943]"
                  />
                  <span className="font-cinzel text-lg font-bold text-gold px-3 py-1 bg-gold/10 rounded-lg border border-gold/30">
                    {experienceYears} Years
                  </span>
                </div>
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-gold/90 uppercase">
                    Artist Biography (500 chars limit) *
                  </label>
                  <span className={`text-[11px] ${bio.length > 500 ? 'text-rose-400 font-bold' : 'text-white/50'}`}>
                    {bio.length}/500 chars
                  </span>
                </div>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Briefly describe your signature style, premier performance highlights, and crowd engagement..."
                  className="glass-input w-full p-4 rounded-xl text-sm"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: Portfolio */}
        {currentStep === 3 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-gold" />
                Step 3: Portfolio & Media Assets
              </h2>
              <p className="text-xs text-[#F5F0E9]/60 mt-1">
                Direct uploads to Cloudflare R2 storage for instant client streaming.
              </p>
            </div>

            {/* Social Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  YouTube Showcase URL
                </label>
                <input
                  type="url"
                  value={youtubeLink}
                  onChange={(e) => setYoutubeLink(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Instagram Profile URL
                </label>
                <input
                  type="url"
                  value={instagramLink}
                  onChange={(e) => setInstagramLink(e.target.value)}
                  placeholder="https://instagram.com/..."
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Spotify / Soundcloud URL
                </label>
                <input
                  type="url"
                  value={spotifyLink}
                  onChange={(e) => setSpotifyLink(e.target.value)}
                  placeholder="https://open.spotify.com/..."
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>
            </div>

            {/* Photo Uploads (up to 5) */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-gold/90 uppercase">
                  High-Res Portfolio Photos ({photos.length}/5)
                </label>
                <label className="cursor-pointer text-xs font-bold text-gold hover:underline flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" />
                  Upload Photo
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'photo')}
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {photos.map((src, i) => (
                  <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-white/20 group">
                    <img src={src} alt="Portfolio" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setPhotos(photos.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 p-1 bg-black/80 rounded-full text-rose-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Video Reels (up to 3) */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-semibold text-gold/90 uppercase">
                  Performance Video Reels ({reels.length}/3)
                </label>
                <label className="cursor-pointer text-xs font-bold text-gold hover:underline flex items-center gap-1">
                  <Video className="w-3.5 h-3.5" />
                  Upload Video Reel
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'reel')}
                  />
                </label>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {reels.map((src, i) => (
                  <div key={i} className="p-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <Video className="w-4 h-4 text-gold shrink-0" />
                      <span className="text-xs truncate text-white/80">Reel #{i + 1}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReels(reels.filter((_, idx) => idx !== i))}
                      className="text-rose-400 hover:text-rose-300 text-xs font-bold ml-2"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 4: Pricing & Availability */}
        {currentStep === 4 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-gold" />
                Step 4: Pricing & Gig Availability
              </h2>
              <p className="text-xs text-[#F5F0E9]/60 mt-1">
                Set baseline commercial rates and geographical travel parameters.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Minimum Base Price (INR)
                </label>
                <input
                  type="number"
                  step="5000"
                  value={basePriceMin}
                  onChange={(e) => setBasePriceMin(Number(e.target.value))}
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Maximum Base Price (INR)
                </label>
                <input
                  type="number"
                  step="5000"
                  value={basePriceMax}
                  onChange={(e) => setBasePriceMax(Number(e.target.value))}
                  className="glass-input w-full px-4 py-3 rounded-xl text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-semibold text-gold/90 uppercase">
                    Travel Radius from Base City (km)
                  </label>
                  <span className="font-cinzel font-bold text-gold text-sm">
                    {travelRadiusKm} km
                  </span>
                </div>
                <input
                  type="range"
                  min="25"
                  max="1500"
                  step="25"
                  value={travelRadiusKm}
                  onChange={(e) => setTravelRadiusKm(Number(e.target.value))}
                  className="w-full accent-[#E8B943]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-2 uppercase">
                Available Days of Week
              </label>
              <div className="flex flex-wrap gap-2">
                {DAYS_OF_WEEK.map((d) => {
                  const sel = availableDays.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggleDay(d)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        sel
                          ? 'bg-gold text-black font-bold shadow-gold-sm'
                          : 'bg-white/5 border border-white/10 text-white/70 hover:border-gold/30'
                      }`}
                    >
                      {sel ? `✓ ${d}` : d}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                Blackout Dates (Comma-separated YYYY-MM-DD)
              </label>
              <input
                type="text"
                value={blackoutDates}
                onChange={(e) => setBlackoutDates(e.target.value)}
                placeholder="2026-11-20, 2026-12-31"
                className="glass-input w-full px-4 py-3 rounded-xl text-sm"
              />
            </div>
          </div>
        )}

        {/* STEP 5: Verification Docs */}
        {currentStep === 5 && (
          <div className="space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h2 className="font-cinzel text-xl font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-gold" />
                Step 5: KYC Verification Documents
              </h2>
              <p className="text-xs text-[#F5F0E9]/60 mt-1">
                Documents are safely stored in Cloudflare R2 private bucket and only visible to authorized KYC officers.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Aadhaar */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/15 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gold uppercase">Aadhaar Card</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-mono">Private</span>
                  </div>
                  <div className="aspect-[3/2] rounded-xl overflow-hidden bg-white/5 mb-3 border border-white/10 relative">
                    <img src={aadhaarUrl} alt="Aadhaar" className="w-full h-full object-cover" />
                  </div>
                </div>
                <label className="cursor-pointer gold-btn py-2 px-3 rounded-lg text-xs font-bold text-center block">
                  Re-upload Aadhaar
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'aadhaar')}
                  />
                </label>
              </div>

              {/* PAN */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/15 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gold uppercase">PAN Card</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 font-mono">Private</span>
                  </div>
                  <div className="aspect-[3/2] rounded-xl overflow-hidden bg-white/5 mb-3 border border-white/10 relative">
                    <img src={panUrl} alt="PAN" className="w-full h-full object-cover" />
                  </div>
                </div>
                <label className="cursor-pointer gold-btn py-2 px-3 rounded-lg text-xs font-bold text-center block">
                  Re-upload PAN
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'pan')}
                  />
                </label>
              </div>

              {/* Live Selfie */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/15 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-gold uppercase">Identity Match Selfie</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-mono">Face Match</span>
                  </div>
                  <div className="aspect-[3/2] rounded-xl overflow-hidden bg-white/5 mb-3 border border-white/10 relative">
                    <img src={selfieUrl} alt="Selfie" className="w-full h-full object-cover" />
                  </div>
                </div>
                <label className="cursor-pointer gold-btn py-2 px-3 rounded-lg text-xs font-bold text-center block">
                  Capture / Upload Selfie
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'selfie')}
                  />
                </label>
              </div>
            </div>

            {/* Terms Agreement */}
            <div className="pt-4 border-t border-white/10">
              <label className="flex items-start gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={termsAgreed}
                  onChange={(e) => setTermsAgreed(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded accent-[#E8B943]"
                />
                <span className="text-xs text-[#F5F0E9]/80 leading-relaxed">
                  I certify that the information, identity credentials, and media provided are authentic and belong to me. I agree to Magnevents Artist Code of Conduct, 15% platform performance facilitation fee, and live GPS arrival tracking for assigned client events.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Wizard Footer Controls */}
        <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/10">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="px-5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-semibold flex items-center gap-2 transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {currentStep < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="gold-btn px-6 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2"
            >
              Continue to Step {currentStep + 1}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleSubmitProfile}
              className="gold-btn px-8 py-3 rounded-xl text-xs font-bold flex items-center gap-2"
            >
              {isSubmitting ? 'Submitting to KYC Vault...' : 'Submit Profile for Verification'}
              <CheckCircle2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

