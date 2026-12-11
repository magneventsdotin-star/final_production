import { NextResponse } from 'next/server';
import { AdminGetUserCommand } from '@aws-sdk/client-cognito-identity-provider';
import { cognito } from '@/lib/aws/cognito';
import { ddb, TABLES, GetCommand } from '@/lib/aws/dynamodb';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    const allowed = await ddb.send(
      new GetCommand({
        TableName: TABLES.CORE,
        Key: { PK: `ADMIN_EMAIL#${cleanEmail}`, SK: 'ALLOW' },
      })
    );
    if (!allowed.Item) {
      return NextResponse.json({ error: 'Unauthorized: email is not in admin_allowed_emails' }, { status: 403 });
    }

    const userPoolId = process.env.COGNITO_USER_POOL_ID || '';
    const cognitoUser = await cognito.send(
      new AdminGetUserCommand({
        UserPoolId: userPoolId,
        Username: cleanEmail,
      })
    );
    if (!cognitoUser.Enabled) {
      return NextResponse.json({ error: 'Cognito account is disabled' }, { status: 403 });
    }

    const res = NextResponse.json({ success: true, email: cleanEmail });
    res.cookies.set('magnevents_admin_token', `cognito:${cleanEmail}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 12,
    });
    return res;
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Cognito authentication failed' },
      { status: 401 }
    );
  }
}
