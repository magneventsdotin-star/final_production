"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArtistProfile } from '@database/marketplace-store';
import { marketplaceStore } from '@database/marketplace-api';
import { supabase } from '@database/connection/supabase-admin';

interface ArtistAuthContextType {
  artist: ArtistProfile | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithManual: (email: string, phone: string, name?: string) => Promise<{ needOnboarding: boolean; artist: ArtistProfile }>;
  switchDemoArtist: (artistId: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfileState: (updated: ArtistProfile) => void;
}

const ArtistAuthContext = createContext<ArtistAuthContextType>({} as any);

export function ArtistAuthProvider({ children }: { children: React.ReactNode }) {
  const [artist, setArtist] = useState<ArtistProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  const loadCurrentArtist = async () => {
    try {
      setLoading(true);
      // Check localStorage for active session
      const storedId = typeof window !== 'undefined' ? localStorage.getItem('magni5_active_artist_id') : null;
      
      if (storedId) {
        const found = await marketplaceStore.getArtistById(storedId);
        if (found) {
          setArtist(found);
          setLoading(false);
          return;
        }
      }

      // Default to demo verified artist (DJ Arjun) if nothing is selected yet
      const defaultArtist = await marketplaceStore.getArtistById('artist-001');
      if (defaultArtist) {
        setArtist(defaultArtist);
        if (typeof window !== 'undefined') {
          localStorage.setItem('magni5_active_artist_id', defaultArtist.id);
        }
      }
    } catch (e) {
      console.error('Error loading artist profile', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCurrentArtist();
  }, []);

  const loginWithGoogle = async () => {
    try {
      if (supabase && (supabase.auth as any).signInWithOAuth) {
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${window.location.origin}/auth/callback`
          }
        });
      } else {
        // Fallback simulated OAuth
        const mockGoogleProfile = await marketplaceStore.saveArtistProfile({
          email: 'google.artist@example.com',
          full_name: 'Google Artist Demo',
          auth_provider: 'google',
          verification_status: 'pending_verification'
        });
        setArtist(mockGoogleProfile);
        localStorage.setItem('magni5_active_artist_id', mockGoogleProfile.id);
        router.push('/onboard/complete-profile');
      }
    } catch (e) {
      console.error('Google login error', e);
    }
  };

  const loginWithManual = async (email: string, phone: string, name?: string) => {
    // Check if artist already exists
    const artists = await marketplaceStore.getArtists();
    let existing = artists.find(a => a.email.toLowerCase() === email.toLowerCase() || a.phone === phone);

    if (existing) {
      setArtist(existing);
      localStorage.setItem('magni5_active_artist_id', existing.id);
      return { needOnboarding: existing.verification_status === 'pending_verification' && !existing.category, artist: existing };
    }

    // New artist
    const newArtist = await marketplaceStore.saveArtistProfile({
      email,
      phone,
      full_name: name || 'New Artist',
      auth_provider: 'manual',
      verification_status: 'pending_verification'
    });

    setArtist(newArtist);
    localStorage.setItem('magni5_active_artist_id', newArtist.id);
    return { needOnboarding: true, artist: newArtist };
  };

  const switchDemoArtist = async (artistId: string) => {
    setLoading(true);
    const found = await marketplaceStore.getArtistById(artistId);
    if (found) {
      setArtist(found);
      localStorage.setItem('magni5_active_artist_id', found.id);
    }
    setLoading(false);
  };

  const logout = async () => {
    if (supabase && supabase.auth) {
      try { await supabase.auth.signOut(); } catch (e) {}
    }
    setArtist(null);
    localStorage.removeItem('magni5_active_artist_id');
    router.push('/login');
  };

  const refreshProfile = async () => {
    if (artist?.id) {
      const refreshed = await marketplaceStore.getArtistById(artist.id);
      if (refreshed) setArtist(refreshed);
    }
  };

  const updateProfileState = (updated: ArtistProfile) => {
    setArtist(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('magni5_active_artist_id', updated.id);
    }
  };

  return (
    <ArtistAuthContext.Provider
      value={{
        artist,
        loading,
        loginWithGoogle,
        loginWithManual,
        switchDemoArtist,
        logout,
        refreshProfile,
        updateProfileState
      }}
    >
      {children}
    </ArtistAuthContext.Provider>
  );
}

export function useArtistAuth() {
  return useContext(ArtistAuthContext);
}

