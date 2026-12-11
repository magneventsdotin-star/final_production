import { NextResponse } from 'next/server';
import { putItem } from '@/lib/aws/dynamo';

export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      artist_id,
      client_name,
      client_email,
      client_phone,
      event_type,
      event_date,
      event_time,
      venue,
      budget,
      notes
    } = body;

    if (!artist_id || !client_name || !client_email) {
      return NextResponse.json(
        { error: 'artist_id, client_name, and client_email are required' },
        { status: 400 }
      );
    }

    const insertData: any = {
      id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      artist_id,
      client_name,
      event_type,
      event_date,
      venue,
      budget,
      status: 'pending',
      booking_source: 'client',
      created_at: new Date().toISOString(),
    };
    if (client_email) insertData.client_email = client_email;
    if (client_phone) insertData.client_phone = client_phone;
    if (event_time) insertData.event_time = event_time;
    if (notes) insertData.notes = notes;

    await putItem('bookings', insertData);

    return NextResponse.json({
      message: 'Booking request submitted successfully',
      booking: insertData
    }, { status: 201 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
