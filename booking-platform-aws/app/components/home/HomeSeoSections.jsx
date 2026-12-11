"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import '@/app/styles/components/HomeSeoSections.css';

/* ==========================================================================
   Section A: Book Artists for Every Occasion
   ========================================================================== */
export const OCCASIONS_DATA = [
  {
    title: 'Weddings',
    slug: '/wedding-singer-booking',
    tag: 'Wedding Special',
    icon: '💍',
    description: 'Soulful live singers, Sufi ensembles, and high-energy wedding bands for memorable sangeet, pheras, and grand receptions.',
    cta: 'Explore Wedding Artists'
  },
  {
    title: 'Birthday Parties',
    slug: '/singer-for-birthday-party',
    tag: 'Private Party',
    icon: '🎂',
    description: 'Acoustic solo singers, guitarists, and DJs to make intimate house parties and milestone celebrations unforgettable.',
    cta: 'Book Birthday Singer'
  },
  {
    title: 'Corporate Events',
    slug: '/corporate-event-singer',
    tag: 'Corporate Elite',
    icon: '🏢',
    description: 'Sophisticated jazz bands, gala vocalists, and interactive anchors to elevate company annual days and corporate offsites.',
    cta: 'Hire Corporate Musicians'
  },
  {
    title: 'Private Parties',
    slug: '/singer-for-house-party',
    tag: 'House Gig',
    icon: '🏡',
    description: 'Unplugged singers and boutique music setups tailored for terrace gatherings, cocktail evenings, and anniversaries.',
    cta: 'Book House Party Singer'
  },
  {
    title: 'College Events',
    slug: '/live-band-booking',
    tag: 'Campus Fest',
    icon: '🎸',
    description: 'Celebrity rock bands, indie acts, and youth festival performers for electrifying campus crowds.',
    cta: 'Book College Band'
  },
  {
    title: 'Engagement Ceremonies',
    slug: '/engagement-party-singer',
    tag: 'Ring Ceremony',
    icon: '✨',
    description: 'Romantic acoustic duos and Bollywood singers to create a magical atmosphere for your ring ceremony.',
    cta: 'Book Engagement Singer'
  },
  {
    title: 'Sangeet Functions',
    slug: '/sangeet-singer-booking',
    tag: 'Dance & Beats',
    icon: '💃',
    description: 'Electrifying Punjabi singers, live Bollywood music bands, and DJs for non-stop dance celebrations.',
    cta: 'Explore Sangeet Bands'
  }
];

export function OccasionsSection() {
  const [tab, setTab] = useState('occasions');
  const cities = [
    { name: 'Delhi NCR', slug: '/city/delhi' },
    { name: 'Mumbai', slug: '/city/mumbai' },
    { name: 'Bengaluru', slug: '/city/bangalore' },
    { name: 'Jaipur', slug: '/city/jaipur' },
    { name: 'Hyderabad', slug: '/city/hyderabad' },
    { name: 'Pune', slug: '/city/pune' },
    { name: 'Chandigarh', slug: '/city/chandigarh' },
    { name: 'Lucknow', slug: '/city/lucknow' },
    { name: 'Noida', slug: '/city/noida' },
    { name: 'Gurugram', slug: '/city/gurgaon' },
    { name: 'Ghaziabad', slug: '/city/ghaziabad' },
    { name: 'Bareilly', slug: '/city/bareilly' },
  ];

  return (
    <section className="hp-shell" style={{ padding: '24px 0' }}>
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <h2 className="hp-display-title" style={{ fontSize: '1.5rem', marginBottom: '12px' }}>
          Explore <span>Occasions, Categories &amp; Cities</span>
        </h2>
        <div style={{ position: 'relative', zIndex: 10, display: 'inline-flex', gap: '8px', padding: '4px', borderRadius: '999px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          {[
            { id: 'occasions', label: 'Every Occasion' },
            { id: 'categories', label: 'Artist Categories' },
            { id: 'cities', label: 'Popular Cities' },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              style={{
                padding: '7px 16px',
                borderRadius: '999px',
                fontSize: '0.82rem',
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: tab === t.id ? 'linear-gradient(135deg, #E8B943, #D49B2A)' : 'transparent',
                color: tab === t.id ? '#111' : 'rgba(255,255,255,0.75)',
                transition: 'all 0.2s',
              }}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
        {tab === 'occasions' && OCCASIONS_DATA.map((item) => (
          <Link key={item.slug} href={item.slug} style={{ padding: '9px 16px', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.86rem', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span>{item.icon}</span><span>{item.title}</span>
          </Link>
        ))}
        {tab === 'categories' && CATEGORIES_DATA.map((item) => (
          <Link key={item.title} href={item.slug} style={{ padding: '9px 16px', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.86rem', fontWeight: 600, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span>{item.icon}</span><span>{item.title}</span>
          </Link>
        ))}
        {tab === 'cities' && cities.map((c) => (
          <Link key={c.slug} href={c.slug} style={{ padding: '9px 16px', borderRadius: '999px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: '0.86rem', fontWeight: 600, textDecoration: 'none' }}>
            {c.name} →
          </Link>
        ))}
      </div>
    </section>
  );
}

export function CategoriesSection() {
  return null;
}

export function PopularCitiesSection() {
  return null;
}
