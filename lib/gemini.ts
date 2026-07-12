import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

let model: ChatGoogleGenerativeAI | undefined;

export function getGeminiModel() {
  model ??= new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0.2,
  });

  return model;
}
