import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ spaceId: string; caseStudyId: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { spaceId, caseStudyId } = await context.params;
    const userId = session.user.id;

    const membership = await prisma.spaceMembership.findFirst({
      where: { userId, spaceId },
    });

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const caseStudy = await prisma.caseStudy.findUnique({
      where: { id: caseStudyId },
      include: { images: true, space: true },
    });

    if (!caseStudy || caseStudy.spaceId !== spaceId) {
      return NextResponse.json({ error: "Case study not found" }, { status: 404 });
    }

    const industry =
      caseStudy.industry === "Other"
        ? caseStudy.customIndustry
        : caseStudy.industry;

    const lines: string[] = [];
    lines.push(`# ${caseStudy.generatedTitle}`);
    lines.push("");
    lines.push(`**Company:** ${caseStudy.companyName}`);
    lines.push(`**Client:** ${caseStudy.client}`);
    lines.push(`**Date Completed:** ${caseStudy.dateCompleted}`);
    lines.push(`**Industry:** ${industry}`);
    if (caseStudy.space?.name) {
      lines.push(`**Space:** ${caseStudy.space.name}`);
    }
    lines.push("");
    lines.push("## Challenge");
    lines.push(caseStudy.generatedChallenge || caseStudy.challenge);
    lines.push("");
    lines.push("## Solution");
    lines.push(caseStudy.generatedSolution || caseStudy.solution);
    lines.push("");
    lines.push("## Results");
    lines.push(caseStudy.generatedResults || caseStudy.results);
    lines.push("");
    lines.push("## Takeaways");
    lines.push(caseStudy.takeaways);

    if (caseStudy.images.length > 0) {
      lines.push("");
      lines.push("## Images");
      caseStudy.images.forEach((img, index) => {
        const label = img.caption || `Image ${index + 1}`;
        lines.push(`- [${img.section}] ${label}`);
      });
    }

    const report = lines.join("\n");

    const safeName =
      caseStudy.companyName.toLowerCase().replace(/[^a-z0-9]+/g, "-") ||
      "case-study";

    return new NextResponse(report, {
      status: 200,
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${safeName}-report.md"`,
      },
    });
  } catch (error) {
    console.error("Error generating case study report", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
