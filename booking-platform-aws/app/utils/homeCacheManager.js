"use client";

import { useState, useEffect } from "react";
import homeFallback from "@/app/constants/homeFallback.json";

const STORAGE_KEY = "magnevents_home_cache_v1";
const CACHE_TTL_MS = 20 * 60 * 1000; // 20 minutes
const FETCH_TIMEOUT_MS = 2500;
let memoryCache = null;
let inflightPromise = null;

function readLocalStorage() {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.data) return parsed;
  } catch {
    // Ignore Safari Private Mode / corrupted JSON
  }
  return null;
}

function writeLocalStorage(data) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ data, timestamp: Date.now() })
    );
  } catch {
    // Ignore quota exceeded / privacy mode errors
  }
}

export function getHomeDataSync() {
  if (memoryCache) return memoryCache;

  const stored = readLocalStorage();
  if (stored?.data) {
    memoryCache = stored.data;
    return memoryCache;
  }

  memoryCache = homeFallback;
  return memoryCache;
}

async function syncHomeDataInBackground() {
  if (inflightPromise) return inflightPromise;

  const stored = readLocalStorage();
  const isFresh =
    stored?.timestamp && Date.now() - stored.timestamp < CACHE_TTL_MS;
  if (isFresh) return stored.data;

  inflightPromise = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);

    try {
      // Non-blocking background refresh; falls back to homeFallback on timeout/error
      const res = await fetch("/api/campaigns/active", {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const current = getHomeDataSync();
      writeLocalStorage(current);
      return current;
    } catch {
      const fallback = getHomeDataSync() || homeFallback;
      memoryCache = fallback;
      writeLocalStorage(fallback);
      return fallback;
    } finally {
      clearTimeout(timer);
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}

export function useCachedHomeData() {
  const [data, setData] = useState(() => getHomeDataSync());

  useEffect(() => {
    let mounted = true;
    syncHomeDataInBackground().then((fresh) => {
      if (mounted && fresh) {
        setData(fresh);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return data;
}
