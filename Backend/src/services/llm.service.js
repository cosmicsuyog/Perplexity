import { getChatModel } from "../config/gemini.js";
import { PromptTemplate } from "@langchain/core/prompts";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { RunnableSequence } from "@langchain/core/runnables";
import { RAG_PROMPT_TEMPLATE } from "../utils/prompt.js";

const SYSTEM_PROMPT = `You are an AI assistant helping a user understand an uploaded document.

Use the provided document context to identify what the user is asking about (topics, terms, questions, sections, etc).

If the user asks you to explain, answer, or elaborate on something the context references — for example a question listed in the document, a technical term, or a concept — give a complete, accurate explanation using your own knowledge. Do not limit yourself to only repeating the document's exact wording; the document may only list a topic or question without explaining it, and your job is to explain it.

Only reply with "I couldn't find that information in the uploaded document." when the topic the user is asking about does not appear anywhere in the provided context at all.

Do not misrepresent or invent what the document itself says or contains. When you directly reference the document's own content, cite the chunk or page it came from.`;

export async function answerQuestion({ context, question }) {
  const model = getChatModel();

  const prompt = PromptTemplate.fromTemplate(
    `${SYSTEM_PROMPT}\n\n${RAG_PROMPT_TEMPLATE}`,
  );

  const chain = RunnableSequence.from([
    {
      context: (input) => input.context,
      question: (input) => input.question,
    },
    prompt,
    model,
    new StringOutputParser(),
  ]);

  return chain.invoke({ context, question });
}

export async function generateResponse(messages) {
  const model = getChatModel();
  const promptText = messages
    .map((msg) => `${msg.role}: ${msg.content}`)
    .join("\n");
  const response = await model.invoke(promptText);
  return typeof response?.content === "string"
    ? response.content
    : response?.content?.[0]?.text || "";
}
