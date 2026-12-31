'use client';

import React, { useState } from 'react';
import { getGoogleAdsAttribution } from '@/app/utils/googleAdsAttribution';

export default function CoupleOfferForm({
  title = 'Feb Special Couple Offer',
  subtitle = 'Extra 20% OFF + 1 Complimentary Dedicated Song for the Couple',
  couponCode = 'COUPLE20',
  onSuccess,
}) {
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const digits = phone.replace(/\D/g, '').slice(0, 10);
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit phone or WhatsApp number.');
      return;
    }
    if (!eventDate) {
      setError('Please select your event date.');
      return;
    }

    setSubmitting(true);
    try {
      const attribution = getGoogleAdsAttribution();
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: 'Couple Booking Lead',
          client_phone: digits,
          event_date: eventDate,
          event_type: 'Couple Celebration / Wedding',
          source_form: `[FEB COUPLE OFFER] 2-Field Form (${couponCode})`,
          notes: `Coupon: ${couponCode} | Offer: Extra 20% OFF + 1 Free Dedicated Song | Date: ${eventDate}`,
          ...attribution,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not submit your request. Please try again.');
      }

      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'couple_offer_submit', {
          event_category: 'feb_couple_campaign',
          event_label: couponCode,
        });
      }

      setSubmitted(true);
      if (typeof onSuccess === 'function') onSuccess({ phone: digits, eventDate, couponCode });
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const containerStyle = {
    background: 'linear-gradient(160deg, #1E1315 0%, #140D0F 100%)',
    border: '1px solid rgba(232, 185, 67, 0.35)',
    borderRadius: '18px',
    padding: '22px 20px',
    maxWidth: '420px',
    width: '100%',
    color: '#F5F0E9',
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
    margin: '0 auto',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: 'rgba(245, 240, 233, 0.85)',
    marginBottom: '6px',
  };

  const inputWrapStyle = {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(245, 240, 233, 0.18)',
    borderRadius: '10px',
    overflow: 'hidden',
  };

  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#FFFFFF',
    fontSize: '14px',
    padding: '12px',
    colorScheme: 'dark',
  };

  if (submitted) {
    return (
      <div style={{ ...containerStyle, textAlign: 'center' }}>
        <div style={{ fontSize: '30px', marginBottom: '8px' }}>💕🎶</div>
        <h3 style={{ margin: '0 0 6px', fontSize: '18px', fontWeight: 700, color: '#FDE08D' }}>
          Offer Unlocked!
        </h3>
        <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: 'rgba(245, 240, 233, 0.88)', lineHeight: 1.45 }}>
          Your <strong>Extra 20% OFF + 1 Free Dedicated Song</strong> ({couponCode}) is reserved for{' '}
          <strong>{eventDate}</strong>. Our team will WhatsApp you shortly on <strong>+91 {phone}</strong>.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setPhone('');
            setEventDate('');
          }}
          style={{
            background: 'rgba(245, 240, 233, 0.1)',
            color: '#F5F0E9',
            border: '1px solid rgba(245, 240, 233, 0.25)',
            borderRadius: '10px',
            padding: '8px 16px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Book Another Date
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={containerStyle} aria-label="Feb Special Couple Offer Form">
      <div
        style={{
          display: 'inline-block',
          background: 'rgba(196, 62, 63, 0.25)',
          border: '1px solid rgba(232, 185, 67, 0.45)',
          color: '#FDE08D',
          fontSize: '11px',
          fontWeight: 700,
          letterSpacing: '0.4px',
          padding: '4px 10px',
          borderRadius: '999px',
          marginBottom: '10px',
        }}
      >
        💕 {couponCode} • EXTRA 20% OFF + 1 FREE SONG
      </div>

      <h3 style={{ margin: '0 0 4px', fontSize: '19px', fontWeight: 700, color: '#FFFFFF' }}>
        {title}
      </h3>
      <p style={{ margin: '0 0 16px', fontSize: '13px', color: 'rgba(245, 240, 233, 0.78)', lineHeight: 1.4 }}>
        {subtitle}
      </p>

      <div style={{ marginBottom: '12px' }}>
        <label htmlFor="couple-offer-phone" style={labelStyle}>
          Phone / WhatsApp Number *
        </label>
        <div style={inputWrapStyle}>
          <span
            style={{
              padding: '12px 10px 12px 12px',
              fontSize: '13.5px',
              fontWeight: 600,
              color: '#FDE08D',
              borderRight: '1px solid rgba(245, 240, 233, 0.14)',
              whiteSpace: 'nowrap',
            }}
          >
            +91
          </span>
          <input
            id="couple-offer-phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            required
            placeholder="Enter 10-digit WhatsApp number"
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
            style={inputStyle}
          />
        </div>
      </div>

      <div style={{ marginBottom: '14px' }}>
        <label htmlFor="couple-offer-date" style={labelStyle}>
          February Event Date *
        </label>
        <div style={inputWrapStyle}>
          <input
            id="couple-offer-date"
            type="date"
            min="2027-02-01"
            max="2027-02-28"
            required
            value={eventDate}
            onChange={(e) => setEventDate(e.target.value)}
            style={inputStyle}
          />
        </div>
      </div>

      {error && (
        <p style={{ margin: '0 0 10px', fontSize: '12px', color: '#FCA5A5', fontWeight: 600 }}>
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        style={{
          width: '100%',
          background: '#C43E3F',
          color: '#FFFFFF',
          border: 'none',
          borderRadius: '10px',
          padding: '13px 16px',
          fontSize: '14px',
          fontWeight: 700,
          cursor: submitting ? 'not-allowed' : 'pointer',
          opacity: submitting ? 0.75 : 1,
          boxShadow: '0 6px 18px rgba(196, 62, 63, 0.4)',
        }}
      >
        {submitting ? 'Claiming Offer...' : 'Claim Feb Couple Offer →'}
      </button>
    </form>
  );
}
