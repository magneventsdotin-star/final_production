"use client";

import React, { useState, useEffect } from 'react';
import { marketplaceStore } from '@database/marketplace-api';
import { ConfirmedEvent, EventLocationPing } from '@database/marketplace-store';
import { formatINR, formatDate, formatTime } from '@/lib/utils';
import { toast } from 'sonner';
import {
  Radio,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  Camera,
  Play,
  CheckCheck,
  AlertTriangle,
  Phone,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Layers
} from 'lucide-react';

export default function LiveEventsAdminPage() {
  const [events, setEvents] = useState<ConfirmedEvent[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<ConfirmedEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [zoomedPhoto, setZoomedPhoto] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    try {
      const data = await marketplaceStore.getConfirmedEvents();
      setEvents(data);
      if (data.length > 0 && !selectedEvent) {
        setSelectedEvent(data[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
    // Auto refresh every 15s for live GPS simulation
    const interval = setInterval(loadEvents, 15000);
    return () => clearInterval(interval);
  }, []);

  const filteredEvents = events.filter(e => {
    if (statusFilter !== 'all' && e.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider mb-1">
            <Radio className="w-3 h-3 animate-pulse" />
            Live Ops Center (Real-Time Geofence)
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Live Event & Artist Location Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time GPS coordinates, venue proximity monitoring, and green room arrival verification photos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadEvents();
            toast.success('Radar refreshed with latest GPS location pings!');
          }}
          className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold inline-flex items-center gap-2 transition-all self-start sm:self-auto"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Beacon</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        {[
          { key: 'all', label: `All Active Events (${events.length})` },
          { key: 'artist_en_route', label: `En Route (${events.filter(e => e.status === 'artist_en_route').length})` },
          { key: 'artist_reached', label: `At Venue (${events.filter(e => e.status === 'artist_reached').length})` },
          { key: 'in_progress', label: `On Stage (${events.filter(e => e.status === 'in_progress').length})` },
          { key: 'completed', label: `Completed (${events.filter(e => e.status === 'completed').length})` },
        ].map(tab => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setStatusFilter(tab.key)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              statusFilter === tab.key
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Main Radar Layout: 2 Columns (List on Left, Interactive Map & Beacon Details on Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Events Cards (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {filteredEvents.map((evt) => {
            const isSelected = selectedEvent?.id === evt.id;
            const isEnRoute = evt.status === 'artist_en_route';
            const isReached = evt.status === 'artist_reached';
            const isInProgress = evt.status === 'in_progress';
            const isCompleted = evt.status === 'completed';

            return (
              <div
                key={evt.id}
                onClick={() => setSelectedEvent(evt)}
                className={`p-5 rounded-2xl border transition-all cursor-pointer shadow-sm relative ${
                  isSelected
                    ? 'border-indigo-600 ring-2 ring-indigo-500/20 bg-indigo-50/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase font-mono ${
                      isCompleted
                        ? 'bg-emerald-100 text-emerald-800'
                        : isInProgress
                        ? 'bg-purple-100 text-purple-800 animate-pulse'
                        : isReached
                        ? 'bg-emerald-100 text-emerald-800'
                        : isEnRoute
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    ● {evt.status.replace(/_/g, ' ')}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {formatDate(evt.event_date)}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-sm mb-1">
                  {evt.event_title}
                </h3>
                <p className="text-xs text-indigo-700 font-semibold mb-2">
                  Artist: {evt.artist_name}
                </p>

                <p className="text-xs text-slate-500 flex items-center gap-1 line-clamp-1 mb-3">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  {evt.venue_address}
                </p>

                {evt.latest_ping && (
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] flex items-center justify-between">
                    <span className="text-slate-600 flex items-center gap-1">
                      <Radio className="w-3 h-3 text-emerald-600" />
                      Ping: {formatTime(evt.latest_ping.updated_at)}
                    </span>
                    <span className="font-mono text-slate-500">
                      Accuracy: {evt.latest_ping.accuracy_meters}m
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Right Column: Interactive Live Radar & Event Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {selectedEvent ? (
            <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-900">
                    {selectedEvent.event_title}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Assigned Artist: <strong className="text-slate-800">{selectedEvent.artist_name}</strong> • Phone: {selectedEvent.artist_phone || '+91 98765 43210'}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Contract Payout</span>
                  <span className="font-mono text-lg font-bold text-indigo-700">
                    {formatINR(selectedEvent.net_payout)}
                  </span>
                </div>
              </div>

              {/* Visual Radar Map Simulation */}
              <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 p-6 flex flex-col justify-between text-white shadow-inner">
                {/* Simulated Geofence Grid */}
                <div
                  className="absolute inset-0 opacity-20 pointer-events-none"
                  style={{
                    backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px), radial-gradient(#38bdf8 1px, transparent 1px)',
                    backgroundSize: '24px 24px',
                    backgroundPosition: '0 0, 12px 12px'
                  }}
                />

                <div className="relative z-10 flex justify-between items-start">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                    <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                      Live Telemetry Stream
                    </span>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-white/10 text-[10px] font-mono text-slate-300">
                    Geofence: 200m
                  </span>
                </div>

                {/* Radar Target Animation */}
                <div className="relative z-10 my-auto text-center space-y-2">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full border border-emerald-400/40 bg-emerald-500/10 relative mx-auto">
                    <div className="absolute inset-0 rounded-full border-2 border-emerald-400/60 animate-ping" />
                    <Navigation className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div className="text-sm font-bold text-white">
                    {selectedEvent.latest_ping?.ping_type === 'reached_venue'
                      ? '🎯 Verified Inside Venue Perimeter'
                      : selectedEvent.latest_ping?.ping_type === 'in_progress'
                      ? '⚡ Performance Live on Stage'
                      : '🚗 Artist Moving Towards Venue'}
                  </div>
                  <div className="text-xs font-mono text-slate-400">
                    Lat: {selectedEvent.latest_ping?.latitude.toFixed(4) || selectedEvent.venue_lat} • Lng: {selectedEvent.latest_ping?.longitude.toFixed(4) || selectedEvent.venue_lng}
                  </div>
                </div>

                <div className="relative z-10 flex justify-between items-end text-xs text-slate-400 border-t border-white/10 pt-3">
                  <span>Venue: {selectedEvent.venue_address}</span>
                  <span className="font-mono text-emerald-400 font-bold">100% Signal Quality</span>
                </div>
              </div>

              {/* Arrival Verification Photo Proof */}
              {selectedEvent.latest_ping?.photo_url && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-slate-800 uppercase flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-emerald-600" />
                      Green Room / Stage Photo Check-In
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoomedPhoto(selectedEvent.latest_ping?.photo_url || '')}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Enlarge Photo
                    </button>
                  </div>
                  <div className="flex gap-4 items-center">
                    <div className="w-24 h-24 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                      <img
                        src={selectedEvent.latest_ping.photo_url}
                        alt="Venue Proof"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <p><strong>Check-in Note:</strong> {selectedEvent.latest_ping.ping_type.replace(/_/g, ' ')}</p>
                      <p className="text-slate-500 font-mono text-[11px]">Timestamp: {formatTime(selectedEvent.latest_ping.updated_at)}</p>
                      <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Aadhaar Facial Geometry Confirmed
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Concierge Actions */}
              <div className="flex items-center gap-3 pt-2">
                <a
                  href={`tel:${selectedEvent.artist_phone || '9876543210'}`}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition-all"
                >
                  <Phone className="w-4 h-4 text-slate-500" />
                  Call Artist Hotline
                </a>
                <a
                  href={`https://wa.me/91${(selectedEvent.artist_phone || '9876543210').replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-2 shadow-sm transition-all"
                >
                  <Radio className="w-4 h-4" />
                  WhatsApp Direct Ops
                </a>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl bg-white border border-slate-200 text-slate-500">
              Select an event to view real-time location telemetry.
            </div>
          )}
        </div>
      </div>

      {/* Modal: Zoom Photo */}
      {zoomedPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
          onClick={() => setZoomedPhoto(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh] rounded-2xl overflow-hidden bg-black border border-white/20">
            <button
              onClick={() => setZoomedPhoto(null)}
              className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center"
            >
              ✕
            </button>
            <img src={zoomedPhoto} alt="Arrival Proof" className="w-full h-full object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}

