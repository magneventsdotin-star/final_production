'use client';

import React, { useState } from 'react';
import { ExternalLink, Copy, Check, Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';

const DEFAULT_ARTIST_PANEL_URL = 'https://artists.magnevents.in';

const CATEGORIES = [
  'Electronic',
  'Pop',
  'Hip-Hop',
  'Indie',
  'Visual Arts',
  'Other',
];

interface FormState {
  stageName: string;
  email: string;
  category: string;
  portfolioUrl: string;
  panelUrlOverride: string;
  notes: string;
}

export default function ArtistOnboardingPage() {
  const [form, setForm] = useState<FormState>({
    stageName: '',
    email: '',
    category: 'Electronic',
    portfolioUrl: '',
    panelUrlOverride: DEFAULT_ARTIST_PANEL_URL,
    notes: '',
  });
  const [copied, setCopied] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const activePanelUrl = form.panelUrlOverride.trim() || DEFAULT_ARTIST_PANEL_URL;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activePanelUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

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
    if (form.portfolioUrl.trim() && !/^https?:\/\/.+/i.test(form.portfolioUrl.trim())) {
      setError('Portfolio / Social Link must start with http:// or https://');
      return;
    }
    if (form.panelUrlOverride.trim() && !/^https?:\/\/.+/i.test(form.panelUrlOverride.trim())) {
      setError('Testing Environment Panel URL must start with http:// or https://');
      return;
    }

    try {
      const res = await fetch('/api/artist/register-beta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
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
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl rounded-2xl border border-zinc-800 bg-zinc-900/80 shadow-2xl backdrop-blur-sm p-6 sm:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Artist Registration (Beta Testing)
          </h1>
          <p className="mt-1.5 text-sm sm:text-base text-zinc-400">
            Set up your artist profile and jump straight into the testing environment.
          </p>
        </div>

        {/* Testing Phase Callout Box */}
        <div className="mb-7 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-amber-300 border border-amber-500/30">
              <Sparkles className="h-3.5 w-3.5" />
              BETA / TESTING PHASE
            </span>
          </div>
          <p className="text-sm text-amber-100/90 leading-relaxed mb-4">
            We are currently in active testing. You can preview the live dashboard environment at any time using the link below.
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={activePanelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-400 px-4 py-2 text-sm font-semibold text-zinc-950 hover:bg-amber-300 transition-colors"
            >
              Open Live Artist Panel
              <ExternalLink className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-900 px-3.5 py-2 text-sm font-medium text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-emerald-400" />
                  <span className="text-emerald-300">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {submitted ? (
          /* Success State */
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-5">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Registration Complete</h2>
              <p className="mt-1 text-sm text-zinc-300">
                Your beta tester profile is ready. Launch the live Artist Panel below.
              </p>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-950/70 p-4 text-left text-sm space-y-2">
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Artist / Stage Name</span>
                <span className="font-medium text-white">{form.stageName}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Email</span>
                <span className="font-medium text-white">{form.email}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-zinc-400">Primary Genre</span>
                <span className="font-medium text-white">{form.category}</span>
              </div>
              {form.portfolioUrl && (
                <div className="flex justify-between gap-4">
                  <span className="text-zinc-400">Portfolio</span>
                  <span className="font-medium text-amber-300 truncate max-w-[260px]">
                    {form.portfolioUrl}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={activePanelUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-300 transition-colors"
              >
                Enter Live Artist Panel Now
                <ExternalLink className="h-4 w-4" />
              </a>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-sm text-zinc-400 hover:text-zinc-200 underline underline-offset-4"
              >
                Edit details
              </button>
            </div>
          </div>
        ) : (
          /* Registration Form */
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="stageName" className="block text-sm font-medium text-zinc-200 mb-1.5">
                  Artist / Stage Name <span className="text-amber-400">*</span>
                </label>
                <input
                  id="stageName"
                  type="text"
                  required
                  value={form.stageName}
                  onChange={(e) => setForm({ ...form, stageName: e.target.value })}
                  placeholder="e.g., Luna Eclipse"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-zinc-200 mb-1.5">
                  Email Address <span className="text-amber-400">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="artist@example.com"
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="category" className="block text-sm font-medium text-zinc-200 mb-1.5">
                  Primary Genre / Art Category
                </label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="portfolioUrl" className="block text-sm font-medium text-zinc-200 mb-1.5">
                  Portfolio / Social Link <span className="text-zinc-500">(optional)</span>
                </label>
                <input
                  id="portfolioUrl"
                  type="url"
                  value={form.portfolioUrl}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
                />
              </div>
            </div>

            <div>
              <label htmlFor="panelUrlOverride" className="block text-sm font-medium text-zinc-200 mb-1.5">
                Testing Environment Panel URL <span className="text-zinc-500">(Optional Override)</span>
              </label>
              <input
                id="panelUrlOverride"
                type="url"
                value={form.panelUrlOverride}
                onChange={(e) => setForm({ ...form, panelUrlOverride: e.target.value })}
                placeholder={DEFAULT_ARTIST_PANEL_URL}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-300 placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>

            <div>
              <label htmlFor="notes" className="block text-sm font-medium text-zinc-200 mb-1.5">
                Tester Notes / Feedback <span className="text-zinc-500">(optional)</span>
              </label>
              <textarea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Any specific features you are testing or feedback on the onboarding flow..."
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-amber-400 focus:outline-none focus:ring-1 focus:ring-amber-400"
              />
            </div>

            <div className="pt-2 space-y-3 text-center">
              <button
                type="submit"
                className="w-full rounded-xl bg-amber-400 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-amber-300 transition-colors cursor-pointer"
              >
                Register &amp; Launch Artist Panel
              </button>

              <div>
                <a
                  href={activePanelUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm text-zinc-400 hover:text-amber-300 transition-colors"
                >
                  Already registered? Go directly to the Live Artist Panel
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
