import { NextResponse } from 'next/server';
import { SignUpCommand } from '@aws-sdk/client-cognito-identity-provider';
import { cognito } from '@/src/lib/aws/cognito';

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json();
    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required' }, { status: 400 });
    }

    const clientId = process.env.COGNITO_CLIENT_ID || '';
    const res = await cognito.send(
      new SignUpCommand({
        ClientId: clientId,
        Username: email.trim().toLowerCase(),
        Password: password,
        UserAttributes: [
          { Name: 'email', Value: email.trim().toLowerCase() },
          ...(name ? [{ Name: 'name', Value: name }] : []),
        ],
      })
    );

    return NextResponse.json({
      success: true,
      userSub: res.UserSub,
      userConfirmed: res.UserConfirmed,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Cognito signup failed' },
      { status: 400 }
    );
  }
}
