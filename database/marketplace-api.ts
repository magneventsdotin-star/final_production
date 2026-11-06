import {
  ArtistProfile,
  ClientDemand,
  ArtistBid,
  ConfirmedEvent,
  EventLocationPing,
  VerificationAudit,
  INITIAL_ARTIST_PROFILES,
  INITIAL_CLIENT_DEMANDS,
  INITIAL_ARTIST_BIDS,
  INITIAL_CONFIRMED_EVENTS,
  INITIAL_LOCATION_PINGS,
  INITIAL_AUDIT_LOGS
} from './marketplace-store';
import { supabase } from './connection/supabase-admin';

// In-memory runtime cache for development/demo and offline resilience
class MarketplaceStore {
  private artists: ArtistProfile[] = [...INITIAL_ARTIST_PROFILES];
  private demands: ClientDemand[] = [...INITIAL_CLIENT_DEMANDS];
  private bids: ArtistBid[] = [...INITIAL_ARTIST_BIDS];
  private events: ConfirmedEvent[] = [...INITIAL_CONFIRMED_EVENTS];
  private pings: EventLocationPing[] = [...INITIAL_LOCATION_PINGS];
  private audits: VerificationAudit[] = [...INITIAL_AUDIT_LOGS];

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const storedArtists = localStorage.getItem('magni5_artists');
        if (storedArtists) this.artists = JSON.parse(storedArtists);

        const storedDemands = localStorage.getItem('magni5_demands');
        if (storedDemands) this.demands = JSON.parse(storedDemands);

        const storedBids = localStorage.getItem('magni5_bids');
        if (storedBids) this.bids = JSON.parse(storedBids);

        const storedEvents = localStorage.getItem('magni5_events');
        if (storedEvents) this.events = JSON.parse(storedEvents);

        const storedPings = localStorage.getItem('magni5_pings');
        if (storedPings) this.pings = JSON.parse(storedPings);

        const storedAudits = localStorage.getItem('magni5_audits');
        if (storedAudits) this.audits = JSON.parse(storedAudits);
      } catch (e) {
        console.warn('Could not read from localStorage', e);
      }
    }
  }

  private saveToStorage() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem('magni5_artists', JSON.stringify(this.artists));
        localStorage.setItem('magni5_demands', JSON.stringify(this.demands));
        localStorage.setItem('magni5_bids', JSON.stringify(this.bids));
        localStorage.setItem('magni5_events', JSON.stringify(this.events));
        localStorage.setItem('magni5_pings', JSON.stringify(this.pings));
        localStorage.setItem('magni5_audits', JSON.stringify(this.audits));
      } catch (e) {
        console.warn('Could not save to localStorage', e);
      }
    }
  }

  // ARTISTS
  async getArtists(filter?: { status?: string; category?: string; search?: string }): Promise<ArtistProfile[]> {
    try {
      if (supabase && (supabase as any).from) {
        let q = (supabase.from('artist_profiles') as any).select('*');
        if (filter?.status && filter.status !== 'all') q = q.eq('verification_status', filter.status);
        if (filter?.category && filter.category !== 'all') q = q.eq('category', filter.category);
        const { data, error } = await q;
        if (!error && data && data.length > 0) {
          return data;
        }
      }
    } catch (e) {
      // fallback
    }

    let results = [...this.artists];
    if (filter?.status && filter.status !== 'all') {
      results = results.filter(a => a.verification_status === filter.status);
    }
    if (filter?.category && filter.category !== 'all') {
      results = results.filter(a => a.category.toLowerCase() === filter.category?.toLowerCase());
    }
    if (filter?.search) {
      const s = filter.search.toLowerCase();
      results = results.filter(a =>
        a.full_name.toLowerCase().includes(s) ||
        (a.stage_name && a.stage_name.toLowerCase().includes(s)) ||
        (a.city && a.city.toLowerCase().includes(s)) ||
        a.email.toLowerCase().includes(s)
      );
    }
    return results;
  }

  async getArtistById(id: string): Promise<ArtistProfile | null> {
    try {
      if (supabase && (supabase as any).from) {
        const { data, error } = await (supabase.from('artist_profiles') as any)
          .select('*')
          .or(`id.eq.${id},user_id.eq.${id}`)
          .single();
        if (!error && data) return data;
      }
    } catch (e) {}

    return this.artists.find(a => a.id === id || a.user_id === id) || null;
  }

  async saveArtistProfile(profile: Partial<ArtistProfile> & { email: string }): Promise<ArtistProfile> {
    let existingIndex = this.artists.findIndex(
      a => a.id === profile.id || a.email === profile.email || (profile.user_id && a.user_id === profile.user_id)
    );

    let updated: ArtistProfile;
    if (existingIndex >= 0) {
      updated = {
        ...this.artists[existingIndex],
        ...profile,
        updated_at: new Date().toISOString()
      };
      this.artists[existingIndex] = updated;
    } else {
      updated = {
        id: profile.id || `artist-${Date.now()}`,
        user_id: profile.user_id || `usr-${Date.now()}`,
        auth_provider: profile.auth_provider || 'manual',
        full_name: profile.full_name || 'New Artist',
        stage_name: profile.stage_name || profile.full_name || 'Artist',
        email: profile.email,
        phone: profile.phone || '',
        category: profile.category || 'Singer',
        sub_categories: profile.sub_categories || [],
        genres: profile.genres || [],
        languages: profile.languages || [],
        experience_years: profile.experience_years || 1,
        bio: profile.bio || '',
        city: profile.city || '',
        state: profile.state || '',
        travel_radius_km: profile.travel_radius_km || 50,
        base_price_min: profile.base_price_min || 25000,
        base_price_max: profile.base_price_max || 75000,
        portfolio_links: profile.portfolio_links || { media: [], reels: [] },
        verification_status: profile.verification_status || 'pending_verification',
        verification_notes: profile.verification_notes || 'Submission received. Verification underway.',
        is_available: true,
        rating: 5.0,
        total_events_completed: 0,
        available_days: profile.available_days || ['Friday', 'Saturday', 'Sunday'],
        blackout_dates: profile.blackout_dates || [],
        bank_details: profile.bank_details || {},
        notification_preferences: profile.notification_preferences || { email: true, sms: true, whatsapp: true, push: true },
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      this.artists.unshift(updated);
    }

    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('artist_profiles') as any).upsert([updated]);
      }
    } catch (e) {}

    return updated;
  }

  async updateVerificationStatus(
    artistId: string,
    status: 'verified' | 'changes_requested' | 'rejected',
    notes: string,
    adminName = 'Admin'
  ): Promise<ArtistProfile | null> {
    const artist = await this.getArtistById(artistId);
    if (!artist) return null;

    const oldStatus = artist.verification_status;
    artist.verification_status = status;
    artist.verification_notes = notes;
    artist.updated_at = new Date().toISOString();

    const audit: VerificationAudit = {
      id: `aud-${Date.now()}`,
      artist_id: artist.id,
      admin_name: adminName,
      old_status: oldStatus,
      new_status: status,
      notes,
      created_at: new Date().toISOString()
    };
    this.audits.unshift(audit);

    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('artist_profiles') as any).update({
          verification_status: status,
          verification_notes: notes,
          updated_at: new Date().toISOString()
        }).eq('id', artist.id);

        await (supabase.from('artist_verification_audit') as any).insert([{
          artist_id: artist.id,
          old_status: oldStatus,
          new_status: status,
          notes
        }]);
      }
    } catch (e) {}

    return artist;
  }

  // DEMANDS
  async getClientDemands(filter?: { status?: string; city?: string; category?: string }): Promise<ClientDemand[]> {
    let results = [...this.demands];
    if (filter?.status && filter.status !== 'all') {
      results = results.filter(d => d.status === filter.status);
    }
    if (filter?.category && filter.category !== 'all') {
      results = results.filter(d => d.category_needed.toLowerCase() === filter.category?.toLowerCase());
    }
    if (filter?.city && filter.city !== 'all') {
      results = results.filter(d => d.city.toLowerCase() === filter.city?.toLowerCase());
    }
    return results;
  }

  async getDemandById(id: string): Promise<ClientDemand | null> {
    return this.demands.find(d => d.id === id) || null;
  }

  async createClientDemand(demand: Partial<ClientDemand>): Promise<ClientDemand> {
    const newDemand: ClientDemand = {
      id: `demand-${Date.now()}`,
      booking_id: demand.booking_id,
      event_date: demand.event_date || new Date().toISOString().split('T')[0],
      event_type: demand.event_type || 'Private Event',
      city: demand.city || 'Delhi',
      venue: demand.venue || 'Venue TBD',
      category_needed: demand.category_needed || 'Singer',
      budget_min: demand.budget_min || 50000,
      budget_max: demand.budget_max || 100000,
      client_requirements: demand.client_requirements || 'Standard high-energy performance',
      bid_deadline: demand.bid_deadline || new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
      status: 'open',
      client_name: demand.client_name || 'Client',
      client_phone: demand.client_phone || '',
      client_email: demand.client_email || '',
      created_at: new Date().toISOString()
    };
    this.demands.unshift(newDemand);
    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('client_demands') as any).insert([newDemand]);
      }
    } catch (e) {}

    return newDemand;
  }

  // BIDS
  async getBidsForDemand(demandId: string): Promise<ArtistBid[]> {
    return this.bids.filter(b => b.demand_id === demandId);
  }

  async getBidsForArtist(artistId: string): Promise<ArtistBid[]> {
    return this.bids.filter(b => b.artist_id === artistId);
  }

  async placeBid(bidData: {
    demand_id: string;
    artist_id: string;
    bid_amount: number;
    proposed_package: string;
    proposed_duration_minutes: number;
    message_to_client: string;
  }): Promise<ArtistBid> {
    const artist = await this.getArtistById(bidData.artist_id);
    const existingIndex = this.bids.findIndex(
      b => b.demand_id === bidData.demand_id && b.artist_id === bidData.artist_id
    );

    const bid: ArtistBid = {
      id: existingIndex >= 0 ? this.bids[existingIndex].id : `bid-${Date.now()}`,
      ...bidData,
      status: 'pending',
      created_at: new Date().toISOString(),
      artist_name: artist?.stage_name || artist?.full_name || 'Verified Artist',
      artist_rating: artist?.rating || 4.9,
      artist_photo: artist?.portfolio_links?.media?.[0] || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800',
      artist_city: artist?.city || ''
    };

    if (existingIndex >= 0) {
      this.bids[existingIndex] = bid;
    } else {
      this.bids.unshift(bid);
    }
    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('artist_bids') as any).upsert([bid]);
      }
    } catch (e) {}

    return bid;
  }

  async assignWinner(demandId: string, bidId: string): Promise<{ event: ConfirmedEvent; demand: ClientDemand }> {
    const demand = this.demands.find(d => d.id === demandId);
    if (!demand) throw new Error('Demand not found');

    const winningBid = this.bids.find(b => b.id === bidId);
    if (!winningBid) throw new Error('Bid not found');

    const artist = await this.getArtistById(winningBid.artist_id);

    // Update bids
    this.bids.forEach(b => {
      if (b.demand_id === demandId) {
        b.status = b.id === bidId ? 'won' : 'lost';
      }
    });

    // Update demand
    demand.status = 'assigned';
    demand.assigned_artist_id = winningBid.artist_id;
    demand.assigned_bid_id = winningBid.id;

    // Create confirmed event
    const platformFee = Math.round(winningBid.bid_amount * 0.15);
    const netPayout = winningBid.bid_amount - platformFee;

    const event: ConfirmedEvent = {
      id: `evt-${Date.now()}`,
      demand_id: demand.id,
      booking_id: demand.booking_id,
      artist_id: winningBid.artist_id,
      artist_name: artist?.stage_name || artist?.full_name || 'Assigned Artist',
      artist_phone: artist?.phone,
      event_title: `${demand.event_type} (${demand.city})`,
      event_date: demand.event_date,
      event_start_time: `${demand.event_date}T19:00:00+05:30`,
      event_end_time: `${demand.event_date}T23:30:00+05:30`,
      venue_address: demand.venue || `${demand.city} Grand Venue`,
      venue_lat: demand.city.toLowerCase().includes('mumbai') ? 19.0760 : (demand.city.toLowerCase().includes('delhi') ? 28.6139 : 26.9124),
      venue_lng: demand.city.toLowerCase().includes('mumbai') ? 72.8777 : (demand.city.toLowerCase().includes('delhi') ? 77.2090 : 75.7873),
      agreed_amount: winningBid.bid_amount,
      platform_fee: platformFee,
      net_payout: netPayout,
      settlement_status: 'pending',
      status: 'scheduled',
      created_at: new Date().toISOString()
    };

    this.events.unshift(event);
    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('client_demands') as any).update({
          status: 'assigned',
          assigned_artist_id: winningBid.artist_id,
          assigned_bid_id: winningBid.id
        }).eq('id', demandId);

        await (supabase.from('artist_bids') as any).update({ status: 'won' }).eq('id', bidId);
        await (supabase.from('artist_bids') as any).update({ status: 'lost' }).eq('demand_id', demandId).neq('id', bidId);
        await (supabase.from('confirmed_events') as any).insert([event]);
      }
    } catch (e) {}

    return { event, demand };
  }

  // EVENTS & LIVE TRACKING
  async getConfirmedEvents(artistId?: string): Promise<ConfirmedEvent[]> {
    if (artistId) {
      return this.events.filter(e => e.artist_id === artistId);
    }
    return this.events;
  }

  async getEventById(id: string): Promise<ConfirmedEvent | null> {
    return this.events.find(e => e.id === id) || null;
  }

  async recordLocationPing(ping: {
    event_id: string;
    artist_id: string;
    ping_type: 'en_route' | 'reached_venue' | 'started_event' | 'location_update' | 'ended_event';
    latitude: number;
    longitude: number;
    accuracy_meters: number;
    photo_url?: string;
    notes?: string;
  }): Promise<EventLocationPing> {
    const newPing: EventLocationPing = {
      id: Date.now(),
      ...ping,
      created_at: new Date().toISOString()
    };
    this.pings.unshift(newPing);

    // Update event status
    const event = this.events.find(e => e.id === ping.event_id);
    if (event) {
      if (ping.ping_type === 'en_route') event.status = 'artist_en_route';
      else if (ping.ping_type === 'reached_venue') event.status = 'artist_reached';
      else if (ping.ping_type === 'started_event') event.status = 'in_progress';
      else if (ping.ping_type === 'ended_event') event.status = 'completed';

      event.latest_ping = {
        latitude: ping.latitude,
        longitude: ping.longitude,
        accuracy_meters: ping.accuracy_meters,
        ping_type: ping.ping_type,
        photo_url: ping.photo_url,
        updated_at: new Date().toISOString()
      };
    }

    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('event_location_pings') as any).insert([newPing]);
        if (event) {
          await (supabase.from('confirmed_events') as any).update({
            status: event.status
          }).eq('id', event.id);
        }
      }
    } catch (e) {}

    return newPing;
  }

  // PAYOUTS
  async approveSettlement(eventId: string, notes?: string): Promise<ConfirmedEvent | null> {
    const event = this.events.find(e => e.id === eventId);
    if (!event) return null;

    event.settlement_status = 'approved';
    event.settlement_notes = notes || `Settlement approved by Admin at ${new Date().toLocaleString()}. Ready for Razorpay Payouts batch.`;

    this.saveToStorage();

    try {
      if (supabase && (supabase as any).from) {
        await (supabase.from('confirmed_events') as any).update({
          settlement_status: 'approved',
          settlement_notes: event.settlement_notes
        }).eq('id', eventId);
      }
    } catch (e) {}

    return event;
  }

  // AUDITS
  async getAuditsForArtist(artistId: string): Promise<VerificationAudit[]> {
    return this.audits.filter(a => a.artist_id === artistId);
  }
}

export const marketplaceStore = new MarketplaceStore();

