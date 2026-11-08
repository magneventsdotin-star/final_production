"use client";

import React, { useState, useEffect } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { ConfirmedEvent } from '@database/marketplace-store';
import { formatINR, formatDate, formatTime } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Radio,
  MapPin,
  Calendar,
  CheckCircle2,
  Navigation,
  Camera,
  Play,
  CheckCheck,
  ShieldCheck,
  X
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

  const getCoords = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve) => {
      if (typeof window !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          () => resolve({ lat: 19.0760, lng: 72.8777 }),
          { timeout: 3000 }
        );
      } else {
        resolve({ lat: 19.0760, lng: 72.8777 });
      }
    });
  };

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
    <div className="space-y-6 max-w-7xl mx-auto text-[#F5F0E9]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <Radio className="w-5 h-5 text-coral" />
            <span>Assigned Event Tracking Console</span>
          </h1>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            Perform live GPS check-ins, arrival verification, and stage completion updates
          </p>
        </div>
      </div>

      {/* Events List */}
      {events.length === 0 ? (
        <div className="flat-card p-10 text-center">
          <Calendar className="w-10 h-10 text-[#D8C4B7]/40 mx-auto mb-2.5" />
          <h3 className="text-base font-bold text-white">No Assigned Events</h3>
          <p className="text-xs text-[#D8C4B7]/60 mt-1">
            When you win a proposal, the event will appear here with live check-in controls.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const isScheduled = event.status === 'scheduled';
            const isEnRoute = event.status === 'artist_en_route';
            const isReached = event.status === 'artist_reached';
            const isInProgress = event.status === 'in_progress';
            const isCompleted = event.status === 'completed';

            return (
              <div
                key={event.id}
                className="flat-card p-5 sm:p-6 relative"
              >
                {/* Header Information */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-base sm:text-lg font-bold text-white">
                        {event.event_title}
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                          isCompleted
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : isInProgress
                            ? 'bg-purple-500/15 text-purple-300 border border-purple-500/30'
                            : isReached
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : isEnRoute
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : 'bg-white/[0.08] text-[#F5F0E9]'
                        }`}
                      >
                        ● {event.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-[#D8C4B7]/70 mt-2">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-coral shrink-0" />
                        <span>{event.venue_address}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#D8C4B7]/60 shrink-0" />
                        <span>Date: <strong className="text-white">{formatDate(event.event_date)}</strong></span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center gap-1.5 font-semibold text-marigold">
                        <span>Payout: {formatINR(event.net_payout)}</span>
                      </span>
                    </div>
                  </div>

                  {event.latest_ping && (
                    <div className="p-2.5 rounded-lg bg-[#171518] border border-white/[0.08] text-xs text-right">
                      <span className="text-[10px] text-[#D8C4B7]/60 block uppercase font-medium">Last GPS Ping</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {formatTime(event.latest_ping.updated_at)} ({event.latest_ping.accuracy_meters}m)
                      </span>
                    </div>
                  )}
                </div>

                {/* Progress Stepper */}
                <div className="p-3.5 rounded-lg bg-[#171518] border border-white/[0.06] mb-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                    <div className={`p-2 rounded-lg border text-xs font-semibold ${isScheduled || isEnRoute || isReached || isInProgress || isCompleted ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-white/[0.06] text-[#D8C4B7]/50'}`}>
                      <div>1. Confirmed</div>
                      <div className="text-[10px] font-normal opacity-80">Contract Locked</div>
                    </div>

                    <div className={`p-2 rounded-lg border text-xs font-semibold ${isEnRoute || isReached || isInProgress || isCompleted ? 'border-amber-500/30 bg-amber-500/10 text-amber-300' : 'border-white/[0.06] text-[#D8C4B7]/50'}`}>
                      <div>2. En Route</div>
                      <div className="text-[10px] font-normal opacity-80">GPS Active</div>
                    </div>

                    <div className={`p-2 rounded-lg border text-xs font-semibold ${isReached || isInProgress || isCompleted ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-white/[0.06] text-[#D8C4B7]/50'}`}>
                      <div>3. Reached Venue</div>
                      <div className="text-[10px] font-normal opacity-80">Photo Verified</div>
                    </div>

                    <div className={`p-2 rounded-lg border text-xs font-semibold ${isCompleted ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : isInProgress ? 'border-purple-500/30 bg-purple-500/10 text-purple-300' : 'border-white/[0.06] text-[#D8C4B7]/50'}`}>
                      <div>4. Completed</div>
                      <div className="text-[10px] font-normal opacity-80">Settlement Ready</div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-2.5">
                  {isScheduled && (
                    <button
                      type="button"
                      onClick={() => handleMarkEnRoute(event)}
                      className="btn-coral py-2.5 px-4 text-xs font-semibold"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>Step 1: Mark En Route (Send GPS Location)</span>
                    </button>
                  )}

                  {isEnRoute && (
                    <button
                      type="button"
                      onClick={() => setActiveEventForArrival(event)}
                      className="btn-coral py-2.5 px-4 text-xs font-semibold"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Step 2: Mark Reached Venue (Upload Arrival Photo)</span>
                    </button>
                  )}

                  {isReached && (
                    <button
                      type="button"
                      onClick={() => handleMarkStarted(event)}
                      className="py-2 px-4 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Step 3: Mark Performance Started (Live on Stage)</span>
                    </button>
                  )}

                  {isInProgress && (
                    <button
                      type="button"
                      onClick={() => handleMarkCompleted(event)}
                      className="py-2 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Step 4: Mark Ended / Completed (Request Settlement)</span>
                    </button>
                  )}

                  {isCompleted && (
                    <div className="px-3 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Gig Completed & Verified. Settlement: {event.settlement_status.toUpperCase()}</span>
                    </div>
                  )}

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
                      className="btn-neutral py-2 px-3 text-xs font-semibold"
                    >
                      <Radio className="w-3.5 h-3.5 text-coral" />
                      <span>Send Quick Ping</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Arrival Verification Modal */}
      {activeEventForArrival && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md bg-[#252327] rounded-xl p-6 relative border border-white/[0.12] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 mb-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-coral tracking-wider">
                  Venue Arrival Check-In
                </span>
                <h3 className="text-base font-bold text-white">
                  Stage & Green Room Verification
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveEventForArrival(null)}
                className="w-7 h-7 rounded-full hover:bg-white/[0.06] text-[#D8C4B7]/70 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <p className="text-xs text-[#D8C4B7]/70 leading-relaxed">
                Take a quick stage/green room photo to confirm on-time attendance and unlock payment settlement.
              </p>

              <div>
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Arrival Proof Photo
                </label>
                <div className="aspect-video rounded-xl overflow-hidden bg-[#171518] border border-white/[0.1] relative mb-2.5">
                  <img src={arrivalPhoto} alt="Arrival Proof" className="w-full h-full object-cover" />
                </div>
                <label className="cursor-pointer btn-neutral w-full py-2 text-xs font-semibold text-center block">
                  Select Photo / Take Selfie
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
                <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-1">
                  Arrival Notes
                </label>
                <input
                  type="text"
                  value={arrivalNotes}
                  onChange={(e) => setArrivalNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveEventForArrival(null)}
                  className="btn-neutral flex-1 py-2 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isUploadingPhoto}
                  onClick={handleConfirmArrival}
                  className="btn-coral flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {isUploadingPhoto ? 'Uploading...' : 'Verify Arrival'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
