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

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ spaceId: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { spaceId } = await context.params;

    const membership = await getMembership(userId, spaceId);

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const caseStudies = await prisma.caseStudy.findMany({
      where: { spaceId },
      include: { images: true },
      orderBy: { createdAt: "desc" },
    });

    const mapped = caseStudies.map((cs) => ({
      id: cs.id,
      spaceId: cs.spaceId,
      companyName: cs.companyName,
      client: cs.client,
      dateCompleted: cs.dateCompleted,
      industry: cs.industry,
      customIndustry: cs.customIndustry,
      challenge: cs.challenge,
      solution: cs.solution,
      results: cs.results,
      takeaways: cs.takeaways,
      generatedTitle: cs.generatedTitle,
      generatedChallenge: cs.generatedChallenge,
      generatedSolution: cs.generatedSolution,
      generatedResults: cs.generatedResults,
      images: cs.images.map((img) => ({
        id: img.id,
        src: img.src,
        caption: img.caption,
        section: img.section as CaseStudy["images"][number]["section"],
      })),
    }));

    return NextResponse.json(mapped);
  } catch (error) {
    console.error("Error fetching case studies", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ spaceId: string }> },
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { spaceId } = await context.params;

    const membership = await getMembership(userId, spaceId);

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (membership.role !== "ADMIN") {
      return NextResponse.json({ error: "Only admins can create case studies" }, { status: 403 });
    }

    const body = (await req.json()) as Omit<CaseStudy, "id" | "spaceId">;

    const created = await prisma.$transaction(async (tx) => {
      const cs = await tx.caseStudy.create({
        data: {
          spaceId,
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
        },
      });

      if (body.images && body.images.length > 0) {
        await tx.caseStudyImage.createMany({
          data: body.images.map((img) => ({
            caseStudyId: cs.id,
            src: img.src,
            caption: img.caption,
            section: img.section,
          })),
        });
      }

      return tx.caseStudy.findUnique({
        where: { id: cs.id },
        include: { images: true },
      });
    });

    if (!created) {
      return NextResponse.json(
        { error: "Failed to create case study" },
        { status: 500 },
      );
    }

    const mapped = {
      id: created.id,
      spaceId: created.spaceId,
      companyName: created.companyName,
      client: created.client,
      dateCompleted: created.dateCompleted,
      industry: created.industry,
      customIndustry: created.customIndustry,
      challenge: created.challenge,
      solution: created.solution,
      results: created.results,
      takeaways: created.takeaways,
      generatedTitle: created.generatedTitle,
      generatedChallenge: created.generatedChallenge,
      generatedSolution: created.generatedSolution,
      generatedResults: created.generatedResults,
      images: created.images.map((img) => ({
        id: img.id,
        src: img.src,
        caption: img.caption,
        section: img.section as CaseStudy["images"][number]["section"],
      })),
    };

    return NextResponse.json(mapped, { status: 201 });
  } catch (error) {
    console.error("Error creating case study", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
