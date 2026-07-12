"use client";

import { FormEvent, useEffect, useState } from "react";
import type { ResearchResult } from "@/lib/agent/state";
import { ResultsDisplay } from "./ResultsDisplay";

const exampleCompanies = ["AAPL", "TSLA", "RELIANCE.NS"];
const historyKey = "investment-agent-history";

type ApiResponse = {
  result?: ResearchResult;
  error?: string;
};

export function ResearchForm() {
  const [company, setCompany] = useState("AAPL");
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [history, setHistory] = useState<ResearchResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem(historyKey);
    if (!stored) return;

    try {
      const parsed = JSON.parse(stored) as ResearchResult[];
      const frame = window.requestAnimationFrame(() => {
        setHistory(parsed);
        setResult(parsed[0] ?? null);
      });

      return () => window.cancelAnimationFrame(frame);
    } catch {
      window.localStorage.removeItem(historyKey);
    }
  }, []);

  function saveHistory(nextResult: ResearchResult) {
    const nextHistory = [
      nextResult,
      ...history.filter((item) => item.id !== nextResult.id),
    ].slice(0, 5);

    setHistory(nextHistory);
    window.localStorage.setItem(historyKey, JSON.stringify(nextHistory));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ company }),
      });
      const payload = (await response.json()) as ApiResponse;

      if (!response.ok || !payload.result) {
        throw new Error(payload.error ?? "Research failed.");
      }

      setResult(payload.result);
      saveHistory(payload.result);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Research failed."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-[#f7f4ee] text-zinc-950 lg:grid-cols-[380px_1fr]">
      <aside className="flex flex-col border-r border-zinc-200 bg-white">
        <div className="border-b border-zinc-200 px-6 py-6">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
            LangGraph research agent
          </p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight">
            AI Investment Research
          </h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">
            Company input to research plan, structured analysis, and an
            invest/pass verdict.
          </p>
        </div>

        <form className="border-b border-zinc-200 p-6" onSubmit={handleSubmit}>
          <label className="text-sm font-medium text-zinc-700" htmlFor="company">
            Company or ticker
          </label>
          <div className="mt-2 flex gap-2">
            <input
              className="h-11 min-w-0 flex-1 rounded-md border border-zinc-300 bg-white px-3 text-sm outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              disabled={isLoading}
              id="company"
              onChange={(event) => setCompany(event.target.value)}
              placeholder="AAPL"
              value={company}
            />
            <button
              className="h-11 rounded-md bg-zinc-950 px-4 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-400"
              disabled={isLoading}
              type="submit"
            >
              {isLoading ? "Running" : "Run"}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            {exampleCompanies.map((example) => (
              <button
                className="rounded-md border border-zinc-200 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-teal-300 hover:text-teal-700"
                disabled={isLoading}
                key={example}
                onClick={() => setCompany(example)}
                type="button"
              >
                {example}
              </button>
            ))}
          </div>

          {error ? (
            <p className="mt-4 rounded-md bg-rose-50 p-3 text-sm leading-6 text-rose-800">
              {error}
            </p>
          ) : null}
        </form>

        <div className="flex-1 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">
              History
            </h2>
            <span className="text-xs font-medium text-zinc-400">
              {history.length}/5
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {history.length ? (
              history.map((item) => (
                <button
                  className="w-full rounded-md border border-zinc-200 p-3 text-left transition hover:border-teal-300 hover:bg-teal-50"
                  key={item.id}
                  onClick={() => setResult(item)}
                  type="button"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {item.companyName}
                    </p>
                    <span className="rounded bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-700">
                      {item.verdict}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-zinc-600">
                    {item.summary.length > 110
                      ? `${item.summary.slice(0, 110)}...`
                      : item.summary}
                  </p>
                </button>
              ))
            ) : (
              <p className="rounded-md bg-zinc-50 p-4 text-sm leading-6 text-zinc-500">
                Completed research runs will appear here.
              </p>
            )}
          </div>
        </div>
      </aside>

      <main className="bg-[#fbfaf7]">
        {isLoading ? (
          <section className="flex min-h-screen flex-col justify-center px-6 py-10 md:px-10">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              Agent running
            </p>
            <h2 className="mt-4 max-w-2xl text-4xl font-semibold text-zinc-950">
              Planning research, gathering findings, and weighing the final
              decision.
            </h2>
            <div className="mt-8 h-2 w-full max-w-xl overflow-hidden rounded-full bg-zinc-200">
              <div className="h-full w-1/2 animate-pulse rounded-full bg-teal-600" />
            </div>
          </section>
        ) : (
          <ResultsDisplay result={result} />
        )}
      </main>
    </div>
  );
}
