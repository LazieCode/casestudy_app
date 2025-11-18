import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      include: {
        memberships: {
          include: { user: true },
        },
      },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    const membership = space.memberships.find((m) => m.userId === userId);

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const members = space.memberships.map((m) => ({
      id: m.id,
      userId: m.userId,
      email: m.user.email,
      name: m.user.name,
      role: m.role,
      isOwner: m.userId === space.ownerId,
    }));

    return NextResponse.json(members);
  } catch (error) {
    console.error("Error fetching space members", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
