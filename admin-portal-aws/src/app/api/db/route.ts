import { NextRequest, NextResponse } from 'next/server';
import { scanItems, putItem, updateItem, deleteItem } from '@/lib/aws/dynamo';
import { normalizeArtistRecord } from '@/lib/adapters/artistAdapter';

export const dynamic = 'force-dynamic';

const TABLE_MAP: Record<string, string> = {
  artists: 'artists',
  artist_requests: 'artists',
  performer_applications: 'artists',
  bookings: 'bookings',
  requests: 'bookings',
  client_requests: 'bookings',
  analytics: 'analytics_events',
  analytics_events: 'analytics_events',
  emails: 'analytics_events',
  campaigns: 'campaigns',
  campaign_offers: 'campaigns',
  admins: 'admins',
  admin_approvals: 'admins',
  profiles: 'admins',
};

function resolveTable(table: string): string {
  return TABLE_MAP[table] || 'settings';
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { table, action = 'select', filters = [], order, limit, payload, key } = body;
    if (!table) {
      return NextResponse.json({ data: [], error: { message: 'Missing table' }, count: 0 }, { status: 400 });
    }

    const dynamoTable = resolveTable(table);

    if (action === 'insert' && payload) {
      const item = Array.isArray(payload) ? payload[0] : payload;
      const saved = await putItem(dynamoTable, {
        ...item,
        id: item.id || `${table}_${Date.now()}`,
        created_at: item.created_at || new Date().toISOString(),
      });
      return NextResponse.json({ data: [saved], error: null, count: 1 });
    }

    if (action === 'update' && payload && key) {
      const updated = await updateItem(dynamoTable, key, payload);
      return NextResponse.json({ data: [updated], error: null, count: 1 });
    }

    if (action === 'delete' && key) {
      await deleteItem(dynamoTable, key);
      return NextResponse.json({ data: [], error: null, count: 0 });
    }

    const scanParams = table === 'emails'
      ? {
          FilterExpression: 'begins_with(pk, :emailPrefix) OR #t = :emailType',
          ExpressionAttributeNames: { '#t': 'type' },
          ExpressionAttributeValues: { ':emailPrefix': 'email#', ':emailType': 'email' },
        }
      : {};
    let items = await scanItems(dynamoTable, scanParams);

    if (table === 'emails') {
      items = items.filter((item: any) => String(item.pk || '').startsWith('email#') || item.type === 'email');
    }

    if (dynamoTable === 'artists') {
      items = items.map((item: any) => normalizeArtistRecord(item));
    }

    // Apply simple equality filters if provided
    if (Array.isArray(filters) && filters.length > 0) {
      items = items.filter((item: any) =>
        filters.every((f: any) => {
          if (f.op === 'eq') return item[f.col] === f.val;
          if (f.op === 'neq') return item[f.col] !== f.val;
          return true;
        })
      );
    }
    const orderCol = order?.col || 'created_at';
    const asc = order?.col ? order.ascending !== false : false;
    items.sort((a: any, b: any) => {
      const va = a[orderCol] ?? '';
      const vb = b[orderCol] ?? '';
      if (va < vb) return asc ? -1 : 1;
      if (va > vb) return asc ? 1 : -1;
      return 0;
    });

    return NextResponse.json({ data: items, error: null, count: items.length });
  } catch (error: any) {
    console.error('DynamoDB /api/db error:', error);
    return NextResponse.json(
      { data: [], error: { message: error?.message || 'DynamoDB query failed' }, count: 0 },
      { status: 500 }
    );
  }
}
