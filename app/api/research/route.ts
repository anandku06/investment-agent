import { runInvestmentResearch } from "@/lib/agent/graph";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { company?: unknown };
    const company = typeof body.company === "string" ? body.company.trim() : "";

    if (company.length < 2) {
      return Response.json(
        { error: "Enter a company name or ticker with at least 2 characters." },
        { status: 400 }
      );
    }

    const result = await runInvestmentResearch(company);
    return Response.json({ result });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to run research.";
    const missingKey = message.includes("GOOGLE_API_KEY");
    const quotaExceeded =
      message.includes("429 Too Many Requests") ||
      message.toLowerCase().includes("quota exceeded");

    return Response.json(
      {
        error: missingKey
          ? "Set GOOGLE_API_KEY in .env.local before running live research."
          : quotaExceeded
            ? "Gemini API quota is temporarily exhausted. Wait a moment and retry, or switch to a paid plan / different model."
            : message,
      },
      { status: missingKey || quotaExceeded ? 500 : 400 }
    );
  }
}
