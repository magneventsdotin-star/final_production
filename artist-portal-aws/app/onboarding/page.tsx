'use client';

import React, { useState } from 'react';

const DEFAULT_ARTIST_PANEL_URL = 'https://artists.magnevents.in';

const CATEGORIES = [
  'Singer',
  'Live Band',
  'DJ',
  'Rapper / Hip-Hop',
  'Musician',
  'Comedian',
  'Anchor',
  'Other',
];

export default function ArtistOnboardingPage() {
  const [form, setForm] = useState({
    stageName: '',
    phone: '',
    email: '',
    location: '',
    category: 'Singer',
    startingPrice: '',
    languages: '',
    portfolioUrl: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!form.stageName.trim()) return setError('Please enter your Artist / Stage Name.');
    if (!form.phone.trim() || form.phone.replace(/\D/g, '').length < 10) {
      return setError('Please enter a valid 10-digit Phone / WhatsApp Number.');
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return setError('Please enter a valid Email Address.');
    }
    if (!form.location.trim()) return setError('Please enter your Location (City).');

    try {
      const res = await fetch('/api/artist/register-beta', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, panelUrlOverride: DEFAULT_ARTIST_PANEL_URL }),
      });
      const json = await res.json();
      if (!res.ok) return setError(json.error || 'Failed to submit registration.');
      setSubmitted(true);
    } catch {
      setError('Network error submitting registration.');
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 14px',
    borderRadius: '10px',
    border: '1px solid rgba(255,255,255,0.12)',
    background: 'rgba(15, 10, 14, 0.75)',
    color: '#ffffff',
    fontSize: '14px',
    outline: 'none',
    boxSizing: 'border-box',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: '#cbd5e1',
    marginBottom: '6px',
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'radial-gradient(circle at top, #3b1222 0%, #12090d 65%)',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '32px 16px',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '620px',
          background: 'linear-gradient(180deg, rgba(48, 22, 32, 0.92) 0%, rgba(24, 15, 20, 0.96) 100%)',
          border: '1px solid rgba(255, 255, 255, 0.12)',
          borderRadius: '20px',
          padding: '32px',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.6)',
        }}
      >
        <h1 style={{ margin: 0, fontSize: '28px', fontWeight: 700, fontFamily: 'Georgia, serif' }}>
          Artist Registration
        </h1>
        <p style={{ margin: '8px 0 14px', fontSize: '14px', color: '#cbd5e1', lineHeight: 1.5 }}>
          Register your performer profile to get verified bookings with zero agency markup.
        </p>
        <a
          href={DEFAULT_ARTIST_PANEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          style={{
            display: 'inline-block',
            marginBottom: '22px',
            fontSize: '13px',
            fontWeight: 600,
            color: '#facc15',
            textDecoration: 'none',
          }}
        >
          Open Live Artist Panel ↗
        </a>

        {submitted ? (
          <div
            style={{
              background: 'rgba(16, 185, 129, 0.12)',
              border: '1px solid rgba(16, 185, 129, 0.35)',
              borderRadius: '14px',
              padding: '24px',
              textAlign: 'center',
            }}
          >
            <h2 style={{ margin: '0 0 8px', fontSize: '20px', color: '#ffffff' }}>
              Registration Submitted
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: '14px', color: '#cbd5e1' }}>
              Thank you, {form.stageName}. Your profile is saved for review.
            </p>
            <a
              href={DEFAULT_ARTIST_PANEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-block',
                background: '#facc15',
                color: '#111827',
                fontWeight: 700,
                fontSize: '14px',
                padding: '12px 24px',
                borderRadius: '10px',
                textDecoration: 'none',
              }}
            >
              Enter Live Artist Panel ↗
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            {error && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: '#fecaca',
                  padding: '10px 14px',
                  borderRadius: '10px',
                  fontSize: '13px',
                  marginBottom: '16px',
                }}
              >
                {error}
              </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label htmlFor="stageName" style={labelStyle}>Artist / Stage Name *</label>
                <input
                  id="stageName"
                  type="text"
                  required
                  value={form.stageName}
                  onChange={(e) => setForm({ ...form, stageName: e.target.value })}
                  placeholder="e.g., Rahul Live"
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor="phone" style={labelStyle}>Phone / WhatsApp No. *</label>
                <input
                  id="phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98XXXXXXXX"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label htmlFor="email" style={labelStyle}>Email ID *</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="name@email.com"
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor="location" style={labelStyle}>Location (City) *</label>
                <input
                  id="location"
                  type="text"
                  required
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="e.g., Delhi, Mumbai, Jaipur"
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label htmlFor="category" style={labelStyle}>Artist Type</label>
                <select
                  id="category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  style={inputStyle}
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat} style={{ background: '#180f14', color: '#fff' }}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="startingPrice" style={labelStyle}>Price Range (₹)</label>
                <select
                  id="startingPrice"
                  value={form.startingPrice}
                  onChange={(e) => setForm({ ...form, startingPrice: e.target.value })}
                  style={inputStyle}
                >
                  <option value="" style={{ background: '#180f14', color: '#fff' }}>Select Price Range</option>
                  <option value="₹5,000 – ₹15,000" style={{ background: '#180f14', color: '#fff' }}>₹5,000 – ₹15,000</option>
                  <option value="₹15,000 – ₹35,000" style={{ background: '#180f14', color: '#fff' }}>₹15,000 – ₹35,000</option>
                  <option value="₹35,000 – ₹75,000" style={{ background: '#180f14', color: '#fff' }}>₹35,000 – ₹75,000</option>
                  <option value="₹75,000 – ₹1,50,000" style={{ background: '#180f14', color: '#fff' }}>₹75,000 – ₹1,50,000</option>
                  <option value="₹1,50,000+" style={{ background: '#180f14', color: '#fff' }}>₹1,50,000+</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '16px' }}>
              <div>
                <label htmlFor="languages" style={labelStyle}>Languages</label>
                <input
                  id="languages"
                  type="text"
                  value={form.languages}
                  onChange={(e) => setForm({ ...form, languages: e.target.value })}
                  placeholder="Hindi, English, Punjabi"
                  style={inputStyle}
                />
              </div>
              <div>
                <label htmlFor="portfolioUrl" style={labelStyle}>Portfolio / Instagram / YouTube</label>
                <input
                  id="portfolioUrl"
                  type="url"
                  value={form.portfolioUrl}
                  onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })}
                  placeholder="https://..."
                  style={inputStyle}
                />
              </div>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label htmlFor="notes" style={labelStyle}>Bio / Experience / Notes</label>
              <textarea
                id="notes"
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Tell us about your band/act, past shows, or equipment..."
                style={inputStyle}
              />
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '12px',
                border: 'none',
                background: '#facc15',
                color: '#111827',
                fontSize: '14px',
                fontWeight: 800,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              Submit Artist Registration
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
