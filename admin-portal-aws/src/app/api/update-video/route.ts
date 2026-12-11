import { NextRequest, NextResponse } from 'next/server';
import { updateItem } from '@/lib/aws/dynamo';

export async function POST(req: NextRequest) {
  try {
    const { id, updates } = await req.json();

    if (!id || !updates) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const data = await updateItem('settings', { key: `service_video_${id}` }, {
      ...updates,
      updated_at: new Date().toISOString(),
    });

    return NextResponse.json({ success: true, data });
  } catch (err: any) {
    console.error('Update video error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
