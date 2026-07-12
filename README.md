# AI Investment Research Agent

## Overview

This project is a full-stack Next.js application that takes a company name or ticker, runs a LangGraph-based research workflow, and returns an `Invest` or `Pass` decision with supporting reasoning.

The agent currently:

- creates a compact research plan
- gathers structured research on business quality, financials, sentiment, and risks
- makes a final investment decision with confidence, metrics, sources, and follow-up diligence steps

The product uses the assignment stack directly:

- `Next.js` for frontend and backend
- `LangChain.js` and `LangGraph.js` for the AI workflow
- `OpenRouter` as the LLM provider

## How to Run It

### Requirements

- Node.js
- an `OPENROUTER_API_KEY`

### Environment

Create `.env.local` in the project root:

```bash
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=~openai/gpt-latest
```

### Install and run

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

### Notes

- The main backend route is `POST /api/research`.
- The app stores the last few completed runs in browser local storage for quick replay.
- `OPENROUTER_MODEL` is optional; if omitted the app uses `~openai/gpt-latest`.
- If OpenRouter rate limits or quota kick in, the API returns a friendly retry message.

## How It Works

This is a single Next.js app with both UI and backend inside the App Router.

### Frontend

- [app/page.tsx](/E:/investment-agent/app/page.tsx) mounts the main workspace.
- [components/ResearchForm.tsx](/E:/investment-agent/components/ResearchForm.tsx) collects the company input, submits it to the backend, and keeps a short local history.
- [components/ResultsDisplay.tsx](/E:/investment-agent/components/ResultsDisplay.tsx) renders the final verdict, reasoning, metrics, sources, and next steps.

### Backend

- [app/api/research/route.ts](/E:/investment-agent/app/api/research/route.ts) is the backend entry point.
- It validates the request, runs the investment agent, and returns structured JSON.
- This satisfies the assignment's backend requirement without needing a separate Express or Nest server.

### AI workflow

- [lib/agent/state.ts](/E:/investment-agent/lib/agent/state.ts) defines the typed LangGraph state.
- [lib/agent/tools.ts](/E:/investment-agent/lib/agent/tools.ts) handles planning and research collection through structured LLM calls.
- [lib/agent/graph.ts](/E:/investment-agent/lib/agent/graph.ts) wires the nodes together as `planner -> researcher -> decider`.
- [lib/agent/prompts.ts](/E:/investment-agent/lib/agent/prompts.ts) contains the prompt builders and structured output schema.

The graph flow is:

1. User submits a company or ticker.
2. `POST /api/research` starts the LangGraph workflow.
3. The planner node creates research tasks.
4. The researcher node gathers structured findings.
5. The decider node returns the final `Invest` or `Pass` output.
6. The frontend displays the response and stores it locally for history.

## Key Decisions and Trade-offs

- I used `Next.js` for both frontend and backend because the assignment explicitly allows it, and it keeps the product easy to run and deploy.
- I kept the backend as route handlers plus `lib/agent/*` rather than a separate Node service. This is simpler while still giving clear backend architecture.
- I used `LangGraph` even though the workflow is small, because the assignment asked for `LangChain.js / LangGraph.js` and it makes the agent steps explicit and extensible.
- I chose structured outputs instead of free-form text so the UI can reliably render metrics, sources, risks, and verdicts.
- I did not add a database yet. For the current scope, browser-local history is enough to demonstrate end-to-end functionality and keep the MVP tight.
- I did not integrate live search / finance APIs yet. The current version relies on OpenRouter-routed LLM synthesis and clearly marks some metrics as needing verification.

## Example Runs

These runs were generated through the live app during development.

### AAPL

- Verdict: `Invest`
- Confidence: `0.75`
- Summary: Apple shows a strong moat through ecosystem lock-in, premium brand strength, and growing services revenue, while the main risks are regulatory pressure and geopolitical exposure.
- Example reasoning:
  - strong brand loyalty and ecosystem lock-in
  - growing high-margin services segment
  - premium pricing power
- Example diligence steps:
  - verify latest quarterly revenue, gross margins, and free cash flow
  - monitor regulatory and antitrust developments
  - assess supply-chain diversification progress

### TSLA

- Verdict: `Pass`
- Confidence: `0.70`
- Summary: Tesla has strong technology and brand advantages, but near-term concerns around competition, softer demand, valuation pressure, and FSD regulation make the current risk-reward less attractive.
- Example reasoning:
  - rising EV competition is pressuring pricing and margins
  - weaker-than-expected deliveries signaled demand softness
  - FSD and Autopilot regulatory scrutiny adds legal and reputational risk
- Example diligence steps:
  - verify free cash flow from the latest filing
  - track competitor pricing and market share
  - monitor regulatory outcomes around FSD / Autopilot

## What I Would Improve with More Time

- add grounded web search and financial APIs for fresher, more verifiable inputs
- persist sessions with Prisma + SQLite/Postgres instead of only local browser history
- stream intermediate graph progress to the UI
- add charts for financial metrics and trend comparison
- expand to multi-agent specialization for business, financials, and risk
- add evaluation and tracing with LangSmith

## AI Usage

AI usage was mandatory for this assignment, and I used AI heavily during implementation for architecture iteration, prompt design, debugging, and code generation.

If submitting for bonus points, include the relevant LLM chat/session logs alongside the code zip.
