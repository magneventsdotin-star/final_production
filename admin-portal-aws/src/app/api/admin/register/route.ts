import { NextResponse } from 'next/server';
import { queryItems, putItem } from '@/lib/aws/dynamo';

export async function POST(request: Request) {
  try {
    const { email, full_name, role } = await request.json();

    if (!email || !full_name) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const existing = await queryItems('admins', {
      IndexName: 'email-index',
      KeyConditionExpression: 'email = :email',
      ExpressionAttributeValues: { ':email': email.toLowerCase() },
      Limit: 1,
    });

    if (existing.length > 0) {
      return NextResponse.json({ error: 'An admin with this email already exists' }, { status: 409 });
    }

    const admin = {
      id: `adm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      email: email.toLowerCase(),
      full_name,
      role: role || 'admin',
      created_at: new Date().toISOString(),
    };

    await putItem('admins', admin);

    return NextResponse.json({ message: 'Admin registered successfully', admin }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
