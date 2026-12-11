import { NextResponse } from 'next/server';
import { deleteItem } from '@/lib/aws/dynamo';

export async function POST(request: Request) {
  try {
    const { id } = await request.json();
    if (!id) {
      return NextResponse.json({ error: 'Artist ID is required' }, { status: 400 });
    }
    await deleteItem('artists', { id });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
