import { END, START, StateGraph } from "@langchain/langgraph";
import { getGeminiModel } from "@/lib/gemini";
import { buildDecisionPrompt, researchResultSchema } from "./prompts";
import { AgentState, type AgentStateType, type ResearchResult } from "./state";
import { collectResearch, planResearch } from "./tools";

async function plannerNode(state: AgentStateType) {
  return {
    plan: await planResearch(state.company),
  };
}

async function researcherNode(state: AgentStateType) {
  return {
    researchData: await collectResearch(state.company, state.plan),
  };
}

async function deciderNode(state: AgentStateType) {
  if (!state.researchData) {
    throw new Error("Research data is required before a verdict can be made.");
  }

  const decider = getGeminiModel().withStructuredOutput<
    Omit<ResearchResult, "id" | "companyName" | "createdAt" | "sources">
  >(researchResultSchema, { name: "InvestmentResearchResult" });

  const decision = await decider.invoke(
    buildDecisionPrompt(state.company, state.researchData)
  );

  const confidence = Math.max(0, Math.min(1, Number(decision.confidence) || 0));

  return {
    finalResult: {
      ...decision,
      confidence,
      id: crypto.randomUUID(),
      companyName: state.company,
      createdAt: new Date().toISOString(),
      metrics: decision.metrics?.length
        ? decision.metrics
        : state.researchData.metrics,
      risks: decision.risks?.length ? decision.risks : state.researchData.risks,
      sources: state.researchData.sources,
    } satisfies ResearchResult,
  };
}

// Nodes are functions; edges are the controlled execution order.
const graph = new StateGraph(AgentState)
  .addNode("planner", plannerNode)
  .addNode("researcher", researcherNode)
  .addNode("decider", deciderNode)
  .addEdge(START, "planner")
  .addEdge("planner", "researcher")
  .addEdge("researcher", "decider")
  .addEdge("decider", END)
  .compile();

export async function runInvestmentResearch(company: string) {
  const trimmedCompany = company.trim();

  if (!trimmedCompany) {
    throw new Error("Company name is required.");
  }

  const state = await graph.invoke({
    company: trimmedCompany,
  });

  if (!state.finalResult) {
    throw new Error("The research agent did not return a final result.");
  }

  return state.finalResult;
}
