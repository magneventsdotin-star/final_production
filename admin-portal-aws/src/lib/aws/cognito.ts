import { CognitoIdentityProviderClient, InitiateAuthCommand, GetUserCommand } from '@aws-sdk/client-cognito-identity-provider';
import { ddb, TABLES, GetCommand } from './dynamodb';

const region = process.env.AWS_REGION || 'ap-southeast-2';
const clientId = process.env.COGNITO_CLIENT_ID || '';

export const cognito = new CognitoIdentityProviderClient({ region });

export async function signInAdminWithCognito(email: string, password: string) {
  const allowed = await ddb.send(
    new GetCommand({
      TableName: TABLES.CORE,
      Key: { PK: `ADMIN_EMAIL#${email.toLowerCase()}`, SK: 'ALLOW' },
    })
  );
  if (!allowed.Item) {
    throw new Error('Unauthorized: email is not in admin_allowed_emails');
  }

  const res = await cognito.send(
    new InitiateAuthCommand({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: clientId,
      AuthParameters: { USERNAME: email, PASSWORD: password },
    })
  );
  return res.AuthenticationResult;
}

export async function getCognitoUser(accessToken: string) {
  return cognito.send(new GetUserCommand({ AccessToken: accessToken }));
}
