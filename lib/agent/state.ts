import { Annotation } from "@langchain/langgraph";

export type Verdict = "Invest" | "Pass";

export type ResearchMetric = {
  label: string;
  value: string;
  interpretation: string;
};

export type ResearchSource = {
  title: string;
  url?: string;
  note: string;
};

export type ResearchTask = {
  area: "business" | "financials" | "news" | "risk";
  question: string;
};

export type ResearchData = {
  overview: string;
  industry: string;
  products: string[];
  competitiveAdvantages: string[];
  metrics: ResearchMetric[];
  risks: string[];
  sentiment: string;
  sources: ResearchSource[];
};

export type ResearchResult = {
  id: string;
  companyName: string;
  verdict: Verdict;
  confidence: number;
  summary: string;
  reasoning: string[];
  metrics: ResearchMetric[];
  sources: ResearchSource[];
  risks: string[];
  nextSteps: string[];
  createdAt: string;
};

// LangGraph state is the shared object passed through every node.
export const AgentState = Annotation.Root({
  company: Annotation<string>(),
  plan: Annotation<ResearchTask[]>({
    reducer: (_left, right) => right,
    default: () => [],
  }),
  researchData: Annotation<ResearchData | undefined>(),
  finalResult: Annotation<ResearchResult | undefined>(),
});

export type AgentStateType = typeof AgentState.State;
