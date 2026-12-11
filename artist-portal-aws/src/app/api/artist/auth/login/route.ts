import { NextResponse } from 'next/server';
import { signInArtistWithCognito } from '@/src/lib/aws/cognito';

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const auth = await signInArtistWithCognito(email.trim().toLowerCase(), password);
    if (!auth?.AccessToken) {
      return NextResponse.json({ error: 'Invalid login credentials' }, { status: 401 });
    }

    const res = NextResponse.json({ success: true, email: email.trim().toLowerCase() });
    res.cookies.set('magnevents_artist_token', auth.AccessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Cognito login failed' },
      { status: 401 }
    );
  }
}
