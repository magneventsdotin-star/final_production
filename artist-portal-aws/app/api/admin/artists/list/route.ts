import { NextResponse } from 'next/server';
import { scanItems } from '@/lib/aws/dynamo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const rawArtists = await scanItems('artists', { Limit: 200 });
    const artists = (rawArtists || []).map((a: any) => {
      const img = a.cover_image_url || '';
      return {
        ...a,
        cover_image_url: img.startsWith('/') ? `https://www.magnevents.in${img}` : img,
      };
    });
    return NextResponse.json({ artists });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
