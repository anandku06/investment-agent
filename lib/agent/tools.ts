import { getGeminiModel } from "@/lib/gemini";
import {
  buildPlannerPrompt,
  buildResearchPrompt,
  defaultResearchPlan,
} from "./prompts";
import type { ResearchData, ResearchTask } from "./state";

const plannerSchema = {
  title: "ResearchPlan",
  type: "object",
  properties: {
    tasks: {
      type: "array",
      items: {
        type: "object",
        properties: {
          area: {
            type: "string",
            enum: ["business", "financials", "news", "risk"],
          },
          question: { type: "string" },
        },
        required: ["area", "question"],
      },
    },
  },
  required: ["tasks"],
} as const;

const researchSchema = {
  title: "CompanyResearchData",
  type: "object",
  properties: {
    overview: { type: "string" },
    industry: { type: "string" },
    products: { type: "array", items: { type: "string" } },
    competitiveAdvantages: { type: "array", items: { type: "string" } },
    metrics: {
      type: "array",
      items: {
        type: "object",
        properties: {
          label: { type: "string" },
          value: { type: "string" },
          interpretation: { type: "string" },
        },
        required: ["label", "value", "interpretation"],
      },
    },
    risks: { type: "array", items: { type: "string" } },
    sentiment: { type: "string" },
    sources: {
      type: "array",
      items: {
        type: "object",
        properties: {
          title: { type: "string" },
          url: { type: "string" },
          note: { type: "string" },
        },
        required: ["title", "note"],
      },
    },
  },
  required: [
    "overview",
    "industry",
    "products",
    "competitiveAdvantages",
    "metrics",
    "risks",
    "sentiment",
    "sources",
  ],
} as const;

export async function planResearch(company: string): Promise<ResearchTask[]> {
  const planner = getGeminiModel().withStructuredOutput<{ tasks: ResearchTask[] }>(
    plannerSchema,
    { name: "ResearchPlan" }
  );

  const response = await planner.invoke(buildPlannerPrompt(company));
  return response.tasks?.length ? response.tasks.slice(0, 4) : defaultResearchPlan;
}

export async function collectResearch(
  company: string,
  plan: ResearchTask[]
): Promise<ResearchData> {
  const researcher = getGeminiModel().withStructuredOutput<ResearchData>(
    researchSchema,
    { name: "CompanyResearchData" }
  );

  return researcher.invoke(buildResearchPrompt(company, plan));
}
