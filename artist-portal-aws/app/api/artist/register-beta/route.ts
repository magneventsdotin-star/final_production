import { NextRequest, NextResponse } from 'next/server';
import { putItem } from '@/lib/aws/dynamo';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { stageName, email, category, portfolioUrl, panelUrlOverride, notes } = body || {};

    if (!stageName || !email) {
      return NextResponse.json({ error: 'Stage name and email are required' }, { status: 400 });
    }

    const id = `art_beta_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const item = {
      id,
      name: String(stageName).trim(),
      stage_name: String(stageName).trim(),
      public_alias: String(stageName).trim(),
      email: String(email).trim().toLowerCase(),
      category: String(category || 'Other').trim(),
      city: 'India',
      portfolio_url: String(portfolioUrl || '').trim(),
      panel_url: String(panelUrlOverride || 'https://artists.magnevents.in').trim(),
      notes: String(notes || '').trim(),
      verification_status: 'pending',
      status: 'pending',
      is_live: false,
      completion_percentage: 100,
      source: 'beta_onboarding',
      created_at: new Date().toISOString(),
    };

    await putItem('artists', item);
    return NextResponse.json({ success: true, id, item });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to save registration' }, { status: 500 });
  }
}
