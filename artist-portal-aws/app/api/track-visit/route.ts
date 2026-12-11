import { NextResponse } from 'next/server';
import { putItem } from '@/lib/aws/dynamo';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const ts = new Date().toISOString();
    await putItem('analytics_events', {
      pk: `visit#${body.artist_id || 'portal'}`,
      sk: `${ts}#${Math.random().toString(36).slice(2, 8)}`,
      ...body,
      created_at: ts,
    });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
