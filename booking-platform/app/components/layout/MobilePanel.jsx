"use client";

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import BrandMark from '@/app/components/common/BrandMark';
import { NAV_LINKS } from '@/app/constants';

const ARTIST_CATEGORY_ICONS = {
  'all': '✨',
  'singer': '🎤',
  'music band': '🎸',
  'dj': '🎧',
  'musician': '🎹',
  'comedian': '🎭',
  'celebrity': '⭐',
  'dancer': '💃',
  'speaker': '🎙️'
};

export default function MobilePanel({ isOpen, onClose, isLight, pathname, onOpenContactModal }) {
  const [mounted, setMounted] = useState(false);
  const [showiOSGuide, setShowiOSGuide] = useState(false);
  const [isInstallable, setIsInstallable] = useState(false);
  // Default to expanded so mobile users immediately see all artist options
  const [expandedCategory, setExpandedCategory] = useState(true);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.deferredPrompt) {
      setIsInstallable(true);
    }

    const handleInstallable = () => {
      setIsInstallable(true);
    };

    window.addEventListener('pwa-installable', handleInstallable);
    return () => window.removeEventListener('pwa-installable', handleInstallable);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.classList.add('modal-open');
      document.documentElement.classList.add('modal-open');
    } else {
      document.body.classList.remove('modal-open');
      document.documentElement.classList.remove('modal-open');
    }
    return () => {
      document.body.classList.remove('modal-open');
      document.documentElement.classList.remove('modal-open');
    };
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  function isLinkActive(path) {
    return pathname === path;
  }

  const handleInstallClick = async () => {
    if (typeof window !== 'undefined' && window.matchMedia('(display-mode: standalone)').matches) {
      alert("Magnevents is already running as an installed App! 🎉");
      return;
    }

    const promptEvent = window.deferredPrompt;
    if (promptEvent) {
      promptEvent.prompt();
      const { outcome } = await promptEvent.userChoice;
      if (outcome === 'accepted') {
        window.deferredPrompt = null;
        setIsInstallable(false);
      }
    } else {
      const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
      if (isIOS) {
        setShowiOSGuide(true);
        setTimeout(() => setShowiOSGuide(false), 8000);
      } else {
        alert("PWA Install Ready! Simply click the '+' or 'Install App' option in your browser's address bar to install Magnevents. 📲");
      }
    }
  };

  if (!mounted) return null;

  const panelContent = (
    <div className={`lux-mobile-portal-wrapper ${isOpen ? 'is-active' : ''}`}>
      {/* 1. Full-Screen Backdrop */}
      <div 
        className={`lux-mobile-backdrop ${isOpen ? 'open' : ''}`}
        aria-label="Close menu" 
        onClick={onClose} 
      />

      {/* 2. Slide-out Drawer */}
      <aside 
        className={`lux-mobile-panel ${isOpen ? 'open' : ''} ${isLight ? 'is-light' : 'is-dark'}`}
        role="dialog"
        aria-modal="true"
        aria-label="Navigation Menu"
      >
        {/* Drawer Header */}
        <div className="lux-mobile-panel-head">
          <Link href="/" onClick={onClose} aria-label="Magnevents Home" style={{ textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }}>
            <BrandMark size="sm" light={false} />
          </Link>
          <button
            type="button"
            className="lux-mobile-close"
            onClick={onClose}
            aria-label="Close menu"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Navigation Links & Options */}
        <nav className="lux-mobile-links-container">
          {NAV_LINKS.map(link => {
            const isCategory = link.label.toLowerCase() === 'artists';

            if (isCategory) {
              return (
                <div key={link.label} className="lux-mobile-category-block">
                  <button
                    type="button"
                    className={`lux-mobile-link ${expandedCategory ? 'is-active' : ''}`}
                    onClick={() => setExpandedCategory(!expandedCategory)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      background: 'transparent',
                      border: 'none',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      cursor: 'pointer',
                      outline: 'none',
                      WebkitTapHighlightColor: 'transparent'
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <span>🎭</span>
                      <span>{link.label}</span>
                      <span style={{ 
                        fontSize: '10px', 
                        padding: '2px 7px', 
                        borderRadius: '999px', 
                        background: 'rgba(232, 185, 67, 0.2)', 
                        color: 'var(--color-marigold, #E8B943)', 
                        fontWeight: '700' 
                      }}>
                        OPTIONS
                      </span>
                    </span>
                    <span style={{ fontSize: '11px', transition: 'transform 0.3s ease', transform: expandedCategory ? 'rotate(180deg)' : 'rotate(0deg)', opacity: 0.7 }}>
                      ▼
                    </span>
                  </button>

                  {expandedCategory && (
                    <div className="lux-mobile-submenu">
                      <Link
                        href="/artists"
                        onClick={onClose}
                        style={{
                          fontWeight: '800',
                          color: 'var(--color-marigold, #E8B943)',
                          borderBottom: '1px dashed rgba(232, 185, 67, 0.25)',
                          paddingBottom: '8px',
                          marginBottom: '4px',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <span>📑</span>
                        <span>All Artist Categories</span>
                      </Link>
                      {link.children?.map(child => {
                        const icon = ARTIST_CATEGORY_ICONS[child.label.toLowerCase()] || '🎵';
                        return (
                          <Link 
                            key={child.path} 
                            href={child.path} 
                            onClick={onClose}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                          >
                            <span>{icon}</span>
                            <span>{child.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <React.Fragment key={link.label}>
                <div>
                  <Link
                    href={link.label === 'Contact Us' ? '#' : link.path}
                    className={`lux-mobile-link ${isLinkActive(link.path) ? 'is-active' : ''}`}
                    onClick={(e) => {
                      if (link.label === 'Contact Us') {
                        e.preventDefault();
                        onOpenContactModal('contact');
                        onClose();
                      } else {
                        onClose();
                      }
                    }}
                  >
                    <span>{link.label}</span>
                  </Link>
                </div>
                {/* AI Search link right after Home in mobile menu */}
                {link.label.toLowerCase() === 'home' && (
                  <div>
                    <Link
                      href="/ai-search"
                      className={`lux-mobile-link ${isLinkActive('/ai-search') ? 'is-active' : ''}`}
                      onClick={onClose}
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <span style={{ fontSize: '16px' }}>✨</span>
                      <span>AI Artist Search</span>
                      <span style={{ 
                        fontSize: '11px', 
                        padding: '2px 8px', 
                        borderRadius: '999px', 
                        background: 'rgba(232, 185, 67, 0.2)', 
                        color: 'var(--color-marigold, #E8B943)',
                        fontWeight: '700'
                      }}>
                        NEW
                      </span>
                    </Link>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </nav>

        {/* Action CTAs & Artist Portal Access */}
        <div className="lux-mobile-actions" style={{ marginTop: 'auto', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
          <button
            onClick={() => {
              onOpenContactModal('booking');
              onClose();
            }}
            className="lux-mobile-cta primary"
            style={{
              background: 'linear-gradient(135deg, #E45F60, #C23B3C)',
              color: '#ffffff',
              fontWeight: '700',
              border: 'none',
              borderRadius: '12px',
              padding: '13px 20px',
              fontSize: '14.5px',
              letterSpacing: '0.02em',
              boxShadow: '0 8px 24px rgba(228, 95, 96, 0.35)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
          >
            <span>🪔</span>
            <span>Book Verified Artists</span>
          </button>

          <a
            href="http://localhost:3001/login"
            onClick={onClose}
            className="lux-mobile-cta secondary"
            style={{
              background: 'rgba(232, 185, 67, 0.12)',
              color: 'var(--color-marigold, #E8B943)',
              fontWeight: '700',
              border: '1px solid rgba(232, 185, 67, 0.4)',
              borderRadius: '12px',
              padding: '12px 20px',
              fontSize: '13.5px',
              textAlign: 'center',
              textDecoration: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              cursor: 'pointer'
            }}
          >
            <span>💎</span>
            <span>Artist Portal &amp; Bidding</span>
          </a>

          <button
            onClick={() => {
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('open-register-modal', { detail: { view: 'artist' } }));
              }
              onClose();
            }}
            className="lux-mobile-cta secondary"
            style={{
              background: 'rgba(41, 39, 42, 0.9)',
              color: 'var(--color-ivory, #F5F0E9)',
              fontWeight: '600',
              border: '1px solid rgba(216, 196, 183, 0.3)',
              borderRadius: '12px',
              padding: '11px 20px',
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Are you an Artist? Register
          </button>

          {showiOSGuide && (
            <div className="ios-install-guide-toast">
              <p>To install: Tap the share button <span style={{fontSize: '16px'}}>📤</span> in Safari & select <strong>&ldquo;Add to Home Screen&rdquo;</strong> <span style={{fontSize: '16px'}}>📲</span>!</p>
            </div>
          )}

          <div style={{ textAlign: 'center', marginTop: '12px', fontSize: '11px', color: '#8a8f98', letterSpacing: '0.05em' }}>
            Magnevents v3.0 • Verified Live Ops
          </div>
        </div>
      </aside>
    </div>
  );

  return createPortal(panelContent, document.body);
}
