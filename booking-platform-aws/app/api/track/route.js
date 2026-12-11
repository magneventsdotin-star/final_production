import { NextResponse } from 'next/server';
import { scanItems } from '@/lib/aws/dynamo';
import { formatArtistDisplayName, getCanonicalArtistSlug } from '@/app/utils/nameFormatter';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get('email');

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const allBookings = await scanItems('bookings', {
      FilterExpression: 'client_email = :email',
      ExpressionAttributeValues: { ':email': normalizedEmail },
    });
    const bookings = (allBookings || []).sort((a, b) =>
      String(b.created_at || '').localeCompare(String(a.created_at || ''))
    );

    const sanitizedBookings = (bookings || []).map((b) => {
      if (!b.artists) return b;
      const publicAlias = formatArtistDisplayName(b.artists);
      return {
        ...b,
        artists: {
          public_alias: publicAlias,
          public_slug: getCanonicalArtistSlug(b.artists),
          public_code: b.artists.public_code || null,
          category: b.artists.category || null,
        },
      };
    });

    return NextResponse.json({ success: true, bookings: sanitizedBookings });
  } catch (error) {
    console.error('Tracking API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
