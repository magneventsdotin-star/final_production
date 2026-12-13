import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, QueryCommand, PutCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import geoData from '@/data/india-geo.json';

const region = process.env.AWS_REGION || 'ap-southeast-2';

export const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region }), {
  marshallOptions: { removeUndefinedValues: true },
});

export const TABLES = {
  CORE: process.env.DYNAMODB_TABLE_CORE || 'magnevents-core',
  BOOKINGS: process.env.DYNAMODB_TABLE_BOOKINGS || 'magnevents-bookings',
  CONTENT: process.env.DYNAMODB_TABLE_CONTENT || 'magnevents-content',
  SEO_GEO: process.env.DYNAMODB_TABLE_SEO_GEO || 'magnevents-seo-geo',
  OPS: process.env.DYNAMODB_TABLE_OPS || 'magnevents-ops',
};

/**
 * Zero-RCU static Geo lookups from india-geo.json
 */
export function getStaticStates() {
  return geoData.states || [];
}

export function getStaticCities(stateId?: string) {
  const cities = geoData.cities || [];
  return stateId ? cities.filter((c: any) => c.state_id === stateId) : cities;
}

/**
 * Security Parity (Migrations 018 & 019):
 * Strips all PII from public artist records.
 */
export function sanitizePublicArtist(row: Record<string, any>) {
  if (!row) return null;
  const { phone, email, legal_name, bank_details, ...safe } = row;
  return {
    ...safe,
    public_alias: row.public_alias,
    public_slug: row.public_slug,
    public_code: row.public_code,
  };
}

export { GetCommand, QueryCommand, PutCommand, UpdateCommand };
