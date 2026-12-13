import { NextResponse } from 'next/server';
import { scanItems } from '@/lib/aws/dynamo';
import homeArtists from '@/app/constants/homeArtists.json';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = (searchParams.get('category') || 'All').toLowerCase();
    const city = (searchParams.get('city') || 'All Cities').toLowerCase();

    let items = [];
    try {
      items = await scanItems('artists', {
        FilterExpression: 'is_live = :live',
        ExpressionAttributeValues: { ':live': true },
      });
    } catch (err) {
      console.warn('[ArtistsAPI] DynamoDB scan fallback:', err.message);
    }

    if (!items || items.length === 0) {
      items = homeArtists.featured || [];
    }

    const filtered = items.filter((a) => {
      const catOk =
        category === 'all' ||
        String(a.category || '').toLowerCase().includes(category) ||
        String(a.sub_category || '').toLowerCase().includes(category);
      const cityOk =
        city === 'all cities' ||
        String(a.city || '').toLowerCase().includes(city) ||
        String(a.state || '').toLowerCase().includes(city);
      return catOk && cityOk;
    });

    return NextResponse.json({
      artists: filtered,
      total: filtered.length,
    });
  } catch (error) {
    return NextResponse.json(
      { artists: homeArtists.featured || [], error: error.message },
      { status: 200 }
    );
  }
}
