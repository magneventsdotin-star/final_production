'use client';

import React, { useState, useEffect } from 'react';
import CoupleOfferForm from './CoupleOfferForm';

export default function CoupleOfferModal() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    window.addEventListener('open-couple-offer', handleOpen);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('open-couple-offer', handleOpen);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Feb Special Couple Offer"
      onClick={() => setIsOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        backgroundColor: 'rgba(255, 194, 214, 0.75)',
        backgroundImage: `radial-gradient(circle at 20% 20%, rgba(255, 133, 173, 0.45) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(236, 72, 153, 0.35) 0%, transparent 50%), url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M40 58 C40 58 18 43 18 28 C18 20 24 15 31 15 C35 15 38 17 40 20 C42 17 45 15 49 15 C56 15 62 20 62 28 C62 43 40 58 40 58 Z' fill='%23ec4899' fill-opacity='0.14'/%3E%3C/svg%3E")`,
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        overscrollBehavior: 'contain',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ position: 'relative', width: '100%', maxWidth: '420px' }}
      >
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          aria-label="Close couple offer modal"
          style={{
            position: 'absolute',
            top: '12px',
            right: '12px',
            zIndex: 2,
            width: '30px',
            height: '30px',
            borderRadius: '999px',
            border: '1px solid rgba(245, 240, 233, 0.25)',
            background: 'rgba(20, 13, 15, 0.9)',
            color: '#F5F0E9',
            fontSize: '15px',
            lineHeight: 1,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ✕
        </button>
        <CoupleOfferForm />
      </div>
    </div>
  );
}
