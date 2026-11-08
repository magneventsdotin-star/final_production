import { NextResponse } from 'next/server';
import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

export const dynamic = 'force-dynamic';

const DEFAULT_HERO_VIDEOS = [
  {
    id: 'vid-house-party',
    title: 'Live Singer for House Parties',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/house_party_original.webp',
    orientation: 'portrait',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-birthday-party',
    title: 'Live Music for Birthday Parties',
    url: '/videos/birthday_party_singer.mp4',
    thumbnail: '/posters/birthday_party_original.webp',
    orientation: 'portrait',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-terrace-sundowner',
    title: 'Rooftop Terrace Sundowner Jam',
    url: '/videos/terrace_sundowner_jam.mp4',
    thumbnail: '/posters/terrace_sundowner_original.webp',
    orientation: 'landscape',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-wedding-band',
    title: 'Royal Sangeet & Wedding Band',
    url: '/videos/terrace_sundowner_jam.mp4',
    thumbnail: '/posters/wedding_band_original.webp',
    orientation: 'landscape',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-farmhouse-cocktail',
    title: 'Live Band for Farmhouse Events',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/farmhouse_cocktail_original.webp',
    orientation: 'portrait',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-ghazal-sufi',
    title: 'Intimate Candlelight Ghazal & Sufi',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/ghazal_sufi_original.webp',
    orientation: 'portrait',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-club-dj',
    title: 'Club & Sundowner DJ Night',
    url: '/videos/birthday_party_singer.mp4',
    thumbnail: '/posters/club_dj_original.webp',
    orientation: 'landscape',
    lastModified: '2026-01-01T00:00:00.000Z'
  },
  {
    id: 'vid-bhajan-chowki',
    title: 'Devotional Bhajan & Chowki Concert',
    url: '/videos/house_party_acoustic.mp4',
    thumbnail: '/posters/bhajan_bhakti_original.webp',
    orientation: 'portrait',
    lastModified: '2026-01-01T00:00:00.000Z'
  }
];

let memoryCache = {
  data: null,
  cachedAt: 0,
};
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

export async function GET() {
  try {
    const now = Date.now();
    if (memoryCache.data && (now - memoryCache.cachedAt < CACHE_TTL_MS)) {
      return NextResponse.json(memoryCache.data, {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      });
    }

    const endpoint = process.env.R2_S3_ENDPOINT;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.R2_BUCKET_NAME;

    // If R2 credentials are not configured, serve curated fallback videos immediately
    if (!endpoint || !accessKeyId || !secretAccessKey || !bucketName) {
      memoryCache = {
        data: DEFAULT_HERO_VIDEOS,
        cachedAt: now,
      };
      return NextResponse.json(DEFAULT_HERO_VIDEOS, {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      });
    }

    const s3Client = new S3Client({
      region: 'auto',
      endpoint,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    const command = new ListObjectsV2Command({
      Bucket: bucketName,
      Prefix: 'heroSec/HerSec Videos/',
    });

    const data = await s3Client.send(command);
    const publicUrl = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '';

    if (!data.Contents || data.Contents.length === 0) {
      return NextResponse.json(DEFAULT_HERO_VIDEOS);
    }

    const videos = data.Contents
      .filter(item => item.Key.endsWith('.mp4'))
      .map(item => {
        const fileName = item.Key.split('/').pop();
        const title = fileName.replace('.mp4', '').replace(/ (Portrait|Landscape)$/i, '');
        const isPortrait = /portrait/i.test(fileName);
        
        return {
          id: item.ETag || item.Key,
          title: title,
          url: `${publicUrl}/${item.Key}`,
          thumbnail: `${publicUrl}/assets/lux-hero-artist.webp`,
          orientation: isPortrait ? 'portrait' : 'landscape',
          lastModified: item.LastModified
        };
      });

    const finalVideos = videos.length > 0 ? videos : DEFAULT_HERO_VIDEOS;

    memoryCache = {
      data: finalVideos,
      cachedAt: now,
    };

    return NextResponse.json(finalVideos, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    console.error('Error fetching R2 videos, using fallback:', error);
    if (memoryCache.data) {
      return NextResponse.json(memoryCache.data);
    }
    // Graceful fallback instead of returning 500 error
    return NextResponse.json(DEFAULT_HERO_VIDEOS);
  }
}
