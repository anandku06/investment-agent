import type { ResearchResult } from "@/lib/agent/state";

type ResultsDisplayProps = {
  result: ResearchResult | null;
};

function formatConfidence(confidence: number) {
  return `${Math.round(confidence * 100)}%`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export function ResultsDisplay({ result }: ResultsDisplayProps) {
  if (!result) {
    return (
      <section className="flex min-h-[460px] flex-col justify-center border-l border-zinc-200 px-6 py-10 md:px-10">
        <p className="text-sm font-medium uppercase tracking-[0.16em] text-zinc-500">
          Awaiting company
        </p>
        <h2 className="mt-4 max-w-xl text-3xl font-semibold text-zinc-950">
          Run a research pass to generate a verdict, reasoning, metrics, and
          diligence questions.
        </h2>
      </section>
    );
  }

  const verdictStyles =
    result.verdict === "Invest"
      ? "bg-emerald-50 text-emerald-800 ring-emerald-200"
      : "bg-rose-50 text-rose-800 ring-rose-200";

  return (
    <section className="border-l border-zinc-200 px-6 py-8 md:px-10">
      <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-sm font-medium text-zinc-500">
            {formatDate(result.createdAt)}
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-zinc-950">
            {result.companyName}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-7 text-zinc-600">
            {result.summary}
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <span
            className={`inline-flex h-10 items-center rounded-md px-3 text-sm font-semibold ring-1 ${verdictStyles}`}
          >
            {result.verdict}
          </span>
          <span className="inline-flex h-10 items-center rounded-md bg-zinc-100 px-3 text-sm font-semibold text-zinc-800 ring-1 ring-zinc-200">
            {formatConfidence(result.confidence)}
          </span>
        </div>
      </div>

      <div className="grid gap-6 py-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Reasoning
          </h3>
          <ul className="mt-4 space-y-3">
            {result.reasoning.map((item) => (
              <li
                className="rounded-md border border-zinc-200 bg-white p-4 text-sm leading-6 text-zinc-700"
                key={item}
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Key Metrics
          </h3>
          <div className="mt-4 grid gap-3">
            {result.metrics.map((metric) => (
              <div
                className="rounded-md border border-zinc-200 bg-zinc-50 p-4"
                key={`${metric.label}-${metric.value}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-zinc-600">
                    {metric.label}
                  </p>
                  <p className="text-right text-sm font-semibold text-zinc-950">
                    {metric.value}
                  </p>
                </div>
                <p className="mt-2 text-sm leading-6 text-zinc-600">
                  {metric.interpretation}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 border-t border-zinc-200 pt-6 lg:grid-cols-2">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Risks
          </h3>
          <ul className="mt-4 space-y-2 text-sm leading-6 text-zinc-700">
            {result.risks.map((risk) => (
              <li className="rounded-md bg-amber-50 p-3 text-amber-950" key={risk}>
                {risk}
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">
            Sources
          </h3>
          <ul className="mt-4 space-y-3">
            {result.sources.map((source) => (
              <li className="rounded-md border border-zinc-200 p-3" key={source.title}>
                <p className="text-sm font-semibold text-zinc-950">
                  {source.url ? (
                    <a
                      className="underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-900"
                      href={source.url}
                      rel="noreferrer"
                      target="_blank"
                    >
                      {source.title}
                    </a>
                  ) : (
                    source.title
                  )}
                </p>
                <p className="mt-1 text-sm leading-6 text-zinc-600">{source.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-6 border-t border-zinc-200 pt-6">
        <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Next Diligence
        </h3>
        <ul className="mt-4 grid gap-2 text-sm leading-6 text-zinc-700 md:grid-cols-2">
          {result.nextSteps.map((step) => (
            <li className="rounded-md bg-zinc-100 p-3" key={step}>
              {step}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
