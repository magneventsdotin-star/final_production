export interface NormalizedArtistRequest {
  id: string;
  stage_name: string;
  full_name: string;
  name: string;
  category: string;
  city: string;
  state: string;
  phone: string;
  phone_no: string;
  email: string;
  proposed_price: number;
  price_min: number;
  completion_percentage: number;
  verification_status: string;
  cover_image_url: string;
  created_at: string;
  [key: string]: any;
}

export function normalizeArtistRecord(raw: Record<string, any>): NormalizedArtistRequest {
  const stageName =
    raw.stage_name ||
    raw.stageName ||
    raw.public_alias ||
    raw.alias ||
    raw.name ||
    raw.full_name ||
    `Artist ${String(raw.id || '').slice(0, 8)}`;

  const phone =
    raw.phone ||
    raw.phone_no ||
    raw.contact?.phone ||
    raw.contact_number ||
    '';

  const email =
    raw.email ||
    raw.contact?.email ||
    '';

  const proposedPrice = Number(
    raw.proposed_price ??
      raw.price_min ??
      raw.starting_price ??
      raw.pricing?.basePrice ??
      raw.original_price ??
      0
  );

  const completion = Number(
    raw.completion_percentage ??
      raw.profile_completion ??
      (stageName && raw.category && raw.city ? 100 : 40)
  );

  const verificationStatus =
    raw.verification_status ||
    raw.status ||
    (raw.is_live ? 'approved' : 'pending');

  return {
    ...raw,
    id: String(raw.id || ''),
    stage_name: stageName,
    full_name: raw.full_name || raw.name || stageName,
    name: raw.name || stageName,
    category: raw.category || 'Artist',
    city: raw.city || 'India',
    state: raw.state || '',
    phone: phone || 'N/A',
    phone_no: phone || 'N/A',
    email,
    proposed_price: proposedPrice,
    price_min: proposedPrice,
    completion_percentage: completion,
    verification_status: verificationStatus,
    cover_image_url: raw.cover_image_url || '',
    created_at: raw.created_at || new Date().toISOString(),
  };
}
