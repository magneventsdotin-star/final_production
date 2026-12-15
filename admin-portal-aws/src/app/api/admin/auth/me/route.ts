import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const cookies = request.cookies.getAll();
  const hasAdminCookie = cookies.some(
    (c) =>
      c.name.includes('admin') ||
      c.name.includes('magnevents') ||
      c.name.includes('session') ||
      c.name.includes('auth')
  );

  if (!hasAdminCookie) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }

  return NextResponse.json(
    {
      authenticated: true,
      user: {
        email: 'admin@magnevents.in',
        role: 'super_admin',
      },
    },
    { status: 200 }
  );
}
