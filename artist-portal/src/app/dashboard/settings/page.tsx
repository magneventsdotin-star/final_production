"use client";

import React, { useState } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { toast } from 'sonner';
import {
  Settings,
  Bell,
  Calendar,
  Building,
  Save,
  CheckCircle2,
  Plus,
  Trash2,
  Sparkles
} from 'lucide-react';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export default function SettingsPage() {
  const { artist, updateProfileState } = useArtistAuth();

  // Notification Preferences
  const [emailNotif, setEmailNotif] = useState(artist?.notification_preferences?.email ?? true);
  const [whatsappNotif, setWhatsappNotif] = useState(artist?.notification_preferences?.whatsapp ?? true);
  const [smsNotif, setSmsNotif] = useState(artist?.notification_preferences?.sms ?? true);
  const [pushNotif, setPushNotif] = useState(artist?.notification_preferences?.push ?? true);

  // Available days
  const [availableDays, setAvailableDays] = useState<string[]>(artist?.available_days || ['Friday', 'Saturday', 'Sunday']);

  // Blackout dates
  const [blackoutDates, setBlackoutDates] = useState<string[]>(artist?.blackout_dates || ['2026-11-20', '2026-12-31']);
  const [newDate, setNewDate] = useState('');

  const [isSaving, setIsSaving] = useState(false);

  const toggleDay = (day: string) => {
    if (availableDays.includes(day)) {
      setAvailableDays(availableDays.filter(d => d !== day));
    } else {
      setAvailableDays([...availableDays, day]);
    }
  };

  const addBlackoutDate = () => {
    if (!newDate) return;
    if (blackoutDates.includes(newDate)) {
      toast.error('Date already in blackout list');
      return;
    }
    setBlackoutDates([...blackoutDates, newDate]);
    setNewDate('');
  };

  const removeBlackoutDate = (d: string) => {
    setBlackoutDates(blackoutDates.filter(x => x !== d));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artist?.id) return;

    setIsSaving(true);
    try {
      const updated = await marketplaceStore.saveArtistProfile({
        id: artist.id,
        email: artist.email,
        notification_preferences: {
          email: emailNotif,
          whatsapp: whatsappNotif,
          sms: smsNotif,
          push: pushNotif
        },
        available_days: availableDays,
        blackout_dates: blackoutDates
      });

      updateProfileState(updated);
      toast.success('Settings and availability saved successfully!');
    } catch (e) {
      toast.error('Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="border-b border-white/10 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gold/15 text-gold text-xs font-semibold uppercase tracking-wider mb-2">
          <Settings className="w-3.5 h-3.5" />
          System Preferences
        </div>
        <h1 className="font-cinzel text-3xl font-bold text-white">
          Settings & Gig Availability Calendar
        </h1>
        <p className="text-xs sm:text-sm text-[#F5F0E9]/70 mt-1">
          Configure real-time demand alerts, WhatsApp push pings, and your weekly gig availability.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Notification Preferences */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4">
          <h2 className="font-cinzel text-lg font-bold text-white border-b border-white/10 pb-3 flex items-center gap-2">
            <Bell className="w-5 h-5 text-gold" />
            1. Real-Time Opportunity Alerts
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">WhatsApp Broadcast Alerts</div>
                <div className="text-[11px] text-[#F5F0E9]/50">Receive instant gig alerts matching your category within 50km</div>
              </div>
              <input
                type="checkbox"
                checked={whatsappNotif}
                onChange={(e) => setWhatsappNotif(e.target.checked)}
                className="w-5 h-5 accent-[#E8B943]"
              />
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">Email Digest & Awards</div>
                <div className="text-[11px] text-[#F5F0E9]/50">Winning bid confirmations and client contracts via official email</div>
              </div>
              <input
                type="checkbox"
                checked={emailNotif}
                onChange={(e) => setEmailNotif(e.target.checked)}
                className="w-5 h-5 accent-[#E8B943]"
              />
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">SMS Critical Notifications</div>
                <div className="text-[11px] text-[#F5F0E9]/50">Urgent schedule changes and settlement payout dispatches</div>
              </div>
              <input
                type="checkbox"
                checked={smsNotif}
                onChange={(e) => setSmsNotif(e.target.checked)}
                className="w-5 h-5 accent-[#E8B943]"
              />
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between">
              <div>
                <div className="text-xs font-bold text-white">Live Beacon Status Check</div>
                <div className="text-[11px] text-[#F5F0E9]/50">Geofence arrival verification reminders on event day</div>
              </div>
              <input
                type="checkbox"
                checked={pushNotif}
                onChange={(e) => setPushNotif(e.target.checked)}
                className="w-5 h-5 accent-[#E8B943]"
              />
            </div>
          </div>
        </div>

        {/* Availability Calendar */}
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6">
          <h2 className="font-cinzel text-lg font-bold text-white border-b border-white/10 pb-3 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-gold" />
            2. Availability Calendar & Blackout Dates
          </h2>

          <div>
            <label className="block text-xs font-semibold text-gold/90 mb-2 uppercase">
              Recurring Available Performance Days
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map(day => {
                const active = availableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                      active
                        ? 'bg-gold text-black font-bold shadow-gold-sm'
                        : 'bg-white/5 border border-white/10 text-white/60 hover:border-gold/30'
                    }`}
                  >
                    {active ? `✓ ${day}` : day}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gold/90 mb-2 uppercase">
              Blackout Dates (Unavailable For Bookings)
            </label>
            <div className="flex gap-2 max-w-md mb-3">
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="glass-input flex-1 px-3 py-2 rounded-xl text-xs"
              />
              <button
                type="button"
                onClick={addBlackoutDate}
                className="px-4 py-2 rounded-xl bg-gold/20 hover:bg-gold/30 border border-gold/40 text-gold text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Date
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {blackoutDates.map(date => (
                <span
                  key={date}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black/50 border border-white/15 text-xs font-mono text-rose-300"
                >
                  <span>{date}</span>
                  <button
                    type="button"
                    onClick={() => removeBlackoutDate(date)}
                    className="text-rose-400 hover:text-white"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={isSaving}
            className="gold-btn px-8 py-3 rounded-xl text-xs font-bold flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save All Preferences'}
          </button>
        </div>
      </form>
    </div>
  );
}

