'use client';

import React, { useState } from 'react';
import { ExternalLink, CheckCircle2 } from 'lucide-react';

const DEFAULT_ARTIST_PANEL_URL = 'https://artists.magnevents.in';

const CATEGORIES = [
  'Singer',
  'Live Band',
  'DJ',
  'Comedian',
  'Anchor & MC',
  'Instrumentalist',
  'Other',
];

export default function ArtistOnboardingPage() {
  const [form, setForm] = useState({
    stageName: '',
    email: '',
    category: 'Singer',
    portfolioUrl: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.stageName.trim()) {
      setError('Please enter your Artist / Stage Name.');
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      const res = await fetch('/api/artist/register-beta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, panelUrlOverride: DEFAULT_ARTIST_PANEL_URL }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Failed to submit registration.');
        return;
      }
      setSubmitted(true);
    } catch {
      setError('Network error submitting registration.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-sm p-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Artist Registration</h1>
          <p className="mt-1 text-sm text-slate-600">
            Register your artist profile or preview the live Artist Panel.
          </p>
          <a
            href={DEFAULT_ARTIST_PANEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:underline"
          >
            Open Live Artist Panel
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {submitted ? (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6 text-center space-y-4">
            <CheckCircle2 className="h-10 w-10 text-emerald-600 mx-auto" />
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Registration Submitted</h2>
              <p className="text-sm text-slate-600 mt-1">
                Thank you, {form.stageName}. Your profile is saved for review.
              </p>
            </div>
            <a
              href={DEFAULT_ARTIST_PANEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
            >
              Enter Live Artist Panel
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                {error}
              </div>
            )}

            <div>
              <label htmlFor="stageName" className="block text-sm font-medium text-slate-700 mb-1">
                Artist / Stage Name *
              </label>
              <input
                id="stageName"
                type="text"
                required
                value={form.stageName}
                onChange={(e) => setForm({ ...form, stageName: e.target.value })}
                placeholder="e.g., Rahul Live"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
                Email Address *
              </label>
              <input
                id="email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="artist@example.com"
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                id="category"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="portfolioUrl" className="block text-sm font-medium text-slate-700 mb-1">
                Portfolio / Social Link (optional)
              </label>
              <input
                id="portfolioUrl"
                type="url"
                value={form.portfolioUrl}
                onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                placeholder="https://..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-slate-700 mb-1">
                Notes (optional)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="City, pricing, or additional details..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 cursor-pointer"
            >
              Submit Registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
