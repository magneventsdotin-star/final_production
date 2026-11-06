-- ==============================================================================
-- Migration: Magnevents v3.0 — Artist Panel, Bidding Marketplace & Live Events
-- ==============================================================================

-- 1. Artist Profiles Extension (Linked to auth.users)
CREATE TABLE IF NOT EXISTS public.artist_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  auth_provider TEXT CHECK (auth_provider IN ('google','manual')),
  full_name TEXT NOT NULL,
  stage_name TEXT,
  email TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  date_of_birth DATE,
  gender TEXT,
  category TEXT NOT NULL,
  sub_categories TEXT[],
  genres TEXT[],
  languages TEXT[],
  experience_years INT,
  bio TEXT,
  city TEXT,
  state TEXT,
  travel_radius_km INT DEFAULT 50,
  base_price_min NUMERIC,
  base_price_max NUMERIC,
  portfolio_links JSONB DEFAULT '{}'::jsonb,
  aadhaar_url TEXT,  -- R2 private key/path
  pan_url TEXT,      -- R2 private key/path
  selfie_url TEXT,   -- R2 private key/path
  verification_status TEXT DEFAULT 'pending_verification'
    CHECK (verification_status IN ('pending_verification','changes_requested','verified','rejected','suspended')),
  verification_notes TEXT,
  is_available BOOLEAN DEFAULT true,
  rating NUMERIC DEFAULT 0,
  total_events_completed INT DEFAULT 0,
  available_days TEXT[] DEFAULT ARRAY['Friday','Saturday','Sunday'],
  blackout_dates DATE[] DEFAULT ARRAY[]::DATE[],
  bank_details JSONB DEFAULT '{}'::jsonb,
  notification_preferences JSONB DEFAULT '{"email": true, "sms": true, "whatsapp": true, "push": true}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_artist_profiles_status ON public.artist_profiles(verification_status);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_category ON public.artist_profiles(category);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_city ON public.artist_profiles(city);
CREATE INDEX IF NOT EXISTS idx_artist_profiles_user_id ON public.artist_profiles(user_id);

-- 2. Client Demands (Broadcasted Opportunities)
CREATE TABLE IF NOT EXISTS public.client_demands (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID,
  event_date DATE NOT NULL,
  event_type TEXT NOT NULL,
  city TEXT NOT NULL,
  venue TEXT,
  category_needed TEXT NOT NULL,
  budget_min NUMERIC,
  budget_max NUMERIC,
  client_requirements TEXT,
  bid_deadline TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'open' CHECK (status IN ('open','closed','assigned','cancelled')),
  assigned_artist_id UUID REFERENCES public.artist_profiles(id),
  assigned_bid_id UUID,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_demands_status ON public.client_demands(status);
CREATE INDEX IF NOT EXISTS idx_client_demands_date ON public.client_demands(event_date);
CREATE INDEX IF NOT EXISTS idx_client_demands_city ON public.client_demands(city);
CREATE INDEX IF NOT EXISTS idx_client_demands_category ON public.client_demands(category_needed);

-- 3. Artist Bids on Client Demands
CREATE TABLE IF NOT EXISTS public.artist_bids (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demand_id UUID REFERENCES public.client_demands(id) ON DELETE CASCADE,
  artist_id UUID REFERENCES public.artist_profiles(id) ON DELETE CASCADE,
  bid_amount NUMERIC NOT NULL,
  proposed_package TEXT,
  proposed_duration_minutes INT DEFAULT 120,
  message_to_client TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','won','lost','withdrawn')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(demand_id, artist_id)
);

CREATE INDEX IF NOT EXISTS idx_artist_bids_demand ON public.artist_bids(demand_id);
CREATE INDEX IF NOT EXISTS idx_artist_bids_artist ON public.artist_bids(artist_id);
CREATE INDEX IF NOT EXISTS idx_artist_bids_status ON public.artist_bids(status);

-- 4. Confirmed Events (Post-Assignment)
CREATE TABLE IF NOT EXISTS public.confirmed_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  demand_id UUID REFERENCES public.client_demands(id),
  booking_id UUID,
  artist_id UUID REFERENCES public.artist_profiles(id),
  event_date DATE,
  event_start_time TIMESTAMPTZ,
  event_end_time TIMESTAMPTZ,
  venue_address TEXT,
  venue_lat NUMERIC,
  venue_lng NUMERIC,
  agreed_amount NUMERIC,
  settlement_status TEXT DEFAULT 'pending'
    CHECK (settlement_status IN ('pending','approved','processed','failed')),
  settlement_notes TEXT,
  status TEXT DEFAULT 'scheduled'
    CHECK (status IN ('scheduled','artist_en_route','artist_reached','in_progress','completed','no_show','cancelled')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_confirmed_events_artist ON public.confirmed_events(artist_id);
CREATE INDEX IF NOT EXISTS idx_confirmed_events_status ON public.confirmed_events(status);
CREATE INDEX IF NOT EXISTS idx_confirmed_events_date ON public.confirmed_events(event_date);

-- 5. Live Location Tracking (High-frequency)
CREATE TABLE IF NOT EXISTS public.event_location_pings (
  id BIGSERIAL PRIMARY KEY,
  event_id UUID REFERENCES public.confirmed_events(id) ON DELETE CASCADE,
  artist_id UUID REFERENCES public.artist_profiles(id),
  ping_type TEXT CHECK (ping_type IN ('reached_venue','started_event','location_update','ended_event','en_route')),
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  accuracy_meters NUMERIC,
  photo_url TEXT,  -- R2 public for event proof
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pings_event_time ON public.event_location_pings(event_id, created_at DESC);

-- 6. Verification Audit Trail
CREATE TABLE IF NOT EXISTS public.artist_verification_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  artist_id UUID REFERENCES public.artist_profiles(id),
  admin_id UUID,
  old_status TEXT,
  new_status TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_audit_artist ON public.artist_verification_audit(artist_id);

-- RLS & Security
ALTER TABLE public.artist_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_demands ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_bids ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confirmed_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_location_pings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.artist_verification_audit ENABLE ROW LEVEL SECURITY;

-- Allow public read for verified profiles on the platform
DROP POLICY IF EXISTS "Public can view verified artist profiles" ON public.artist_profiles;
CREATE POLICY "Public can view verified artist profiles"
ON public.artist_profiles FOR SELECT
USING (verification_status = 'verified' OR auth.uid() = user_id);

-- Service role bypass
DROP POLICY IF EXISTS "Service role has full access to artist_profiles" ON public.artist_profiles;
CREATE POLICY "Service role has full access to artist_profiles"
ON public.artist_profiles FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to client_demands" ON public.client_demands;
CREATE POLICY "Service role has full access to client_demands"
ON public.client_demands FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to artist_bids" ON public.artist_bids;
CREATE POLICY "Service role has full access to artist_bids"
ON public.artist_bids FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to confirmed_events" ON public.confirmed_events;
CREATE POLICY "Service role has full access to confirmed_events"
ON public.confirmed_events FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to event_location_pings" ON public.event_location_pings;
CREATE POLICY "Service role has full access to event_location_pings"
ON public.event_location_pings FOR ALL TO service_role USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Service role has full access to artist_verification_audit" ON public.artist_verification_audit;
CREATE POLICY "Service role has full access to artist_verification_audit"
ON public.artist_verification_audit FOR ALL TO service_role USING (true) WITH CHECK (true);

