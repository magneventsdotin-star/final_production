/**
 * AWS Infrastructure Setup Script (DynamoDB Tables, S3 Bucket + CORS, IAM Policy)
 * Usage: node scripts/setup-aws-infra.mjs
 */
import {
  DynamoDBClient,
  CreateTableCommand,
  DescribeTableCommand,
} from "@aws-sdk/client-dynamodb";
import {
  S3Client,
  CreateBucketCommand,
  PutBucketCorsCommand,
  HeadBucketCommand,
} from "@aws-sdk/client-s3";

const region = process.env.AWS_REGION || "ap-south-1";
const tablePrefix = process.env.AWS_DYNAMODB_TABLE_PREFIX || "magnevents_";
const bucketName = process.env.AWS_S3_BUCKET_NAME || "magnevents-media";

const ddb = new DynamoDBClient({ region });
const s3 = new S3Client({ region });

const TABLES = [
  {
    name: `${tablePrefix}artists`,
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "id", AttributeType: "S" },
      { AttributeName: "slug", AttributeType: "S" },
      { AttributeName: "city", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "slug-index",
        KeySchema: [{ AttributeName: "slug", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
      },
      {
        IndexName: "city-index",
        KeySchema: [{ AttributeName: "city", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
      },
    ],
  },
  {
    name: `${tablePrefix}bookings`,
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "id", AttributeType: "S" },
      { AttributeName: "artist_id", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "artist_id-index",
        KeySchema: [{ AttributeName: "artist_id", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
      },
    ],
  },
  {
    name: `${tablePrefix}campaigns`,
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
    AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
  },
  {
    name: `${tablePrefix}settings`,
    KeySchema: [{ AttributeName: "key", KeyType: "HASH" }],
    AttributeDefinitions: [{ AttributeName: "key", AttributeType: "S" }],
  },
  {
    name: `${tablePrefix}analytics_events`,
    KeySchema: [
      { AttributeName: "pk", KeyType: "HASH" },
      { AttributeName: "sk", KeyType: "RANGE" },
    ],
    AttributeDefinitions: [
      { AttributeName: "pk", AttributeType: "S" },
      { AttributeName: "sk", AttributeType: "S" },
    ],
  },
  {
    name: `${tablePrefix}admins`,
    KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
    AttributeDefinitions: [
      { AttributeName: "id", AttributeType: "S" },
      { AttributeName: "email", AttributeType: "S" },
    ],
    GlobalSecondaryIndexes: [
      {
        IndexName: "email-index",
        KeySchema: [{ AttributeName: "email", KeyType: "HASH" }],
        Projection: { ProjectionType: "ALL" },
      },
    ],
  },
];

async function ensureTable(def) {
  try {
    await ddb.send(new DescribeTableCommand({ TableName: def.name }));
    console.log(`[DynamoDB] Table exists: ${def.name}`);
  } catch (err) {
    if (err.name === "ResourceNotFoundException") {
      await ddb.send(
        new CreateTableCommand({
          TableName: def.name,
          BillingMode: "PAY_PER_REQUEST",
          KeySchema: def.KeySchema,
          AttributeDefinitions: def.AttributeDefinitions,
          ...(def.GlobalSecondaryIndexes
            ? { GlobalSecondaryIndexes: def.GlobalSecondaryIndexes }
            : {}),
        })
      );
      console.log(`[DynamoDB] Created table: ${def.name}`);
    } else {
      throw err;
    }
  }
}

async function ensureS3Bucket() {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: bucketName }));
    console.log(`[S3] Bucket exists: ${bucketName}`);
  } catch {
    await s3.send(
      new CreateBucketCommand({
        Bucket: bucketName,
        ...(region !== "us-east-1"
          ? { CreateBucketConfiguration: { LocationConstraint: region } }
          : {}),
      })
    );
    console.log(`[S3] Created bucket: ${bucketName}`);
  }

  await s3.send(
    new PutBucketCorsCommand({
      Bucket: bucketName,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedHeaders: ["*"],
            AllowedMethods: ["GET", "PUT", "POST", "DELETE", "HEAD"],
            AllowedOrigins: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    })
  );
  console.log(`[S3] Updated CORS on ${bucketName}`);
}

export const IAM_LEAST_PRIVILEGE_POLICY = {
  Version: "2012-10-17",
  Statement: [
    {
      Effect: "Allow",
      Action: [
        "dynamodb:GetItem",
        "dynamodb:PutItem",
        "dynamodb:UpdateItem",
        "dynamodb:DeleteItem",
        "dynamodb:Query",
        "dynamodb:Scan",
      ],
      Resource: `arn:aws:dynamodb:${region}:*:table/${tablePrefix}*`,
    },
    {
      Effect: "Allow",
      Action: ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"],
      Resource: `arn:aws:s3:::${bucketName}/*`,
    },
    {
      Effect: "Allow",
      Action: ["bedrock:InvokeModel", "bedrock:InvokeModelWithResponseStream"],
      Resource: `arn:aws:bedrock:${region}::foundation-model/*`,
    },
  ],
};

async function main() {
  for (const t of TABLES) {
    await ensureTable(t);
  }
  await ensureS3Bucket();
  console.log("AWS Infrastructure setup complete.");
}

main().catch((err) => {
  console.error("Setup failed:", err);
  process.exit(1);
});
