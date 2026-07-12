# Project Conversation Log

## Project Goal

Build an AI investment research agent for the assignment using Next.js App Router, LangChain, and LangGraph. The app should take a company name or ticker, research it, and return an `Invest` or `Pass` verdict with reasoning.

## What We Learned From the Assignment

- The assignment allows `React or Next.js` for the frontend and `Node.js or Next.js` for the backend.
- A separate backend service is not required if the backend logic lives in Next.js route handlers.
- The submission should include:
  - overview
  - how to run it
  - how it works
  - key decisions and trade-offs
  - example runs
  - what to improve with more time
- AI usage is mandatory and should be documented.

## Architecture Decisions

- Use Next.js App Router as a full-stack app.
- Keep the backend in `app/api/research/route.ts`.
- Keep the agent logic in `lib/agent/*`.
- Keep the UI in `app/page.tsx` plus `components/*`.
- Use structured outputs so the UI can render verdict, reasoning, metrics, risks, and sources reliably.
- Keep browser local storage history for the first MVP instead of adding Prisma immediately.

## Provider Changes

The model provider changed a few times while we were iterating:

1. Gemini was used first because the repo already had LangChain Gemini support.
2. Groq was then adopted because the assignment allows any LLM provider and Groq was supported by the docs.
3. OpenRouter became the active provider after you decided to use it.
4. Gemini support was kept as a commented fallback reference in `lib/llm.ts`.

Current setup:

- Active provider: OpenRouter
- Env vars: `OPENROUTER_API_KEY` and optional `OPENROUTER_MODEL`
- Commented fallback: Gemini config in `lib/llm.ts`

## Important Files

- `app/api/research/route.ts`
- `lib/agent/graph.ts`
- `lib/agent/tools.ts`
- `lib/agent/prompts.ts`
- `lib/agent/state.ts`
- `lib/llm.ts`
- `components/ResearchForm.tsx`
- `components/ResultsDisplay.tsx`
- `README.md`

## Folder Cleanup

- The unused `prompts/` folder was removed.
- The throwaway `app/api/test` route was removed.
- The active prompt logic now lives in `lib/agent/prompts.ts`.

## Bug That Came Up

We hit this runtime error:

`getModel is not a function`

Cause:

- `lib/llm.ts` temporarily exported `getModel` as an object instead of a function.
- `lib/agent/graph.ts` and other code called it like a function.

Fix:

- Restore `export function getModel()`.
- Return a provider instance from that function.

## Verification

We checked the project repeatedly after each major change.

Confirmed working:

- `npm run lint`
- `npm run build`

## Environment Notes

Current runtime env setup:

```bash
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_MODEL=openai/gpt-4o
```

Optional commented Gemini config is still present in `.env.example` and `lib/llm.ts`.

## Example Output

We captured working example runs during development:

- `AAPL` returned `Invest`
- `TSLA` returned `Pass`

## Current State

- The app is a working Next.js full-stack MVP.
- The backend route is real and does the research work.
- The UI shows results and stores recent runs locally.
- The repo now supports OpenRouter actively, with Gemini retained only as a commented fallback reference.

## Next Natural Improvements

- Add live financial and news tools.
- Persist results in a database.
- Stream intermediate agent progress into the UI.
- Add clearer setup messaging for missing API keys.
