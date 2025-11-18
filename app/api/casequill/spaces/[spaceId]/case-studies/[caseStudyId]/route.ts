import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { CaseStudy } from "@/lib/casequill/types";

async function getMembership(userId: string, spaceId: string) {
  return prisma.spaceMembership.findFirst({
    where: { userId, spaceId },
  });
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ spaceId: string; caseStudyId: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { spaceId, caseStudyId } = await context.params;

    const membership = await getMembership(userId, spaceId);

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (membership.role !== "ADMIN") {
      return NextResponse.json({ error: "Only admins can edit case studies" }, { status: 403 });
    }

    const existing = await prisma.caseStudy.findUnique({
      where: { id: caseStudyId },
      include: { images: true },
    });

    if (!existing || existing.spaceId !== spaceId) {
      return NextResponse.json({ error: "Case study not found" }, { status: 404 });
    }

    const body = (await req.json()) as Omit<CaseStudy, "id" | "spaceId">;

    const updated = await prisma.caseStudy.update({
      where: { id: caseStudyId },
      data: {
        companyName: body.companyName,
        client: body.client,
        dateCompleted: body.dateCompleted,
        industry: body.industry,
        customIndustry: body.customIndustry,
        challenge: body.challenge,
        solution: body.solution,
        results: body.results,
        takeaways: body.takeaways,
        generatedTitle: body.generatedTitle,
        generatedChallenge: body.generatedChallenge,
        generatedSolution: body.generatedSolution,
        generatedResults: body.generatedResults,
        images: {
          deleteMany: {},
          create: body.images.map((img) => ({
            src: img.src,
            caption: img.caption,
            section: img.section,
          })),
        },
      },
      include: { images: true },
    });

    const mapped = {
      id: updated.id,
      spaceId: updated.spaceId,
      companyName: updated.companyName,
      client: updated.client,
      dateCompleted: updated.dateCompleted,
      industry: updated.industry,
      customIndustry: updated.customIndustry,
      challenge: updated.challenge,
      solution: updated.solution,
      results: updated.results,
      takeaways: updated.takeaways,
      generatedTitle: updated.generatedTitle,
      generatedChallenge: updated.generatedChallenge,
      generatedSolution: updated.generatedSolution,
      generatedResults: updated.generatedResults,
      images: updated.images.map((img) => ({
        id: img.id,
        src: img.src,
        caption: img.caption,
        section: img.section as CaseStudy["images"][number]["section"],
      })),
    };

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("Error updating case study", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
