import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatMistralAI } from "@langchain/mistralai";
import {
  HumanMessage,
  SystemMessage,
  AIMessage,
} from "@langchain/core/messages";

const mistralApiKey = process.env.MISTRAL_API_KEY;
const geminiApiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

// Primary model: Mistral AI (fast response), Fallback: Gemini AI
const activeModel = mistralApiKey
  ? new ChatMistralAI({
      model: process.env.MISTRAL_MODEL || "mistral-small-latest",
      apiKey: mistralApiKey,
      temperature: 0.7,
    })
  : geminiApiKey
  ? new ChatGoogleGenerativeAI({
      model: process.env.GEMINI_MODEL || "gemini-flash-latest",
      apiKey: geminiApiKey,
    })
  : null;

if (!activeModel) {
  console.warn("No API key found for Mistral or Gemini AI.");
}

function formatMessages(messages) {
  const systemPrompt = new SystemMessage(
    "You are a helpful, precise, and fast AI assistant. Answer clearly and concisely."
  );

  const formatted = [systemPrompt];

  if (Array.isArray(messages)) {
    for (const msg of messages) {
      if (!msg || typeof msg.content !== "string") continue;
      const trimmedContent = msg.content.trim();
      if (!trimmedContent) continue; // Skip empty content to prevent Mistral 400 error

      if (msg.role === "user") {
        formatted.push(new HumanMessage(trimmedContent));
      } else if (msg.role === "ai" || msg.role === "assistant") {
        formatted.push(new AIMessage(trimmedContent));
      }
    }
  }

  return formatted;
}

export async function generateResponse(messages) {
  if (!activeModel) {
    throw new Error("AI service model is not initialized. Please check MISTRAL_API_KEY or GEMINI_API_KEY in environment.");
  }
  const formatted = formatMessages(messages);
  const response = await activeModel.invoke(formatted);
  return typeof response.content === "string"
    ? response.content
    : Array.isArray(response.content)
    ? response.content.map((c) => c.text || c).join("")
    : String(response.content || "");
}

export async function* generateResponseStream(messages, onChunk) {
  if (!activeModel) {
    throw new Error("AI service model is not initialized. Please check MISTRAL_API_KEY or GEMINI_API_KEY in environment.");
  }
  const formatted = formatMessages(messages);
  const stream = await activeModel.stream(formatted);

  let fullResponse = "";
  for await (const chunk of stream) {
    let content = "";
    if (typeof chunk.content === "string") {
      content = chunk.content;
    } else if (Array.isArray(chunk.content)) {
      content = chunk.content.map((c) => (typeof c === "string" ? c : c.text || "")).join("");
    }

    if (content) {
      fullResponse += content;
      if (onChunk) {
        onChunk(content);
      }
      yield content;
    }
  }

  return fullResponse;
}

export async function generateChatTitle(message) {
  if (!activeModel) {
    return "New Chat";
  }
  try {
    const formatted = [
      new SystemMessage(
        "You are a helpful assistant that generates concise and descriptive titles for chat conversations. " +
        "Generate a title in 2-4 words only without quotes or punctuation."
      ),
      new HumanMessage(`Generate a title for this chat conversation: "${message}"`),
    ];
    const response = await activeModel.invoke(formatted);
    const titleText = typeof response.content === "string"
      ? response.content
      : Array.isArray(response.content)
      ? response.content.map((c) => c.text || c).join("")
      : String(response.content || "");
    return titleText.trim().replace(/^["']|["']$/g, "") || "New Chat";
  } catch (err) {
    console.error("Error generating chat title:", err.message);
    return "New Chat";
  }
}

