import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';
import { ScanCommand } from '@aws-sdk/lib-dynamodb';
import { ddb } from '@/lib/aws/dynamodb';

const ADMIN_TABLE = process.env.DYNAMODB_TABLE_PRIVATE_ADMIN || 'magnevents-private-admin';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get('status') || 'pending';
    const search = (searchParams.get('search') || '').trim().toLowerCase();

    const allItems: any[] = [];
    let lastKey: Record<string, any> | undefined = undefined;
    do {
      const res: any = await ddb.send(
        new ScanCommand({
          TableName: 'magnevents_bookings',
          ExclusiveStartKey: lastKey,
        })
      );
      if (res.Items) allItems.push(...res.Items);
      lastKey = res.LastEvaluatedKey;
    } while (lastKey);

    let items = allItems.filter((r: any) => {
      const sf = (r.source_form || '').toLowerCase();
      const et = (r.event_type || '').toLowerCase();
      if (r.booking_source === 'wedding_invitation_service') return false;
      if (r.booking_source === 'manual') return false;
      if (sf === 'wedding invitation studio' || et.includes('wedding invitation')) return false;
      if (et === 'artist registration') return false;
      const st = String(r.status || '').toLowerCase();
      if (st === 'confirmed' || st === 'completed') return false;

      if (statusFilter === 'pending') {
        return !st || ['pending', 'new', 'lead', 'inquiry', 'open', 'submitted'].includes(st);
      }
      return st === statusFilter.toLowerCase();
    });

    if (search) {
      items = items.filter((r: any) =>
        `${r.client_name || ''} ${r.client_email || ''} ${r.event_type || ''} ${r.venue || ''}`
          .toLowerCase()
          .includes(search)
      );
    }

    items.sort((a: any, b: any) => String(b.created_at || '').localeCompare(String(a.created_at || '')));

    return NextResponse.json({ data: items.slice(0, 300) });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to load requests' }, { status: 500 });
  }
}
