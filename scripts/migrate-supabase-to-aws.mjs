/**
 * Phase 3: Idempotent Data & Storage Migration Script (Supabase -> DynamoDB + S3)
 * Usage: node scripts/migrate-supabase-to-aws.mjs [--export-dir=./supabase-export]
 */
import fs from "fs";
import path from "path";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, BatchWriteCommand } from "@aws-sdk/lib-dynamodb";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const region = process.env.AWS_REGION || "ap-south-1";
const tablePrefix = process.env.AWS_DYNAMODB_TABLE_PREFIX || "magnevents_";
const bucketName = process.env.AWS_S3_BUCKET_NAME || "magnevents-media";
const exportDir = process.argv.find((a) => a.startsWith("--export-dir="))?.split("=")[1] || "./supabase-export";

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region }), {
  marshallOptions: { removeUndefinedValues: true },
});
const s3 = new S3Client({ region });

async function batchWriteWithRetry(tableName, items) {
  let written = 0;
  for (let i = 0; i < items.length; i += 25) {
    let requestItems = {
      [tableName]: items.slice(i, i + 25).map((Item) => ({ PutRequest: { Item } })),
    };
    let attempt = 0;
    while (Object.keys(requestItems).length > 0 && attempt < 5) {
      const res = await ddb.send(new BatchWriteCommand({ RequestItems: requestItems }));
      const unprocessed = res.UnprocessedItems || {};
      const remaining = unprocessed[tableName]?.length || 0;
      written += (requestItems[tableName]?.length || 0) - remaining;
      if (remaining === 0) break;
      requestItems = unprocessed;
      attempt++;
      await new Promise((r) => setTimeout(r, 100 * Math.pow(2, attempt)));
    }
  }
  return written;
}

async function migrateMediaUrl(url, keyPrefix) {
  if (!url || !url.startsWith("http") || url.includes(".amazonaws.com")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return url;
    const buf = Buffer.from(await res.arrayBuffer());
    const contentType = res.headers.get("content-type") || "application/octet-stream";
    const ext = path.extname(new URL(url).pathname) || ".bin";
    const key = `${keyPrefix}/${Date.now()}_${Math.random().toString(36).slice(2, 8)}${ext}`;
    await s3.send(new PutObjectCommand({ Bucket: bucketName, Key: key, Body: buf, ContentType: contentType }));
    return `https://${bucketName}.s3.${region}.amazonaws.com/${key}`;
  } catch {
    return url;
  }
}

async function main() {
  const tables = ["artists", "bookings", "campaigns", "settings", "admins"];
  const report = [];

  for (const t of tables) {
    const filePath = path.join(exportDir, `${t}.json`);
    if (!fs.existsSync(filePath)) {
      report.push({ table: t, source: 0, migrated: 0, status: "SKIPPED (no export file)" });
      continue;
    }
    const rows = JSON.parse(fs.readFileSync(filePath, "utf8"));
    const items = [];
    for (const row of rows) {
      const item = { ...row, id: String(row.id ?? row.key ?? Date.now()) };
      if (t === "artists" && item.cover_image_url) {
        item.cover_image_url = await migrateMediaUrl(item.cover_image_url, `artists/${item.id}`);
      }
      if (t === "settings" && !item.key) item.key = item.id;
      items.push(item);
    }
    const migrated = await batchWriteWithRetry(`${tablePrefix}${t}`, items);
    report.push({ table: `${tablePrefix}${t}`, source: rows.length, migrated, status: migrated === rows.length ? "OK" : "PARTIAL" });
  }

  console.table(report);
}

main().catch((err) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
