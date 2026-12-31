import React from 'react';
import Link from 'next/link';

const TOP_CITIES = [
  { name: 'Delhi', slug: 'delhi' },
  { name: 'Mumbai', slug: 'mumbai' },
  { name: 'Bengaluru', slug: 'bengaluru' },
  { name: 'Pune', slug: 'pune' },
  { name: 'Jaipur', slug: 'jaipur' },
  { name: 'Hyderabad', slug: 'hyderabad' },
];

const RELATED_CATEGORIES = [
  { name: 'Singers', slug: 'singers' },
  { name: 'Wedding Singers', slug: 'wedding-singers' },
  { name: 'Live Bands', slug: 'live-bands' },
  { name: 'DJs', slug: 'djs' },
  { name: 'Sufi Singers', slug: 'sufi-singers' },
  { name: 'Anchors & MCs', slug: 'anchors' },
];

const FEATURED_BLOGS = [
  { title: 'How to Book a Live Singer for a House Party in India', href: '/blog-post' },
  { title: 'Wedding Sangeet Entertainment Guide & Pricing', href: '/weddings' },
  { title: 'Feb Special Couple Offer (COUPLE20) — Extra 20% OFF', href: '/couple-offer' },
];

export default function RelatedLinksSection({
  cityName = 'Delhi',
  citySlug = 'delhi',
  categoryName = 'Singers',
  categorySlug = 'singers',
}) {
  const otherCities = TOP_CITIES.filter((c) => c.slug !== citySlug).slice(0, 5);
  const otherCategories = RELATED_CATEGORIES.filter((c) => c.slug !== categorySlug).slice(0, 5);

  const chipStyle = {
    display: 'inline-block',
    padding: '6px 12px',
    borderRadius: '999px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    color: '#F5F0E9',
    fontSize: '12.5px',
    textDecoration: 'none',
  };

  return (
    <nav
      aria-label="Related Artist & City Links"
      style={{
        maxWidth: '1160px',
        margin: '24px auto 32px',
        padding: '24px 20px',
        borderRadius: '18px',
        background: 'rgba(255, 255, 255, 0.025)',
        border: '1px solid rgba(255, 255, 255, 0.08)',
      }}
    >
      <div style={{ marginBottom: '18px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#FDE08D', margin: '0 0 10px' }}>
          Verified {categoryName} in Nearby &amp; Top Cities
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {otherCities.map((c) => (
            <Link key={c.slug} href={`/artists/${c.slug}/${categorySlug}`} style={chipStyle}>
              Verified {categoryName} in {c.name}
            </Link>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: '18px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#FDE08D', margin: '0 0 10px' }}>
          Explore More Event Artists in {cityName}
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {otherCategories.map((cat) => (
            <Link key={cat.slug} href={`/artists/${citySlug}/${cat.slug}`} style={chipStyle}>
              Book {cat.name} in {cityName}
            </Link>
          ))}
        </div>
      </div>

      <div>
        <h3 style={{ fontSize: '15px', fontWeight: 700, color: '#FDE08D', margin: '0 0 10px' }}>
          Event Planning Guides &amp; Offers
        </h3>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {FEATURED_BLOGS.map((b) => (
            <Link key={b.href} href={b.href} style={chipStyle}>
              {b.title}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
