import type { ResearchData, ResearchResult, ResearchTask } from "./state";

export const researchResultSchema = {
  title: "InvestmentResearchResult",
  type: "object",
  properties: {
    verdict: {
      type: "string",
      enum: ["Invest", "Pass"],
      description: "Final recommendation for a long-term investor.",
    },
    confidence: {
      type: "number",
      description: "Confidence from 0 to 1.",
    },
    summary: {
      type: "string",
      description: "Concise investment thesis.",
    },
    reasoning: {
      type: "array",
      items: { type: "string" },
      description: "Major reasons supporting the verdict.",
    },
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
    risks: {
      type: "array",
      items: { type: "string" },
    },
    nextSteps: {
      type: "array",
      items: { type: "string" },
      description: "Follow-up diligence items before investing real money.",
    },
  },
  required: [
    "verdict",
    "confidence",
    "summary",
    "reasoning",
    "metrics",
    "risks",
    "nextSteps",
  ],
} as const;

export function buildPlannerPrompt(company: string) {
  return `Create a compact research plan for ${company}.

Return 4 tasks only, one each for business, financials, news, and risk.
Each task should be concrete enough for an investment analyst to answer.`;
}

export function buildResearchPrompt(company: string, plan: ResearchTask[]) {
  return `Research ${company} as an investment candidate.

Use this plan:
${plan.map((task) => `- ${task.area}: ${task.question}`).join("\n")}

Return grounded, cautious findings. If live data is unavailable, say what must be verified rather than inventing exact numbers.`;
}

export function buildDecisionPrompt(company: string, research: ResearchData) {
  return `You are an experienced investment analyst. Decide whether to Invest or Pass on ${company}.

Research data:
${JSON.stringify(research, null, 2)}

Rules:
- Prefer factual, concise reasoning.
- Mention uncertainty when data needs verification.
- Do not provide personalized financial advice.
- Return only the structured object requested by the schema.`;
}

export const defaultResearchPlan: ResearchTask[] = [
  {
    area: "business",
    question: "What does the company do, and what products or segments drive value?",
  },
  {
    area: "financials",
    question: "What financial metrics should be checked before making a decision?",
  },
  {
    area: "news",
    question: "What recent catalysts or sentiment could affect the investment case?",
  },
  {
    area: "risk",
    question: "What are the biggest competitive, valuation, execution, and regulatory risks?",
  },
];

export function normalizeResult(
  companyName: string,
  partial: Omit<ResearchResult, "id" | "companyName" | "createdAt" | "sources">
): ResearchResult {
  return {
    ...partial,
    id: crypto.randomUUID(),
    companyName,
    createdAt: new Date().toISOString(),
    sources: [],
  };
}
