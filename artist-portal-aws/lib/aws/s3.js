import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { s3Client, S3_BUCKET } from "./index";

const region = process.env.AWS_REGION || "ap-southeast-2";

export function getS3PublicUrl(key, bucket = S3_BUCKET) {
  const cdnBase = process.env.NEXT_PUBLIC_S3_CDN_URL;
  if (cdnBase) {
    return `${cdnBase.replace(/\/$/, "")}/${key.replace(/^\//, "")}`;
  }
  return `https://${bucket}.s3.${region}.amazonaws.com/${key.replace(/^\//, "")}`;
}

export async function uploadToS3({ key, body, contentType, bucket = S3_BUCKET }) {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
    })
  );
  return getS3PublicUrl(key, bucket);
}

export async function getPresignedUploadUrl({
  key,
  contentType,
  expiresIn = 3600,
  bucket = S3_BUCKET,
}) {
  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

export async function getPresignedReadUrl({
  key,
  expiresIn = 3600,
  bucket = S3_BUCKET,
}) {
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });
  return getSignedUrl(s3Client, command, { expiresIn });
}

export async function deleteFromS3({ key, bucket = S3_BUCKET }) {
  await s3Client.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
}
