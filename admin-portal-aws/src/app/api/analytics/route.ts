import { NextResponse } from 'next/server';
import { scanItems } from '@/lib/aws/dynamo';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const items = await scanItems('analytics_events', { Limit: 500 });
    const sorted = (items || []).sort((a: any, b: any) => {
      const ta = new Date(a.created_at || 0).getTime();
      const tb = new Date(b.created_at || 0).getTime();
      return tb - ta;
    });
    return NextResponse.json({
      data: sorted,
      count: sorted.length,
    });
  } catch (error: any) {
    console.error('Error fetching analytics from DynamoDB:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to fetch analytics', data: [], count: 0 },
      { status: 500 }
    );
  }
}
