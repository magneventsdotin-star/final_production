import { NextResponse } from 'next/server';
import { scanItems } from '@/lib/aws/dynamo';

export async function GET() {
  try {
    const artists = await scanItems('artists', { Limit: 200 });
    return NextResponse.json({ artists });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
