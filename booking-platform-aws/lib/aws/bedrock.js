import { ConverseCommand, ConverseStreamCommand } from "@aws-sdk/client-bedrock-runtime";
import { bedrockClient, BEDROCK_MODEL_ID } from "./index";

/**
 * Run a non-streaming chat completion via Amazon Bedrock Converse API.
 */
export async function bedrockConverse({
  messages,
  system,
  modelId = BEDROCK_MODEL_ID,
  temperature = 0.7,
  maxTokens = 1024,
}) {
  const formattedMessages = messages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: [{ text: typeof m.content === "string" ? m.content : JSON.stringify(m.content) }],
  }));

  const command = new ConverseCommand({
    modelId,
    messages: formattedMessages,
    ...(system ? { system: [{ text: system }] } : {}),
    inferenceConfig: {
      temperature,
      maxTokens,
    },
  });

  const response = await bedrockClient.send(command);
  const text =
    response.output?.message?.content?.map((c) => c.text || "").join("") || "";
  return { text, usage: response.usage, raw: response };
}

/**
 * Run a streaming chat completion via Amazon Bedrock ConverseStream API.
 */
export async function bedrockConverseStream({
  messages,
  system,
  modelId = BEDROCK_MODEL_ID,
  temperature = 0.7,
  maxTokens = 1024,
}) {
  const formattedMessages = messages.map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: [{ text: typeof m.content === "string" ? m.content : JSON.stringify(m.content) }],
  }));

  const command = new ConverseStreamCommand({
    modelId,
    messages: formattedMessages,
    ...(system ? { system: [{ text: system }] } : {}),
    inferenceConfig: {
      temperature,
      maxTokens,
    },
  });

  const response = await bedrockClient.send(command);
  return response.stream;
}
