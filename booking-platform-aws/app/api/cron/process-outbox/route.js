import { NextResponse } from 'next/server';
import { dynamoClient } from '@/lib/aws';
import { processPendingOutbox } from '@/lib/queue/outboxProcessor';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  try {
    // 1. Authorization check for Vercel Cron or Admin Worker
    const authHeader = req.headers.get('authorization');
    if (
      process.env.CRON_SECRET &&
      authHeader !== `Bearer ${process.env.CRON_SECRET}` &&
      process.env.NODE_ENV === 'production'
    ) {
      // Check query key fallback if called via webhook
      const url = new URL(req.url);
      const secretKey = url.searchParams.get('key');
      if (secretKey !== process.env.CRON_SECRET) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    // 2. Process pending outbox batch (up to 20 jobs per tick) using DynamoDB
    const result = await processPendingOutbox({ dynamoClient, batchSize: 20 });

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      ...result,
    });
  } catch (error) {
    console.error('[ProcessOutboxCron] Error processing queue:', error);
    return NextResponse.json({ error: 'Failed to process outbox queue', details: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  return GET(req);
}
