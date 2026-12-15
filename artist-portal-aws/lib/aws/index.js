import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { BedrockRuntimeClient } from "@aws-sdk/client-bedrock-runtime";

const region = process.env.AWS_REGION || "ap-southeast-2";

// Standard AWS credential chain (IAM role on EC2/ECS/Lambda first, env vars in local dev)
const clientConfig = { region };
if (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) {
  clientConfig.credentials = {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  };
}

const rawDynamoClient = new DynamoDBClient(clientConfig);

export const dynamoClient = DynamoDBDocumentClient.from(rawDynamoClient, {
  marshallOptions: {
    removeUndefinedValues: true,
    convertEmptyValues: false,
  },
  unmarshallOptions: {
    wrapNumbers: false,
  },
});

export const s3Client = new S3Client(clientConfig);

export const bedrockClient = new BedrockRuntimeClient(clientConfig);

export const TABLE_PREFIX = process.env.AWS_DYNAMODB_TABLE_PREFIX || "magnevents_";
export const S3_BUCKET = process.env.AWS_S3_BUCKET_NAME || "magnevents-media";
export const BEDROCK_MODEL_ID =
  process.env.AWS_BEDROCK_MODEL_ID || "anthropic.claude-3-5-haiku-20241022-v1:0";
