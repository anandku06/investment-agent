// import { ChatOpenRouter } from "@langchain/openrouter";

// let model: ChatOpenRouter | undefined;

// export function getModel() {
//   // OpenRouter automatically reads OPENROUTER_API_KEY from the environment.
//   model ??= new ChatOpenRouter({
//     model: process.env.OPENROUTER_MODEL ?? "openai/gpt-4o",
//     temperature: 0.2,
//     siteName: "Investment Agent",
//   });

//   return model;
// }

// Gemini fallback configuration, kept commented for now:
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
let geminiModel: ChatGoogleGenerativeAI | undefined;

export function getModel() {
  geminiModel ??= new ChatGoogleGenerativeAI({
    model: process.env.GEMINI_MODEL ?? "gemini-2.5-flash",
    temperature: 0.2,
  });

  return geminiModel;
}
