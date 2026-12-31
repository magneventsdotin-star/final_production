'use client';

import React, { useState } from 'react';
import { bookingService } from '@/app/services/bookingService';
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
  const [referenceCode, setReferenceCode] = useState('');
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
      setError('Please select your event date.');
      return;
    }

    setSubmitting(true);
    const generatedRef = `MAG-CPL-${Math.floor(100000 + Math.random() * 900000)}`;

    try {
      const attribution = getGoogleAdsAttribution();
      await bookingService.submitInstantRequest({
        name: 'Couple Booking Lead',
        phone: digits,
        eventType: '🩷 Couple Celebration / Wedding 💕',
        location: 'TBD',
        date: eventDate,
        budget: 'Couple Offer (COUPLE20)',
        type: 'couple_offer_lead',
        formName: 'CoupleOfferForm',
        referenceCode: generatedRef,
        couponCode,
        discountPercent: 20,
        campaignId: 'feb-special-couple-offer',
        campaignName: '🩷 Feb Special Couple Offer (COUPLE20) 💕',
        message: `🩷💕 Feb Special Couple Offer Lead! Applied Coupon: ${couponCode} (Extra 20% OFF + 1 Free Dedicated Song 🎶). February Event Date: ${eventDate}. 💕🩷`,
        gclid: attribution.gclid,
        gbraid: attribution.gbraid,
        wbraid: attribution.wbraid,
        utm_source: attribution.utm_source || 'direct',
        utm_medium: attribution.utm_medium,
        utm_campaign: attribution.utm_campaign || 'feb_couple_offer',
      });

      setReferenceCode(generatedRef);

      if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
        window.gtag('event', 'couple_offer_submit', {
          event_category: 'feb_couple_campaign',
          event_label: couponCode,
        });
      }

      setSubmitted(true);
      if (typeof onSuccess === 'function') {
        onSuccess({ phone: digits, eventDate, couponCode, referenceCode: generatedRef });
      }
    } catch (err) {
      setError(err?.message || 'Could not submit your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const cardStyle = {
    position: 'relative',
    background: 'linear-gradient(165deg, #FFF0F5 0%, #FFE0EB 55%, #FFD1E1 100%)',
    border: '1.5px solid rgba(219, 39, 119, 0.28)',
    borderRadius: '22px',
    padding: '28px 22px 22px',
    maxWidth: '410px',
    width: '100%',
    color: '#3B0A20',
    boxShadow: '0 24px 60px rgba(157, 23, 77, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.85)',
    margin: '0 auto',
    overflow: 'hidden',
  };

  const perkPillStyle = {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '6px',
    background: 'rgba(255, 255, 255, 0.82)',
    border: '1px solid rgba(219, 39, 119, 0.24)',
    borderRadius: '10px',
    padding: '8px 10px',
    fontSize: '11.5px',
    fontWeight: 700,
    color: '#BE185D',
    whiteSpace: 'nowrap',
  };

  const labelStyle = {
    display: 'block',
    fontSize: '12px',
    fontWeight: 700,
    color: '#3A2A30',
    marginBottom: '6px',
    letterSpacing: '0.15px',
  };

  const getInputWrapStyle = (field) => ({
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(255, 255, 255, 0.92)',
    border: focusedField === field
      ? '1.5px solid #DB2777'
      : '1px solid rgba(219, 39, 119, 0.25)',
    boxShadow: focusedField === field ? '0 0 0 3px rgba(219, 39, 119, 0.16)' : 'none',
    borderRadius: '12px',
    overflow: 'hidden',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
  });

  const inputStyle = {
    width: '100%',
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: '#1F171A',
    fontSize: '14.5px',
    fontWeight: 500,
    padding: '13px 14px',
    colorScheme: 'light',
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
            background: '#FDF2F4',
            border: '1.5px solid rgba(158, 42, 75, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '26px',
          }}
        >
          💕
        </div>
        <h3 style={{ margin: '0 0 8px', fontSize: '20px', fontWeight: 800, color: '#9E2A4B' }}>
          Offer Locked In!
        </h3>
        <p style={{ margin: '0 0 12px', fontSize: '13.5px', color: '#4A3A40', lineHeight: 1.5 }}>
          Your <strong>Extra 20% OFF + 1 Free Dedicated Song</strong> ({couponCode}) is reserved for{' '}
          <strong style={{ color: '#1F171A' }}>{eventDate}</strong>. We&apos;ll reach out on WhatsApp at{' '}
          <strong style={{ color: '#1F171A' }}>+91 {phone}</strong>.
        </p>
        {referenceCode && (
          <div
            style={{
              display: 'inline-block',
              marginBottom: '16px',
              padding: '5px 12px',
              borderRadius: '999px',
              background: '#FDF2F4',
              border: '1px dashed #9E2A4B',
              fontSize: '12px',
              fontWeight: 700,
              color: '#9E2A4B',
            }}
          >
            Ref: {referenceCode}
          </div>
        )}
        <br />
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setPhone('');
            setEventDate('');
            setReferenceCode('');
          }}
          style={{
            background: '#FDF2F4',
            color: '#9E2A4B',
            border: '1px solid rgba(158, 42, 75, 0.3)',
            borderRadius: '10px',
            padding: '10px 18px',
            fontSize: '13px',
            fontWeight: 700,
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
          top: 0,
          left: 0,
          right: 0,
          height: '5px',
          background: 'linear-gradient(90deg, #EC4899 0%, #DB2777 50%, #BE185D 100%)',
        }}
      />
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '14px',
          right: '48px',
          fontSize: '22px',
          opacity: 0.22,
          color: '#DB2777',
          pointerEvents: 'none',
        }}
      >
        ♥
      </span>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '18px',
          left: '14px',
          fontSize: '26px',
          opacity: 0.16,
          color: '#EC4899',
          pointerEvents: 'none',
        }}
      >
        💕
      </span>

      <div style={{ position: 'relative' }}>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(255, 255, 255, 0.85)',
            border: '1px solid rgba(219, 39, 119, 0.3)',
            color: '#BE185D',
            fontSize: '10.5px',
            fontWeight: 800,
            letterSpacing: '0.6px',
            textTransform: 'uppercase',
            padding: '5px 11px',
            borderRadius: '999px',
            marginBottom: '12px',
          }}
        >
          <span>💕</span>
          <span>Limited Feb Offer • {couponCode}</span>
        </div>

        <h3
          style={{
            margin: '0 0 6px',
            fontSize: '21px',
            fontWeight: 800,
            color: '#1F171A',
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
            color: '#5E4D53',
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
                color: '#9E2A4B',
                borderRight: '1px solid #DFD4D8',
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
            Event Date *
          </label>
          <div style={getInputWrapStyle('date')}>
            <input
              id="couple-offer-date"
              type="date"
              min={new Date().toISOString().split('T')[0]}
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
              background: '#FEF2F2',
              border: '1px solid #FECACA',
              fontSize: '12px',
              color: '#B91C1C',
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
            background: 'linear-gradient(90deg, #9E2A4B 0%, #C43E3F 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '12px',
            padding: '13.5px 16px',
            fontSize: '14.5px',
            fontWeight: 800,
            letterSpacing: '0.2px',
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.75 : 1,
            boxShadow: '0 8px 20px rgba(158, 42, 75, 0.35)',
          }}
        >
          {submitting ? 'Unlocking Offer...' : 'Unlock Feb Couple Offer →'}
        </button>

        <p
          style={{
            margin: '10px 0 0',
            textAlign: 'center',
            fontSize: '11px',
            color: '#7A686F',
            fontWeight: 500,
          }}
        >
          ⚡ Instant WhatsApp callback • Code {couponCode} applied automatically
        </p>
      </div>
    </form>
  );
}
