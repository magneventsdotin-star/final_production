import { NextResponse } from 'next/server';
import os from 'node:os';
import { execSync } from 'node:child_process';
import { getCloudWatchTelemetry } from '@/lib/cloudwatch/cloudwatchTelemetry';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

function getLocalEc2Snapshot() {
  const totalMemMb = Math.round(os.totalmem() / 1024 / 1024);
  const freeMemMb = Math.round(os.freemem() / 1024 / 1024);
  const usedMemMb = totalMemMb - freeMemMb;
  const memPct = Number(((usedMemMb / totalMemMb) * 100).toFixed(1));
  const upSec = Math.floor(os.uptime());
  const days = Math.floor(upSec / 86400);
  const hours = Math.floor((upSec % 86400) / 3600);
  const mins = Math.floor((upSec % 3600) / 60);
  const uptimeStr = `${days}d ${hours}h ${mins}m`;

  let diskUsage = 'N/A';
  try {
    diskUsage = execSync("df -h / | awk 'NR==2{print $5}'", { encoding: 'utf8' }).trim();
  } catch {
    diskUsage = 'N/A';
  }

  return {
    connected: true,
    source: 'ec2-local',
    syncedAt: new Date().toISOString(),
    uptime: uptimeStr,
    cpuLoad: os.loadavg().map((n) => Number(n.toFixed(2))),
    memory: { totalMb: totalMemMb, usedMb: usedMemMb, percent: memPct },
    diskPercent: diskUsage,
  };
}

export async function GET() {
  const payload: any = await getCloudWatchTelemetry();
  if (!payload?.snapshot || String(payload?.error || '').includes('R2')) {
    const local = getLocalEc2Snapshot();
    return NextResponse.json(
      {
        ...payload,
        connected: true,
        error: null,
        uptime: local.uptime,
        syncedAt: local.syncedAt,
        snapshot: local,
      },
      {
        status: 200,
        headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, private' },
      }
    );
  }
  return NextResponse.json(payload, {
    status: 200,
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate, private' },
  });
}
