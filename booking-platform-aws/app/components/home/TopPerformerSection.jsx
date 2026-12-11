"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import FadeSection from '@/app/components/common/FadeSection';
import Stars from '@/app/components/common/Stars';
import { formatINR } from '@helpers/formatters';
import { useCachedHomeData } from '@/app/utils/homeCacheManager';
import { getCanonicalArtistSlug } from '@/app/utils/nameFormatter';

function formatTopArtist(topArtist) {
  if (!topArtist) return null;
  return {
    name: topArtist.public_alias,
    public_alias: topArtist.public_alias,
    alias: topArtist.public_alias,
    image: topArtist.cover_image_url || topArtist.artist_images?.[0]?.image_url || '/assets/home/photos/lux-singer-session.webp',
    genres: topArtist.sub_category
      ? topArtist.sub_category.split(',').map((g) => g.trim().toUpperCase())
      : [],
    originalPrice: topArtist.original_price || topArtist.price_max || 0,
    exclusivePrice: topArtist.exclusive_price || topArtist.price_min || 0,
    rating: topArtist.rating || 0,
    bookings: topArtist.successful_bookings || 0,
    slug: getCanonicalArtistSlug(topArtist),
  };
}

function TopPerformerSection() {
  const homeData = useCachedHomeData();
  const artist = formatTopArtist(homeData?.artistOfMonth);
  const loading = false;
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const check = () => setIsDesktop(window.innerWidth > 768);
      check();
      window.addEventListener('resize', check);
      return () => window.removeEventListener('resize', check);
    }
  }, []);

  if (!loading && !artist) {
    return null;
  }

  return (
    <FadeSection className="hp-shell hp-block">
      <div className="hp-section-head">
        <h2 className="hp-top-performer-title hp-display-title">
          Top Performer <span>of the Month</span>
        </h2>
      </div>
      <div className="hp-aom-card">
        {loading ? (
          <>
            <div className="hp-aom-img-wrap skeleton-pulse" style={{ background: 'rgba(255,255,255,0.05)', minHeight: '100%' }} suppressHydrationWarning></div>
            <div className="hp-aom-content" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
               <div className="skeleton-pulse" style={{ height: '12px', width: '30%', background: 'rgba(255,255,255,0.05)', marginBottom: '12px', borderRadius: '4px' }}></div>
               <div className="skeleton-pulse" style={{ height: '32px', width: '50%', background: 'rgba(255,255,255,0.05)', marginBottom: '20px', borderRadius: '6px' }}></div>
               <div className="hp-aom-stats-grid">
                 <div className="skeleton-pulse" style={{ height: '40px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}></div>
                 <div className="skeleton-pulse" style={{ height: '40px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}></div>
                 <div className="skeleton-pulse" style={{ height: '40px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}></div>
                 <div className="skeleton-pulse" style={{ height: '40px', width: '100%', background: 'rgba(255,255,255,0.05)', borderRadius: '10px' }}></div>
               </div>
               <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                 <div className="skeleton-pulse" style={{ height: '42px', flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}></div>
                 <div className="skeleton-pulse" style={{ height: '42px', flex: 1, background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}></div>
               </div>
            </div>
          </>
        ) : (
          <>
            <div className="hp-aom-img-wrap">
              <img
                src={typeof artist.image === "object" ? artist.image?.src : artist.image}
                alt={artist.name}
                loading="lazy"
                decoding="async"
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallback) {
                    e.currentTarget.dataset.fallback = '1';
                    e.currentTarget.src = '/assets/home/photos/lux-singer-session.webp';
                  }
                }}
                style={{ objectFit: 'cover', objectPosition: 'top center', width: '100%', height: '100%', zIndex: 2 }}
              />
              <div
                className="hp-aom-badge"
                style={{
                  zIndex: 10,
                  top: 'auto',
                  bottom: '10px',
                  left: '10px',
                  right: 'auto',
                  transform: 'none',
                  padding: '5px 10px',
                  fontSize: '0.68rem',
                  borderRadius: '999px',
                }}
              >
                <span className="hp-aom-badge-icon">🏆</span>
                Artist of the Month
              </div>
            </div>
            <div className="hp-aom-content">
              <p className="hp-aom-genres">{(artist.genres || []).join(', ')}</p>
              <h3 className="hp-aom-name">{artist.name}</h3>

              <div className="hp-aom-stats-grid">
                <div className="hp-aom-stat-row">
                  <span>Original Price</span>
                  <strong>Rs {formatINR(artist.originalPrice)}</strong>
                </div>
                <div className="hp-aom-stat-row is-exclusive">
                  <span>Exclusive Price</span>
                  <strong>Rs {formatINR(artist.exclusivePrice)}</strong>
                </div>
                <div className="hp-aom-stat-row">
                  <span>Star Rating</span>
                  <div className="hp-aom-rating">
                    <Stars count={Math.round(Number(artist.rating))} />
                    <strong>{artist.rating}/5</strong>
                  </div>
                </div>
                {artist.bookings > 0 && (
                  <div className="hp-aom-stat-row">
                    <span>Total Bookings</span>
                    <strong>{artist.bookings}</strong>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: '14px', marginTop: '4px' }}>
                <button
                  onClick={() => window.dispatchEvent(new CustomEvent('open-contact-modal', {
                    detail: { type: 'booking', artist: artist }
                  }))}
                  className="hp-btn hp-aom-btn"
                  style={{ flex: 1, whiteSpace: 'nowrap', padding: '12px 14px' }}
                >
                  Book Now
                </button>
                <Link href={`/artist/${getCanonicalArtistSlug(artist)}`} prefetch={false} target={isDesktop ? "_blank" : undefined} rel={isDesktop ? "noopener noreferrer" : undefined} style={{ flex: 1, textDecoration: 'none', display: 'flex' }}>
                  <button
                    className="hp-btn hp-aom-profile-btn"
                    style={{ 
                      flex: 1, 
                      whiteSpace: 'nowrap', 
                      padding: '12px 14px' 
                    }}
                  >
                    View Profile
                  </button>
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </FadeSection>
  );
}

export default React.memo(TopPerformerSection);
