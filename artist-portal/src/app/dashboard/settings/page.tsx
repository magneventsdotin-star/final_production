"use client";

import React, { useState } from 'react';
import { useArtistAuth } from '@/contexts/ArtistAuthContext';
import { marketplaceStore } from '@database/marketplace-api';
import { toast } from 'sonner';
import {
  Bell,
  Calendar,
  Save,
  Plus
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
    <div className="space-y-6 max-w-4xl mx-auto text-[#F5F0E9]">
      {/* Header */}
      <div className="border-b border-white/[0.08] pb-5">
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Settings & Availability
        </h1>
        <p className="text-xs text-[#D8C4B7]/60 mt-1">
          Configure notification dispatch channels and your weekly performance calendar
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Notification Preferences */}
        <div className="flat-card p-6 sm:p-7 space-y-4">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-white/[0.08] pb-2.5 flex items-center gap-2">
            <Bell className="w-4 h-4 text-coral" />
            <span>Opportunity & Notification Alerts</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="p-3.5 rounded-xl bg-[#171518] border border-white/[0.06] flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">WhatsApp Broadcast Alerts</div>
                <div className="text-[11px] text-[#D8C4B7]/60">Instant gig alerts matching your category within 50km</div>
              </div>
              <input
                type="checkbox"
                checked={whatsappNotif}
                onChange={(e) => setWhatsappNotif(e.target.checked)}
                className="w-4 h-4 accent-[#E45F60]"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#171518] border border-white/[0.06] flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">Email Digest & Contracts</div>
                <div className="text-[11px] text-[#D8C4B7]/60">Winning proposals and client contracts via official email</div>
              </div>
              <input
                type="checkbox"
                checked={emailNotif}
                onChange={(e) => setEmailNotif(e.target.checked)}
                className="w-4 h-4 accent-[#E45F60]"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#171518] border border-white/[0.06] flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">SMS Urgent Alerts</div>
                <div className="text-[11px] text-[#D8C4B7]/60">Time-critical schedule changes and settlement disbursements</div>
              </div>
              <input
                type="checkbox"
                checked={smsNotif}
                onChange={(e) => setSmsNotif(e.target.checked)}
                className="w-4 h-4 accent-[#E45F60]"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-[#171518] border border-white/[0.06] flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">Live GPS Reminders</div>
                <div className="text-[11px] text-[#D8C4B7]/60">Venue arrival check-in reminders on event day</div>
              </div>
              <input
                type="checkbox"
                checked={pushNotif}
                onChange={(e) => setPushNotif(e.target.checked)}
                className="w-4 h-4 accent-[#E45F60]"
              />
            </div>
          </div>
        </div>

        {/* Availability Calendar */}
        <div className="flat-card p-6 sm:p-7 space-y-5">
          <h2 className="text-sm font-semibold text-white uppercase tracking-wider border-b border-white/[0.08] pb-2.5 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-coral" />
            <span>Weekly Availability & Blackout Dates</span>
          </h2>

          <div>
            <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-2">
              Available Performance Days
            </label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map(day => {
                const active = availableDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => toggleDay(day)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      active
                        ? 'bg-coral text-white shadow-xs'
                        : 'bg-[#171518] border border-white/[0.08] text-[#D8C4B7]/70 hover:bg-[#252327] hover:text-white'
                    }`}
                  >
                    {active ? `✓ ${day}` : day}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-[#D8C4B7]/70 uppercase tracking-wider mb-2">
              Blackout Dates (Unavailable For Bookings)
            </label>
            <div className="flex gap-2 max-w-sm mb-3">
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="flex-1 px-3 py-1.5 rounded-lg border border-white/[0.12] bg-[#171518] text-xs text-white focus:border-coral outline-none"
              />
              <button
                type="button"
                onClick={addBlackoutDate}
                className="btn-neutral py-1.5 px-3 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Date
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {blackoutDates.map(date => (
                <span
                  key={date}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#171518] border border-white/[0.08] text-xs font-mono text-[#F5F0E9]"
                >
                  <span>{date}</span>
                  <button
                    type="button"
                    onClick={() => removeBlackoutDate(date)}
                    className="text-[#D8C4B7]/50 hover:text-coral transition-colors"
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSaving}
            className="btn-coral py-2.5 px-6 text-xs font-semibold flex items-center gap-2"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save All Preferences'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
