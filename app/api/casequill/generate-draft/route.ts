import { NextRequest, NextResponse } from "next/server";
import { generateCaseStudyDraft } from "@/lib/casequill/geminiService";
import { CaseStudy } from "@/lib/casequill/types";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<CaseStudy>;
    const result = await generateCaseStudyDraft(body);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error("Error in generate-draft API:", error);
    return NextResponse.json(
      {
        error: error?.message || "Failed to generate AI draft. Please try again.",
      },
      { status: 500 },
    );
  }
}
