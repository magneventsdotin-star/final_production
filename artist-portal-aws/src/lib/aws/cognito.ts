import { CognitoIdentityProviderClient, InitiateAuthCommand, GetUserCommand } from '@aws-sdk/client-cognito-identity-provider';

const region = process.env.AWS_REGION || 'ap-south-1';
const clientId = process.env.COGNITO_CLIENT_ID || '';

export const cognito = new CognitoIdentityProviderClient({ region });

export async function signInArtistWithCognito(email: string, password: string) {
  const res = await cognito.send(
    new InitiateAuthCommand({
      AuthFlow: 'USER_PASSWORD_AUTH',
      ClientId: clientId,
      AuthParameters: { USERNAME: email, PASSWORD: password },
    })
  );
  return res.AuthenticationResult;
}

export async function getArtistCognitoSub(accessToken: string): Promise<string | null> {
  const user = await cognito.send(new GetUserCommand({ AccessToken: accessToken }));
  return user.UserAttributes?.find((a) => a.Name === 'sub')?.Value ?? null;
}
