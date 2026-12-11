import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';

const region = process.env.AWS_REGION || 'ap-south-1';
const bucket = process.env.AWS_S3_BUCKET || 'magnevents-media-private';
const cdnUrl = (process.env.NEXT_PUBLIC_AWS_CDN_URL || '').replace(/\/$/, '');

export const s3 = new S3Client({ region });

export async function uploadArtistMediaToS3(artistId: string, filename: string, body: Buffer | Uint8Array, contentType = 'image/webp') {
  if (body.byteLength > 2 * 1024 * 1024) {
    throw new Error('Upload exceeds 2 MB cap');
  }
  const key = `artists/${artistId}/${filename}`;
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: 'public, max-age=31536000, immutable',
    })
  );
  return cdnUrl ? `${cdnUrl}/${key}` : key;
}

export async function deleteArtistMediaFromS3(key: string) {
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
