import {
  GetCommand,
  PutCommand,
  UpdateCommand,
  DeleteCommand,
  QueryCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { dynamoClient, TABLE_PREFIX } from "./index";

export const tableName = (name) => `${TABLE_PREFIX}${name}`;

export async function getItem(table, key) {
  const res = await dynamoClient.send(
    new GetCommand({
      TableName: tableName(table),
      Key: key,
    })
  );
  return res.Item || null;
}

export async function putItem(table, item) {
  await dynamoClient.send(
    new PutCommand({
      TableName: tableName(table),
      Item: item,
    })
  );
  return item;
}

export async function updateItem(table, key, updates) {
  const entries = Object.entries(updates).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return null;

  const exprNames = {};
  const exprValues = {};
  const setParts = [];

  entries.forEach(([k, v], i) => {
    const nameKey = `#f${i}`;
    const valKey = `:v${i}`;
    exprNames[nameKey] = k;
    exprValues[valKey] = v;
    setParts.push(`${nameKey} = ${valKey}`);
  });

  const res = await dynamoClient.send(
    new UpdateCommand({
      TableName: tableName(table),
      Key: key,
      UpdateExpression: `SET ${setParts.join(", ")}`,
      ExpressionAttributeNames: exprNames,
      ExpressionAttributeValues: exprValues,
      ReturnValues: "ALL_NEW",
    })
  );
  return res.Attributes || null;
}

export async function deleteItem(table, key) {
  await dynamoClient.send(
    new DeleteCommand({
      TableName: tableName(table),
      Key: key,
    })
  );
}

export async function queryItems(table, params) {
  const res = await dynamoClient.send(
    new QueryCommand({
      TableName: tableName(table),
      ...params,
    })
  );
  return res.Items || [];
}

export async function scanItems(table, params = {}) {
  const res = await dynamoClient.send(
    new ScanCommand({
      TableName: tableName(table),
      ...params,
    })
  );
  return res.Items || [];
}
