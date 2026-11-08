"use client";

import React, { useState, useEffect, useRef } from 'react';
import VideoCard from './VideoCard';
import VideoModal from './VideoModal';
import '@/app/styles/components/HeroVideos.css';

// Module-level in-memory cache to prevent repeated network calls on route changes
let cachedHeroVideos = null;

const FALLBACK_VIDEOS = [
  {
    id: 'vid-house-party',
    title: 'Live Singer for House Parties',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/house_party_original.webp',
    orientation: 'portrait',
  },
  {
    id: 'vid-birthday-party',
    title: 'Live Music for Birthday Parties',
    url: '/videos/birthday_party_singer.mp4',
    thumbnail: '/posters/birthday_party_original.webp',
    orientation: 'portrait',
  },
  {
    id: 'vid-terrace-sundowner',
    title: 'Rooftop Terrace Sundowner Jam',
    url: '/videos/terrace_sundowner_jam.mp4',
    thumbnail: '/posters/terrace_sundowner_original.webp',
    orientation: 'landscape',
  },
  {
    id: 'vid-wedding-band',
    title: 'Royal Sangeet & Wedding Band',
    url: '/videos/terrace_sundowner_jam.mp4',
    thumbnail: '/posters/wedding_band_original.webp',
    orientation: 'landscape',
  },
  {
    id: 'vid-farmhouse-cocktail',
    title: 'Live Band for Farmhouse Events',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/farmhouse_cocktail_original.webp',
    orientation: 'portrait',
  },
  {
    id: 'vid-ghazal-sufi',
    title: 'Intimate Candlelight Ghazal & Sufi',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/ghazal_sufi_original.webp',
    orientation: 'portrait',
  },
  {
    id: 'vid-club-dj',
    title: 'Club & Sundowner DJ Night',
    url: '/videos/birthday_party_singer.mp4',
    thumbnail: '/posters/club_dj_original.webp',
    orientation: 'landscape',
  },
  {
    id: 'vid-bhajan-chowki',
    title: 'Devotional Bhajan & Chowki Concert',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/bhajan_bhakti_original.webp',
    orientation: 'portrait',
  }
];

export default function HeroVideosSection() {
  const [videos, setVideos] = useState(cachedHeroVideos || FALLBACK_VIDEOS);
  const [loading, setLoading] = useState(!cachedHeroVideos && videos.length === 0);
  const [error, setError] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const scrollRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const fetchVideos = async () => {
    if (cachedHeroVideos) {
      setVideos(cachedHeroVideos);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('/api/hero-videos');
      
      if (!response.ok) {
        throw new Error('Failed to fetch videos');
      }
      
      const data = await response.json();
      const list = Array.isArray(data) && data.length > 0 ? data.slice(0, 8) : FALLBACK_VIDEOS;
      cachedHeroVideos = list;
      setVideos(list);
    } catch (err) {
      console.warn('Hero videos fetch error, using curated fallback videos:', err);
      cachedHeroVideos = FALLBACK_VIDEOS;
      setVideos(FALLBACK_VIDEOS);
      setError(false);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  useEffect(() => {
    if (videos.length === 0 || isHovered) return;

    let intervalId;
    const checkAndScroll = () => {
      if (typeof window !== 'undefined' && window.innerWidth < 640 && scrollRef.current) {
        const container = scrollRef.current;
        const maxScroll = container.scrollWidth - container.clientWidth;
        
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          container.scrollBy({ left: 300, behavior: 'smooth' });
        }
      }
    };

    intervalId = setInterval(checkAndScroll, 3500);
    return () => clearInterval(intervalId);
  }, [videos, isHovered]);

  return (
    <section className="hero-videos-section" aria-label="Trending Videos">
      <div 
        className="hp-section-head text-center" 
        style={{ textAlign: 'center' }}
      >
        <h2 className="video-grid-heading hp-display-title">
          Trending Now
        </h2>
      </div>

      {loading ? (
        <div className="hero-videos-skeleton-grid">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="hero-video-skeleton">
              <div className="shimmer" />
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="hero-videos-error" style={{ textAlign: 'center', padding: '40px' }}>
          <p style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Videos are currently unavailable.</p>
          <button onClick={fetchVideos} className="hp-btn hp-btn-primary">
            Retry
          </button>
        </div>
      ) : (
        <div 
          className="hero-videos-container" 
          ref={scrollRef}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onTouchStart={() => setIsHovered(true)}
          onTouchEnd={() => setIsHovered(false)}
        >
          {videos.map((video, index) => (
            <VideoCard 
              key={video.id || index} 
              video={video} 
              index={index} 
              onVideoClick={setSelectedVideo} 
            />
          ))}
        </div>
      )}

      <VideoModal 
        isOpen={!!selectedVideo} 
        video={selectedVideo} 
        onClose={() => setSelectedVideo(null)} 
      />
    </section>
  );
}
