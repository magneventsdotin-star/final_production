export interface ArtistProfile {
  id: string;
  user_id: string;
  auth_provider: 'google' | 'manual';
  full_name: string;
  stage_name: string;
  email: string;
  phone: string;
  date_of_birth?: string;
  gender?: string;
  category: string;
  sub_categories: string[];
  genres: string[];
  languages: string[];
  experience_years: number;
  bio: string;
  city: string;
  state: string;
  travel_radius_km: number;
  base_price_min: number;
  base_price_max: number;
  portfolio_links: {
    youtube?: string;
    instagram?: string;
    spotify?: string;
    media?: string[];
    reels?: string[];
  };
  aadhaar_url?: string;
  pan_url?: string;
  selfie_url?: string;
  verification_status: 'pending_verification' | 'changes_requested' | 'verified' | 'rejected' | 'suspended';
  verification_notes?: string;
  is_available: boolean;
  rating: number;
  total_events_completed: number;
  available_days?: string[];
  blackout_dates?: string[];
  bank_details?: {
    account_number?: string;
    ifsc?: string;
    beneficiary_name?: string;
    bank_name?: string;
    upi_id?: string;
  };
  notification_preferences?: {
    email: boolean;
    sms: boolean;
    whatsapp: boolean;
    push: boolean;
  };
  created_at: string;
  updated_at: string;
}

export interface ClientDemand {
  id: string;
  booking_id?: string;
  event_date: string;
  event_type: string;
  city: string;
  venue: string;
  category_needed: string;
  budget_min: number;
  budget_max: number;
  client_requirements: string;
  bid_deadline: string;
  status: 'open' | 'closed' | 'assigned' | 'cancelled';
  assigned_artist_id?: string;
  assigned_bid_id?: string;
  created_by?: string;
  created_at: string;
  client_name?: string;
  client_phone?: string;
  client_email?: string;
}

export interface ArtistBid {
  id: string;
  demand_id: string;
  artist_id: string;
  bid_amount: number;
  proposed_package: string;
  proposed_duration_minutes: number;
  message_to_client: string;
  status: 'pending' | 'won' | 'lost' | 'withdrawn';
  created_at: string;
  artist_name?: string;
  artist_rating?: number;
  artist_photo?: string;
  artist_city?: string;
}

export interface ConfirmedEvent {
  id: string;
  demand_id?: string;
  booking_id?: string;
  artist_id: string;
  artist_name: string;
  artist_phone?: string;
  event_title: string;
  event_date: string;
  event_start_time: string;
  event_end_time: string;
  venue_address: string;
  venue_lat: number;
  venue_lng: number;
  agreed_amount: number;
  platform_fee: number;
  net_payout: number;
  settlement_status: 'pending' | 'approved' | 'processed' | 'failed';
  settlement_notes?: string;
  status: 'scheduled' | 'artist_en_route' | 'artist_reached' | 'in_progress' | 'completed' | 'no_show' | 'cancelled';
  latest_ping?: {
    latitude: number;
    longitude: number;
    accuracy_meters: number;
    ping_type: string;
    photo_url?: string;
    updated_at: string;
  };
  created_at: string;
}

export interface EventLocationPing {
  id: number | string;
  event_id: string;
  artist_id: string;
  ping_type: 'en_route' | 'reached_venue' | 'started_event' | 'location_update' | 'ended_event';
  latitude: number;
  longitude: number;
  accuracy_meters: number;
  photo_url?: string;
  notes?: string;
  created_at: string;
}

export interface VerificationAudit {
  id: string;
  artist_id: string;
  admin_id?: string;
  admin_name?: string;
  old_status: string;
  new_status: string;
  notes?: string;
  created_at: string;
}

export const INITIAL_ARTIST_PROFILES: ArtistProfile[] = [
  {
    id: 'artist-001',
    user_id: 'usr-dj-arjun',
    auth_provider: 'google',
    full_name: 'Arjun Mehra',
    stage_name: 'DJ Arjun (Zenith Beats)',
    email: 'arjun.beats@example.com',
    phone: '9876543210',
    date_of_birth: '1995-04-12',
    gender: 'Male',
    category: 'DJ',
    sub_categories: ['Bollywood EDM', 'Commercial House', 'Punjabi Club'],
    genres: ['EDM', 'Bollywood', 'Bhangra', 'Tech House'],
    languages: ['Hindi', 'English', 'Punjabi'],
    experience_years: 7,
    bio: 'Premier club & destination wedding DJ with 350+ luxury gigs across Goa, Udaipur, Dubai & Mumbai. High energy interactive crowd work with live percussion integration.',
    city: 'Mumbai',
    state: 'Maharashtra',
    travel_radius_km: 500,
    base_price_min: 75000,
    base_price_max: 180000,
    portfolio_links: {
      youtube: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
      instagram: 'https://instagram.com/djarjun_official',
      spotify: 'https://open.spotify.com/artist/zenithbeats',
      media: [
        'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1514525253361-bee8a19740c1?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=800'
      ],
      reels: [
        'https://pub-1802bb19214743ffa99aa227f25e7ede.r2.dev/assets/sample-reel-1.mp4'
      ]
    },
    aadhaar_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600',
    pan_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600',
    selfie_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=600',
    verification_status: 'verified',
    verification_notes: 'All documents verified against NSDL PAN & UIDAI Aadhaar registry. Identity matched with 98.4% selfie confidence.',
    is_available: true,
    rating: 4.9,
    total_events_completed: 42,
    available_days: ['Friday', 'Saturday', 'Sunday', 'Wednesday'],
    blackout_dates: ['2026-12-31', '2026-11-20'],
    bank_details: {
      account_number: '918273645019',
      ifsc: 'HDFC0001234',
      beneficiary_name: 'Arjun Mehra',
      bank_name: 'HDFC Bank',
      upi_id: 'arjun.mehra@okhdfcbank'
    },
    notification_preferences: { email: true, sms: true, whatsapp: true, push: true },
    created_at: '2026-09-15T10:00:00Z',
    updated_at: '2026-10-01T14:30:00Z'
  },
  {
    id: 'artist-002',
    user_id: 'usr-priya-sharma',
    auth_provider: 'manual',
    full_name: 'Priya Sharma',
    stage_name: 'Priya Sharma Live',
    email: 'priya.sufisoul@example.com',
    phone: '9811223344',
    date_of_birth: '1998-08-22',
    gender: 'Female',
    category: 'Singer',
    sub_categories: ['Sufi', 'Semi-Classical', 'Acoustic Bollywood'],
    genres: ['Sufi', 'Romantic Bollywood', 'Ghazal', 'Indie Pop'],
    languages: ['Hindi', 'Urdu', 'English'],
    experience_years: 5,
    bio: 'Soulful playback and live vocalist trained in Kirana Gharana. Specialized in Royal Palace Weddings, Sangeet galas, and intimate unplugged VIP cocktail soirees.',
    city: 'Jaipur',
    state: 'Rajasthan',
    travel_radius_km: 300,
    base_price_min: 50000,
    base_price_max: 120000,
    portfolio_links: {
      youtube: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
      instagram: 'https://instagram.com/priyasharmalive',
      spotify: 'https://open.spotify.com/artist/priyasharma',
      media: [
        'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?auto=format&fit=crop&q=80&w=800'
      ],
      reels: []
    },
    aadhaar_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600',
    pan_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600',
    selfie_url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600',
    verification_status: 'pending_verification',
    verification_notes: 'Recently submitted KYC documents. Pending admin review.',
    is_available: true,
    rating: 4.8,
    total_events_completed: 18,
    available_days: ['Thursday', 'Friday', 'Saturday', 'Sunday'],
    blackout_dates: [],
    bank_details: {
      account_number: '102938475610',
      ifsc: 'ICIC0000456',
      beneficiary_name: 'Priya Sharma',
      bank_name: 'ICICI Bank',
      upi_id: 'priya@icici'
    },
    notification_preferences: { email: true, sms: true, whatsapp: true, push: true },
    created_at: '2026-11-05T09:12:00Z',
    updated_at: '2026-11-05T09:12:00Z'
  },
  {
    id: 'artist-003',
    user_id: 'usr-kabir-groove',
    auth_provider: 'manual',
    full_name: 'Kabir Sen',
    stage_name: 'The Kabir Sen Collective',
    email: 'kabir.collective@example.com',
    phone: '9988776655',
    date_of_birth: '1992-11-03',
    gender: 'Male',
    category: 'Band',
    sub_categories: ['Indie Rock', 'Fusion Folk', 'Bollywood Covers'],
    genres: ['Pop Rock', 'Folk Fusion', 'Sufi Rock'],
    languages: ['Hindi', 'English', 'Bengali'],
    experience_years: 9,
    bio: '5-piece live powerhouse band with saxophone, dual guitars and tribal percussions. Headliners at college fests, corporate mega-summits, and big fat Indian weddings.',
    city: 'Delhi',
    state: 'Delhi',
    travel_radius_km: 800,
    base_price_min: 150000,
    base_price_max: 350000,
    portfolio_links: {
      youtube: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
      instagram: 'https://instagram.com/kabirsen_collective',
      media: [
        'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&q=80&w=800',
        'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&q=80&w=800'
      ]
    },
    aadhaar_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600',
    pan_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600',
    selfie_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=600',
    verification_status: 'changes_requested',
    verification_notes: 'PAN card upload was blurred at bottom-left corner. Please re-upload a crisp photo of your PAN card.',
    is_available: true,
    rating: 4.7,
    total_events_completed: 31,
    available_days: ['Friday', 'Saturday', 'Sunday'],
    bank_details: {
      account_number: '554433221100',
      ifsc: 'SBIN0001890',
      beneficiary_name: 'Kabir Sen',
      bank_name: 'State Bank of India',
      upi_id: 'kabircollective@sbi'
    },
    created_at: '2026-10-28T14:20:00Z',
    updated_at: '2026-11-02T11:45:00Z'
  },
  {
    id: 'artist-004',
    user_id: 'usr-rohan-laughter',
    auth_provider: 'google',
    full_name: 'Rohan Joshi V',
    stage_name: 'Rohan J. Unfiltered',
    email: 'rohan.jokes@example.com',
    phone: '9765432109',
    date_of_birth: '1994-06-19',
    gender: 'Male',
    category: 'Comedian',
    sub_categories: ['Standup Comedy', 'Corporate Humor', 'Roast Host'],
    genres: ['Observational', 'Corporate Life', 'Dating & Marriage'],
    languages: ['English', 'Hindi'],
    experience_years: 6,
    bio: 'Clean & high-engagement stand-up comic with 200+ shows for Fortune 500 summits and private elite celebrations. Known for witty crowd work and zero awkward pauses.',
    city: 'Bengaluru',
    state: 'Karnataka',
    travel_radius_km: 1000,
    base_price_min: 60000,
    base_price_max: 150000,
    portfolio_links: {
      youtube: 'https://youtube.com/watch?v=dQw4w9WgXcQ',
      instagram: 'https://instagram.com/rohanjcomedy',
      media: [
        'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&q=80&w=800'
      ]
    },
    aadhaar_url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=600',
    pan_url: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&q=80&w=600',
    selfie_url: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&q=80&w=600',
    verification_status: 'verified',
    verification_notes: 'Verified by Senior Admin. Background verified.',
    is_available: true,
    rating: 5.0,
    total_events_completed: 27,
    created_at: '2026-08-10T12:00:00Z',
    updated_at: '2026-09-01T10:00:00Z'
  }
];

export const INITIAL_CLIENT_DEMANDS: ClientDemand[] = [
  {
    id: 'demand-001',
    booking_id: 'bkg-delhi-sangeet',
    event_date: '2026-11-28',
    event_type: 'Grand Sangeet Night & Afterparty',
    city: 'Delhi',
    venue: 'The Leela Palace, Chanakyapuri, New Delhi',
    category_needed: 'DJ',
    budget_min: 90000,
    budget_max: 150000,
    client_requirements: 'Need energetic Bollywood + Punjabi DJ for 4-hour performance. Live console + visuals sync required. High profile guest list of 450 guests.',
    bid_deadline: '2026-11-15T23:59:59Z',
    status: 'open',
    client_name: 'Vikramaditya Singhania',
    client_phone: '+91 98101 23456',
    client_email: 'vikram.singhania@example.com',
    created_at: '2026-11-04T12:00:00Z'
  },
  {
    id: 'demand-002',
    booking_id: 'bkg-udaipur-palace',
    event_date: '2026-12-05',
    event_type: 'Royal Lakeside Cocktail Reception',
    city: 'Udaipur',
    venue: 'Taj Lake Palace / Jagmandir Island, Udaipur',
    category_needed: 'Singer',
    budget_min: 75000,
    budget_max: 130000,
    client_requirements: 'Soulful Sufi / Semi-classical acoustic vocalist with keyboardist/flutist accompaniment for 2.5 hours sunset cocktail session. Royal heritage theme.',
    bid_deadline: '2026-11-18T18:00:00Z',
    status: 'open',
    client_name: 'Sunaina & Rajeev Oberoi',
    client_phone: '+91 99202 34567',
    client_email: 'oberoi.weddings@example.com',
    created_at: '2026-11-05T14:30:00Z'
  },
  {
    id: 'demand-003',
    booking_id: 'bkg-mumbai-corp',
    event_date: '2026-11-22',
    event_type: 'Annual Tech Leaders Gala & Awards',
    city: 'Mumbai',
    venue: 'Jio World Convention Centre, BKC, Mumbai',
    category_needed: 'Band',
    budget_min: 180000,
    budget_max: 300000,
    client_requirements: 'Dynamic 4-5 member live band performing contemporary fusion rock and energetic retro covers. Stage audio provided by venue.',
    bid_deadline: '2026-11-12T12:00:00Z',
    status: 'assigned',
    assigned_artist_id: 'artist-001',
    assigned_bid_id: 'bid-001',
    client_name: 'Ananya Deshmukh (VP Events, Nexus Global)',
    client_phone: '+91 98200 87654',
    client_email: 'ananya.deshmukh@nexusglobal.com',
    created_at: '2026-11-01T10:00:00Z'
  },
  {
    id: 'demand-004',
    booking_id: 'bkg-bengaluru-summit',
    event_date: '2026-12-15',
    event_type: 'Corporate Year-End Comedy Dinner',
    city: 'Bengaluru',
    venue: 'Four Seasons Hotel, Embassy ONE, Bengaluru',
    category_needed: 'Comedian',
    budget_min: 70000,
    budget_max: 120000,
    client_requirements: '45-minute standup comedy set tailored for executive audience in tech/fintech. Clean corporate humor.',
    bid_deadline: '2026-11-25T18:00:00Z',
    status: 'open',
    client_name: 'Ritesh Bhasin',
    client_phone: '+91 98450 11223',
    client_email: 'ritesh.bhasin@fintechlead.io',
    created_at: '2026-11-06T11:00:00Z'
  }
];

export const INITIAL_ARTIST_BIDS: ArtistBid[] = [
  {
    id: 'bid-001',
    demand_id: 'demand-003',
    artist_id: 'artist-001',
    bid_amount: 195000,
    proposed_package: 'Live 4-hour High Octane DJ Set + Wireless Audio Feed + Pioneer CDJ-3000 Setup',
    proposed_duration_minutes: 240,
    message_to_client: 'Extensive experience headlining corporate galas including Google and Goldman Sachs. Custom branded intro edits included.',
    status: 'won',
    artist_name: 'DJ Arjun (Zenith Beats)',
    artist_rating: 4.9,
    artist_photo: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800',
    artist_city: 'Mumbai',
    created_at: '2026-11-02T15:00:00Z'
  },
  {
    id: 'bid-002',
    demand_id: 'demand-001',
    artist_id: 'artist-001',
    bid_amount: 120000,
    proposed_package: 'Complete Sangeet DJ Package with live Dholak/Percussionist accompaniment (2 artists)',
    proposed_duration_minutes: 240,
    message_to_client: 'We will bring unreleased custom club mixes and keep the dancefloor packed all night!',
    status: 'pending',
    artist_name: 'DJ Arjun (Zenith Beats)',
    artist_rating: 4.9,
    artist_photo: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800',
    artist_city: 'Mumbai',
    created_at: '2026-11-05T08:30:00Z'
  },
  {
    id: 'bid-003',
    demand_id: 'demand-002',
    artist_id: 'artist-002',
    bid_amount: 85000,
    proposed_package: 'Sufi Soul Trio: Vocalist + Classical Flutist + Acoustic Guitarist with pristine acoustic microphones',
    proposed_duration_minutes: 150,
    message_to_client: 'Specialized in heritage palace sunsets. We will perform evergreen Nusrat, Amir Khusro, and Coke Studio reimagined.',
    status: 'pending',
    artist_name: 'Priya Sharma Live',
    artist_rating: 4.8,
    artist_photo: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&q=80&w=800',
    artist_city: 'Jaipur',
    created_at: '2026-11-05T16:00:00Z'
  }
];

export const INITIAL_CONFIRMED_EVENTS: ConfirmedEvent[] = [
  {
    id: 'evt-001',
    demand_id: 'demand-003',
    booking_id: 'bkg-mumbai-corp',
    artist_id: 'artist-001',
    artist_name: 'DJ Arjun (Zenith Beats)',
    artist_phone: '+91 9876543210',
    event_title: 'Annual Tech Leaders Gala & Awards',
    event_date: '2026-11-06',
    event_start_time: '2026-11-06T19:00:00+05:30',
    event_end_time: '2026-11-06T23:30:00+05:30',
    venue_address: 'Jio World Convention Centre, G Block BKC, Bandra Kurla Complex, Mumbai, Maharashtra 400051',
    venue_lat: 19.0652,
    venue_lng: 72.8687,
    agreed_amount: 195000,
    platform_fee: 29250,
    net_payout: 165750,
    settlement_status: 'pending',
    settlement_notes: 'Awaiting event completion and check-out verification before Razorpay transfer.',
    status: 'artist_en_route',
    latest_ping: {
      latitude: 19.0588,
      longitude: 72.8601,
      accuracy_meters: 12,
      ping_type: 'en_route',
      photo_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
      updated_at: '2026-11-06T21:20:00+05:30'
    },
    created_at: '2026-11-02T16:00:00Z'
  },
  {
    id: 'evt-002',
    artist_id: 'artist-004',
    artist_name: 'Rohan J. Unfiltered',
    artist_phone: '+91 9765432109',
    event_title: 'Unicorn Founders Club Private Mixer',
    event_date: '2026-11-06',
    event_start_time: '2026-11-06T20:30:00+05:30',
    event_end_time: '2026-11-06T22:00:00+05:30',
    venue_address: 'Four Seasons Hotel, Bellary Rd, Ganganagar, Bengaluru, Karnataka 560032',
    venue_lat: 13.0108,
    venue_lng: 77.5854,
    agreed_amount: 90000,
    platform_fee: 13500,
    net_payout: 76500,
    settlement_status: 'pending',
    status: 'artist_reached',
    latest_ping: {
      latitude: 13.0107,
      longitude: 77.5855,
      accuracy_meters: 6,
      ping_type: 'reached_venue',
      photo_url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=800',
      updated_at: '2026-11-06T21:15:00+05:30'
    },
    created_at: '2026-10-30T10:00:00Z'
  },
  {
    id: 'evt-003',
    artist_id: 'artist-001',
    artist_name: 'DJ Arjun (Zenith Beats)',
    artist_phone: '+91 9876543210',
    event_title: 'Royal Taj Destination Wedding Sangeet',
    event_date: '2026-10-25',
    event_start_time: '2026-10-25T19:30:00+05:30',
    event_end_time: '2026-10-26T00:30:00+05:30',
    venue_address: 'Umaid Bhawan Palace, Jodhpur, Rajasthan 342006',
    venue_lat: 26.2808,
    venue_lng: 73.0475,
    agreed_amount: 180000,
    platform_fee: 27000,
    net_payout: 153000,
    settlement_status: 'approved',
    settlement_notes: 'Approved by finance team on 2026-10-26. Payout ref: RZP_PAY_982310.',
    status: 'completed',
    latest_ping: {
      latitude: 26.2809,
      longitude: 73.0476,
      accuracy_meters: 5,
      ping_type: 'ended_event',
      updated_at: '2026-10-26T00:35:00+05:30'
    },
    created_at: '2026-10-15T11:00:00Z'
  }
];

export const INITIAL_LOCATION_PINGS: EventLocationPing[] = [
  {
    id: 1,
    event_id: 'evt-001',
    artist_id: 'artist-001',
    ping_type: 'en_route',
    latitude: 19.0588,
    longitude: 72.8601,
    accuracy_meters: 12,
    photo_url: 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&q=80&w=800',
    notes: 'In cab heading towards Jio World Centre. ETA 15 mins.',
    created_at: '2026-11-06T21:20:00+05:30'
  },
  {
    id: 2,
    event_id: 'evt-002',
    artist_id: 'artist-004',
    ping_type: 'reached_venue',
    latitude: 13.0107,
    longitude: 77.5855,
    accuracy_meters: 6,
    photo_url: 'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&q=80&w=800',
    notes: 'Green room arrival verified with hotel manager.',
    created_at: '2026-11-06T21:15:00+05:30'
  }
];

export const INITIAL_AUDIT_LOGS: VerificationAudit[] = [
  {
    id: 'aud-001',
    artist_id: 'artist-001',
    admin_name: 'Super Admin',
    old_status: 'pending_verification',
    new_status: 'verified',
    notes: 'All documents verified against official government registries. Stage name and portfolio cleared.',
    created_at: '2026-10-01T14:30:00Z'
  },
  {
    id: 'aud-002',
    artist_id: 'artist-003',
    admin_name: 'Verification Officer 2',
    old_status: 'pending_verification',
    new_status: 'changes_requested',
    notes: 'PAN card image blurry at corner. Sent request to re-upload clear photo.',
    created_at: '2026-11-02T11:45:00Z'
  }
];

