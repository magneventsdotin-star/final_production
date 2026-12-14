import { NextResponse } from 'next/server';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, UpdateCommand } from '@aws-sdk/lib-dynamodb';

const region = process.env.AWS_REGION || 'ap-southeast-2';
const tableName = `${process.env.DYNAMODB_TABLE_PREFIX || 'magnevents_'}analytics_events`;

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({ region }));

function getIstHourBucket(date = new Date()) {
  const ist = new Date(date.toLocaleString('en-US', { timeZone: 'Asia/Kolkata' }));
  const yyyy = ist.getFullYear();
  const mm = String(ist.getMonth() + 1).padStart(2, '0');
  const dd = String(ist.getDate()).padStart(2, '0');
  const hh = String(ist.getHours()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}T${hh}:00:00+05:30`;
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const visitorType = body.visitor_type === 'crawler' ? 'crawler' : 'human';
    const crawlerName = visitorType === 'crawler' ? String(body.crawler_name || 'OtherBot').slice(0, 40) : 'none';
    const citySlug = String(body.city_slug || 'india').toLowerCase().slice(0, 60);
    const utmSource = String(body.utm_source || 'direct').toLowerCase().slice(0, 60);
    const utmCampaign = String(body.utm_campaign || 'none').slice(0, 80);
    const bucketHour = getIstHourBucket();

    const pk = `rollup#${bucketHour}#${visitorType}#${crawlerName}#${citySlug}#${utmSource}`;
    const sk = utmCampaign;

    await ddb.send(
      new UpdateCommand({
        TableName: tableName,
        Key: { pk, sk },
        UpdateExpression:
          'ADD hit_count :one SET bucket_hour = :bh, visitor_type = :vt, crawler_name = :cn, city_slug = :cs, utm_source = :us, utm_campaign = :uc, updated_at = :ua',
        ExpressionAttributeValues: {
          ':one': 1,
          ':bh': bucketHour,
          ':vt': visitorType,
          ':cn': crawlerName,
          ':cs': citySlug,
          ':us': utmSource,
          ':uc': utmCampaign,
          ':ua': new Date().toISOString(),
        },
      })
    );

    return NextResponse.json({ ok: true, bucket_hour: bucketHour });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err?.message || 'Ingest failed' }, { status: 500 });
  }
}
