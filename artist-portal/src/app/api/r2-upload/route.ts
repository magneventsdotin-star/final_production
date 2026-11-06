import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const isR2Configured = Boolean(
  process.env.R2_S3_ENDPOINT &&
  process.env.R2_ACCESS_KEY_ID &&
  process.env.R2_SECRET_ACCESS_KEY &&
  process.env.R2_BUCKET_NAME
);

const s3 = isR2Configured
  ? new S3Client({
      region: 'auto',
      endpoint: process.env.R2_S3_ENDPOINT!,
      forcePathStyle: true,
      credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID!,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
      },
    })
  : null;

const BUCKET = process.env.R2_BUCKET_NAME || 'magnevents-production';
const PUBLIC_URL = process.env.NEXT_PUBLIC_R2_PUBLIC_URL || 'https://pub-1802bb19214743ffa99aa227f25e7ede.r2.dev';

export async function POST(request: NextRequest) {
  try {
    const { filename, contentType, isPrivate = false } = await request.json();

    if (!filename || !contentType) {
      return NextResponse.json({ error: 'Filename and contentType are required' }, { status: 400 });
    }

    const ext = filename.split('.').pop() || 'jpg';
    const folder = isPrivate ? 'kyc-private-documents' : 'artist-portfolio';
    const key = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${ext}`;

    if (s3) {
      const command = new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        ContentType: contentType,
      });

      const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
      const baseUrl = PUBLIC_URL.endsWith('/') ? PUBLIC_URL.slice(0, -1) : PUBLIC_URL;
      const fileUrl = isPrivate ? `r2://private/${key}` : `${baseUrl}/${key}`;

      return NextResponse.json({ signedUrl, fileUrl, key });
    }

    // In dev / demo fallback mode without R2 keys:
    // Generate simulated media URL
    const demoUrl = isPrivate
      ? `https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&q=80&w=800`
      : `https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&q=80&w=800`;

    return NextResponse.json({
      signedUrl: null,
      fileUrl: demoUrl,
      key,
      isSimulated: true
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to generate R2 upload URL' },
      { status: 500 }
    );
  }
}

