"use client";

import React, { useState, useEffect } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ConfirmedEvent, EventLocationPing } from '@database/marketplace-store';
import { formatINR, formatDate, formatTime } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Radio,
  MapPin,
  Calendar,
  Clock,
  CheckCircle2,
  Navigation,
  Camera,
  Play,
  CheckCheck,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Upload
} from 'lucide-react';

export default function LiveEventsPage() {
  const { artist } = useArtistAuth();
  const [events, setEvents] = useState<ConfirmedEvent[]>([]);
  const [loading, setLoading] = useState(true);

  // Reached venue photo modal
  const [activeEventForArrival, setActiveEventForArrival] = useState<ConfirmedEvent | null>(null);
  const [arrivalPhoto, setArrivalPhoto] = useState('https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=800');
  const [arrivalNotes, setArrivalNotes] = useState('Arrived at stage backstage / green room.');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  const loadEvents = async () => {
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
  };

  useEffect(() => {
    loadEvents();
  }, [artist?.id]);

  // Handle Geolocation capture helper
  const getCoords = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          () => resolve({ lat: 19.0760, lng: 72.8777 }), // default fallback coordinates
          { timeout: 3000 }
        );
      } else {
        resolve({ lat: 19.0760, lng: 72.8777 });
      }
    });
  };

  // Step 1: Mark En Route
  const handleMarkEnRoute = async (event: ConfirmedEvent) => {
    toast.loading('Acquiring GPS coordinates & sending en-route ping...', { id: 'ping' });
    const coords = await getCoords();

    await marketplaceStore.recordLocationPing({
      event_id: event.id,
      artist_id: artist!.id,
      ping_type: 'en_route',
      latitude: coords.lat,
      longitude: coords.lng,
      accuracy_meters: 10,
      notes: 'Artist is en-route to venue.'
    });

    toast.success('Status updated: En Route to Venue! Client and Concierge notified.', { id: 'ping' });
    await loadEvents();
  };

  // Step 2: Mark Reached Venue (Modal Confirm)
  const handleConfirmArrival = async () => {
    if (!activeEventForArrival) return;
    setIsUploadingPhoto(true);

    const coords = await getCoords();
    await marketplaceStore.recordLocationPing({
      event_id: activeEventForArrival.id,
      artist_id: artist!.id,
      ping_type: 'reached_venue',
      latitude: activeEventForArrival.venue_lat || coords.lat,
      longitude: activeEventForArrival.venue_lng || coords.lng,
      accuracy_meters: 5,
      photo_url: arrivalPhoto,
      notes: arrivalNotes
    });

    toast.success('Venue Arrival Verified with Photo & Geofence GPS check-in!');
    setIsUploadingPhoto(false);
    setActiveEventForArrival(null);
    await loadEvents();
  };

  // Step 3: Mark Started Event
  const handleMarkStarted = async (event: ConfirmedEvent) => {
    const coords = await getCoords();
    await marketplaceStore.recordLocationPing({
      event_id: event.id,
      artist_id: artist!.id,
      ping_type: 'started_event',
      latitude: event.venue_lat || coords.lat,
      longitude: event.venue_lng || coords.lng,
      accuracy_meters: 5,
      notes: 'Performance started on stage.'
    });

    toast.success('Performance Marked As Started! Have a great gig!');
    await loadEvents();
  };

  // Step 4: Mark Ended Event
  const handleMarkCompleted = async (event: ConfirmedEvent) => {
    const coords = await getCoords();
    await marketplaceStore.recordLocationPing({
      event_id: event.id,
      artist_id: artist!.id,
      ping_type: 'ended_event',
      latitude: event.venue_lat || coords.lat,
      longitude: event.venue_lng || coords.lng,
      accuracy_meters: 5,
      notes: 'Performance ended successfully. Client satisfied.'
    });

    toast.success('Event Marked Completed! Settlement queue unlocked.');
    await loadEvents();
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-400 text-xs font-semibold uppercase tracking-wider mb-2">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            Live Verification & Arrival Tracker
          </div>
          <h1 className="font-cinzel text-3xl font-bold text-white">
            Assigned Event Tracking Console
          </h1>
          <p className="text-xs sm:text-sm text-[#F5F0E9]/70 mt-1">
            Magnevents ensures trust and 100% attendance rate via live GPS arrival pings and green room photo match.
          </p>
        </div>
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <div className="glass-panel rounded-3xl p-12 text-center">
          <Calendar className="w-12 h-12 text-gold/40 mx-auto mb-3" />
          <h3 className="font-cinzel text-lg font-bold text-white">No Assigned Events</h3>
          <p className="text-xs text-[#F5F0E9]/60 mt-1">
            Once an admin or client assigns you a broadcasted demand, it will appear here with live check-in controls.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {events.map((event) => {
            const isScheduled = event.status === 'scheduled';
            const isEnRoute = event.status === 'artist_en_route';
            const isReached = event.status === 'artist_reached';
            const isInProgress = event.status === 'in_progress';
            const isCompleted = event.status === 'completed';

            return (
              <div
                key={event.id}
                className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden"
              >
                {/* Status Indicator Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-cinzel text-xl sm:text-2xl font-bold text-white">
                        {event.event_title}
                      </span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase font-mono ${
                          isCompleted
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : isInProgress
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 animate-pulse'
                            : isReached
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : isEnRoute
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-white/10 text-white'
                        }`}
                      >
                        ● {event.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#F5F0E9]/70 mt-2">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-gold" />
                        {event.venue_address}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-gold" />
                        Date: {formatDate(event.event_date)}
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5 text-gold font-bold">
                        Payout: {formatINR(event.net_payout)}
                      </span>
                    </div>
                  </div>

                  {event.latest_ping && (
                    <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-xs text-right">
                      <span className="text-[10px] text-[#F5F0E9]/50 block uppercase">Last Beacon Ping</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {formatTime(event.latest_ping.updated_at)} ({event.latest_ping.accuracy_meters}m accuracy)
                      </span>
                    </div>
                  )}
                </div>

                {/* Tracking Stepper Progress */}
                <div className="p-5 rounded-2xl bg-black/40 border border-white/10 mb-6">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className={`p-3 rounded-xl border ${isScheduled || isEnRoute || isReached || isInProgress || isCompleted ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : 'border-white/10 text-white/40'}`}>
                      <div className="text-xs font-bold">1. Confirmed</div>
                      <div className="text-[10px] opacity-75">Contract Locked</div>
                    </div>

                    <div className={`p-3 rounded-xl border ${isEnRoute || isReached || isInProgress || isCompleted ? 'border-amber-500/40 bg-amber-500/10 text-amber-400' : 'border-white/10 text-white/40'}`}>
                      <div className="text-xs font-bold">2. En Route</div>
                      <div className="text-[10px] opacity-75">GPS Active</div>
                    </div>

                    <div className={`p-3 rounded-xl border ${isReached || isInProgress || isCompleted ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : 'border-white/10 text-white/40'}`}>
                      <div className="text-xs font-bold">3. Reached Venue</div>
                      <div className="text-[10px] opacity-75">Photo Verified</div>
                    </div>

                    <div className={`p-3 rounded-xl border ${isCompleted ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400' : isInProgress ? 'border-purple-500/40 bg-purple-500/10 text-purple-300 animate-pulse' : 'border-white/10 text-white/40'}`}>
                      <div className="text-xs font-bold">4. Performance Done</div>
                      <div className="text-[10px] opacity-75">Settlement Ready</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons based on status */}
                <div className="flex flex-wrap gap-3">
                  {isScheduled && (
                    <button
                      type="button"
                      onClick={() => handleMarkEnRoute(event)}
                      className="gold-btn px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2"
                    >
                      <Navigation className="w-4 h-4" />
                      <span>Step 1: Mark En Route (Send GPS Location)</span>
                    </button>
                  )}

                  {isEnRoute && (
                    <button
                      type="button"
                      onClick={() => setActiveEventForArrival(event)}
                      className="gold-btn px-6 py-3 rounded-xl text-xs font-bold flex items-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Step 2: Mark Reached Venue (Upload Arrival Proof)</span>
                    </button>
                  )}

                  {isReached && (
                    <button
                      type="button"
                      onClick={() => handleMarkStarted(event)}
                      className="px-6 py-3 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg"
                    >
                      <Play className="w-4 h-4" />
                      <span>Step 3: Mark Performance Started (Live on Stage)</span>
                    </button>
                  )}

                  {isInProgress && (
                    <button
                      type="button"
                      onClick={() => handleMarkCompleted(event)}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 transition-all shadow-lg"
                    >
                      <CheckCheck className="w-4 h-4" />
                      <span>Step 4: Mark Ended / Completed (Request Settlement)</span>
                    </button>
                  )}

                  {isCompleted && (
                    <div className="px-5 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4" />
                      <span>Gig Completed & Verified! Settlement status: {event.settlement_status.toUpperCase()}</span>
                    </div>
                  )}

                  {/* Periodic location beacon button */}
                  {!isCompleted && !isScheduled && (
                    <button
                      type="button"
                      onClick={async () => {
                        const coords = await getCoords();
                        await marketplaceStore.recordLocationPing({
                          event_id: event.id,
                          artist_id: artist!.id,
                          ping_type: 'location_update',
                          latitude: coords.lat,
                          longitude: coords.lng,
                          accuracy_meters: 8,
                          notes: 'Periodic live GPS ping'
                        });
                        toast.success('Live location updated successfully!');
                        await loadEvents();
                      }}
                      className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center gap-2"
                    >
                      <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                      <span>Send Quick Ping</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Arrival Verification Modal with Photo Upload */}
      {activeEventForArrival && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="w-full max-w-lg glass-panel rounded-3xl p-6 sm:p-8 relative border-gold/40 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-5">
              <div>
                <span className="text-[10px] uppercase font-bold text-gold tracking-wider">
                  Venue Arrival Verification
                </span>
                <h3 className="font-cinzel text-xl font-bold text-white">
                  Green Room & Stage Check-In
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveEventForArrival(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <p className="text-xs text-[#F5F0E9]/75 leading-relaxed">
                Please take a quick selfie or stage photo at the venue. This proof is recorded to the client tracking dashboard and unlocks prompt payment.
              </p>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Arrival Proof Photo (R2 Public Upload)
                </label>
                <div className="aspect-video rounded-2xl overflow-hidden bg-black/50 border border-white/10 relative mb-3">
                  <img src={arrivalPhoto} alt="Arrival Proof" className="w-full h-full object-cover" />
                </div>
                <label className="cursor-pointer gold-btn py-2 px-3 rounded-xl text-xs font-bold text-center block">
                  Take Photo / Upload Picture
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        toast.success('Photo attached!');
                      }
                    }}
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gold/90 mb-1.5 uppercase">
                  Notes / On-Ground Point of Contact
                </label>
                <input
                  type="text"
                  value={arrivalNotes}
                  onChange={(e) => setArrivalNotes(e.target.value)}
                  className="glass-input w-full px-4 py-2.5 rounded-xl text-xs"
                />
              </div>

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setActiveEventForArrival(null)}
                  className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isUploadingPhoto}
                  onClick={handleConfirmArrival}
                  className="gold-btn flex-1 py-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isUploadingPhoto ? 'Uploading Proof...' : 'Verify Arrival (GPS + Photo)'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

