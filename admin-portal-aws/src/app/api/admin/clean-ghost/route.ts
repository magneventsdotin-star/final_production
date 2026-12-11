import { NextResponse } from 'next/server';
import { queryItems, deleteItem } from '@/lib/aws/dynamo';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const matches = await queryItems('admins', {
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': email.toLowerCase() },
    });

    for (const item of matches) {
      await deleteItem('admins', { id: item.id });
    }

    return NextResponse.json({ message: 'Ghost record cleaned successfully', deleted: matches.length });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
