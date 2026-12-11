"use client";

import React, { useState, useEffect, useRef } from 'react';
import VideoCard from './VideoCard';
import VideoModal from './VideoModal';
import '@/app/styles/components/HeroVideos.css';

// Local in-memory hero videos (zero DB/bucket latency)
const LOCAL_HERO_VIDEOS = [
  {
    id: 'hv-1',
    title: 'Private House Party Acoustic Singer',
    category: 'HOUSE PARTY',
    url: '/assets/home/videos/house_party_acoustic.mp4',
    gif_url: '/assets/home/videos/house_party_preview.gif',
    video_url: '/assets/home/videos/house_party_acoustic.mp4',
    thumbnail_url: '/assets/home/videos/house_party_acoustic_thumb.jpg',
  },
  {
    id: 'hv-2',
    title: 'Rooftop Terrace Sundowner Jam',
    category: 'SUNDOWNER',
    url: '/assets/home/videos/terrace_sundowner_jam.mp4',
    gif_url: '/assets/home/videos/terrace_sundowner_preview.gif',
    video_url: '/assets/home/videos/terrace_sundowner_jam.mp4',
    thumbnail_url: '/assets/home/videos/terrace_sundowner_jam_thumb.jpg',
  },
  {
    id: 'hv-3',
    title: 'Birthday House Party Singer',
    category: 'BIRTHDAY SPECIAL',
    url: '/assets/home/videos/birthday_party_singer.mp4',
    gif_url: '/assets/home/videos/birthday_party_preview.gif',
    video_url: '/assets/home/videos/birthday_party_singer.mp4',
    thumbnail_url: '/assets/home/videos/birthday_party_singer_thumb.jpg',
  },
  {
    id: 'hv-4',
    title: 'Live Acoustic Unplugged Session',
    category: 'LIVE MUSIC',
    url: '/assets/home/videos/house_party_acoustic.mp4',
    gif_url: '/assets/home/videos/house_party_preview.gif',
    video_url: '/assets/home/videos/house_party_acoustic.mp4',
    thumbnail_url: '/assets/home/videos/house_party_acoustic_thumb.jpg',
  },
];

export default function HeroVideosSection() {
  const [videos] = useState(LOCAL_HERO_VIDEOS);
  const loading = false;
  const error = false;
  const [selectedVideo, setSelectedVideo] = useState(null);
  const scrollRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const fetchVideos = () => {};

  useEffect(() => {
    fetchVideos();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 640 || videos.length === 0 || isHovered) return;

    let intervalId;
    const checkAndScroll = () => {
      if (scrollRef.current) {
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
  }, [videos.length, isHovered]);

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
