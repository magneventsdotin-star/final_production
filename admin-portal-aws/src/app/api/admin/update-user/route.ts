import { NextResponse } from 'next/server';
import { updateItem } from '@/lib/aws/dynamo';

export async function POST(request: Request) {
  try {
    const { userId, email, full_name, role, avatar_url } = await request.json();

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (email) updates.email = email.toLowerCase();
    if (full_name) updates.full_name = full_name;
    if (role) updates.role = role;
    if (avatar_url) updates.avatar_url = avatar_url;

    const updated = await updateItem('admins', { id: userId }, updates);

    return NextResponse.json({ message: 'User updated successfully', user: updated });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
