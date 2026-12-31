'use client';

import React, { useState } from 'react';
import { getGoogleAdsAttribution } from '@/app/utils/googleAdsAttribution';

export default function CoupleOfferForm({
  title = 'Feb Special Couple Offer',
  subtitle = 'Lock your February date in 10 seconds to unlock exclusive couple perks.',
  couponCode = 'COUPLE20',
  onSuccess,
}) {
  const [phone, setPhone] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [focusedField, setFocusedField] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const digits = phone.replace(/\D/g, '').slice(0, 10);
    if (digits.length !== 10) {
      setError('Please enter a valid 10-digit WhatsApp number.');
      return;
    }
    if (!eventDate) {
      setError('Please select your February event date.');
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

  const cardStyle = {
    position: 'relative',
    background: 'linear-gradient(165deg, #241317 0%, #160C0F 55%, #11090B 100%)',
    border: '1px solid rgba(232, 185, 67, 0.38)',
    borderRadius: '20px',
    padding: '26px 22px 22px',
    maxWidth: '410px',
    width: '100%',
    color: '#F5F0E9',
    boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(196, 62, 63, 0.15) inset',
    margin: '0 auto',
    overflow: 'hidden',
  };

  const perkPillStyle = {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    background: 'rgba(232, 185, 67, 0.08)',
    border: '1px solid rgba(232, 185, 67, 0.28)',
    borderRadius: '10px',
    padding: '8px 10px',
    fontSize: '11.5px',
    fontWeight: 700,
    color: '#FDE08D',
    whiteSpace: 'nowrap',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 600,
    color: 'rgba(245, 240, 233, 0.88)',
    marginBottom: '6px',
    letterSpacing: '0.2px',
  };

  const getInputWrapStyle = (field) => ({
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.05)',
    border: focusedField === field
      ? '1px solid rgba(232, 185, 67, 0.75)'
      : '1px solid rgba(245, 240, 233, 0.18)',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(232, 185, 67, 0.14)' : 'none',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  });

  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#FFFFFF',
    fontSize: '14.5px',
    fontWeight: 500,
    padding: '13px 14px',
    colorScheme: 'dark',
  };

  if (submitted) {
    return (
      <div style={{ ...cardStyle, textAlign: 'center', padding: '32px 24px' }}>
        <div
          style={{
            width: '56px',
            height: '56px',
            margin: '0 auto 14px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, rgba(196, 62, 63, 0.35), rgba(232, 185, 67, 0.28))',
            border: '1px solid rgba(232, 185, 67, 0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '26px',
          }}
        >
          💕
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 800, color: '#FDE08D' }}>
          Offer Locked In!
        </h3>
        <p style={{ margin: '0 0 18px', fontSize: '13.5px', color: 'rgba(245, 240, 233, 0.88)', lineHeight: 1.5 }}>
          Your <strong>Extra 20% OFF + 1 Free Dedicated Song</strong> ({couponCode}) is reserved for{' '}
          <strong style={{ color: '#FFFFFF' }}>{eventDate}</strong>. We&apos;ll reach out on WhatsApp at{' '}
          <strong style={{ color: '#FFFFFF' }}>+91 {phone}</strong>.
        </p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setPhone('');
            setEventDate('');
          }}
          style={{
            background: 'rgba(245, 240, 233, 0.08)',
            color: '#F5F0E9',
            border: '1px solid rgba(245, 240, 233, 0.24)',
            borderRadius: '10px',
            padding: '10px 18px',
            fontSize: '13px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          Reserve Another Date
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={cardStyle} aria-label="Feb Special Couple Offer Form">
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-60px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '240px',
          height: '120px',
          background: 'radial-gradient(circle, rgba(196, 62, 63, 0.32) 0%, transparent 72%)',
          pointerEvents: 'none',
        }}
      />

      <div style={{ position: 'relative' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(196, 62, 63, 0.22)',
            border: '1px solid rgba(232, 185, 67, 0.42)',
            color: '#FDE08D',
            fontSize: '10.5px',
            fontWeight: 800,
            letterSpacing: '0.6px',
            textTransform: 'uppercase',
            padding: '5px 11px',
            borderRadius: '999px',
            marginBottom: '12px',
          }}
        >
          <span>✨</span>
          <span>Limited Feb Offer • {couponCode}</span>
        </div>

        <h3
          style={{
            margin: '0 0 6px',
            fontSize: '21px',
            fontWeight: 800,
            color: '#FFFFFF',
            letterSpacing: '-0.2px',
            lineHeight: 1.2,
          }}
        >
          {title}
        </h3>
        <p
          style={{
            margin: '0 0 14px',
            fontSize: '13px',
            color: 'rgba(245, 240, 233, 0.76)',
            lineHeight: 1.45,
          }}
        >
          {subtitle}
        </p>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '18px' }}>
          <div style={perkPillStyle}>
            <span>🏷️</span>
            <span>Extra 20% OFF</span>
          </div>
          <div style={perkPillStyle}>
            <span>🎶</span>
            <span>1 Free Song</span>
          </div>
        </div>

        <div style={{ marginBottom: '13px' }}>
          <label htmlFor="couple-offer-phone" style={labelStyle}>
            Phone / WhatsApp Number *
          </label>
          <div style={getInputWrapStyle('phone')}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '13px 11px 13px 13px',
                fontSize: '13.5px',
                fontWeight: 700,
                color: '#FDE08D',
                borderRight: '1px solid rgba(245, 240, 233, 0.14)',
                whiteSpace: 'nowrap',
              }}
            >
              <span>🇮🇳</span>
              <span>+91</span>
            </span>
            <input
              id="couple-offer-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              required
              placeholder="10-digit WhatsApp number"
              value={phone}
              onFocus={() => setFocusedField('phone')}
              onBlur={() => setFocusedField('')}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label htmlFor="couple-offer-date" style={labelStyle}>
            February Event Date *
          </label>
          <div style={getInputWrapStyle('date')}>
            <input
              id="couple-offer-date"
              type="date"
              min="2027-02-01"
              max="2027-02-28"
              required
              value={eventDate}
              onFocus={() => setFocusedField('date')}
              onBlur={() => setFocusedField('')}
              onChange={(e) => setEventDate(e.target.value)}
              style={inputStyle}
            />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            style={{
              margin: '0 0 12px',
              padding: '8px 11px',
              borderRadius: '8px',
              background: 'rgba(239, 68, 68, 0.14)',
              border: '1px solid rgba(239, 68, 68, 0.35)',
              fontSize: '12px',
              color: '#FECACA',
              fontWeight: 600,
            }}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          style={{
            width: '100%',
            background: 'linear-gradient(90deg, #C43E3F 0%, #A93233 100%)',
            color: '#FFFFFF',
            border: '1px solid rgba(255, 255, 255, 0.16)',
            borderRadius: '12px',
            padding: '13.5px 16px',
            fontSize: '14.5px',
            fontWeight: 800,
            letterSpacing: '0.2px',
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.75 : 1,
            boxShadow: '0 8px 22px rgba(196, 62, 63, 0.45)',
          }}
        >
          {submitting ? 'Unlocking Offer...' : 'Unlock Feb Couple Offer →'}
        </button>

        <p
          style={{
            margin: '10px 0 0',
            textAlign: 'center',
            fontSize: '11px',
            color: 'rgba(245, 240, 233, 0.58)',
            fontWeight: 500,
          }}
        >
          ⚡ Instant WhatsApp callback • Code {couponCode} applied automatically
        </p>
      </div>
    </form>
  );
}
