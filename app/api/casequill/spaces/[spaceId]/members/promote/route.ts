import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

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

    const adminUserId = session.user.id;
    const { spaceId } = await context.params;
    const { userId } = await req.json();

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const space = await prisma.space.findUnique({
      where: { id: spaceId },
      include: { memberships: true },
    });

    if (!space) {
      return NextResponse.json({ error: "Space not found" }, { status: 404 });
    }

    const isOwner = space.ownerId === adminUserId;
    const adminMembership = space.memberships.find(
      (m) => m.userId === adminUserId && m.role === "ADMIN",
    );

    if (!isOwner && !adminMembership) {
      return NextResponse.json({ error: "Only admins can change roles" }, { status: 403 });
    }

    const targetMembership = space.memberships.find((m) => m.userId === userId);

    if (!targetMembership) {
      return NextResponse.json({ error: "Target user is not a member of this space" }, { status: 404 });
    }

    const updated = await prisma.spaceMembership.update({
      where: { id: targetMembership.id },
      data: { role: "ADMIN" },
    });

    return NextResponse.json({
      id: updated.id,
      spaceId: updated.spaceId,
      userId: updated.userId,
      role: updated.role,
    });
  } catch (error) {
    console.error("Error promoting member", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
