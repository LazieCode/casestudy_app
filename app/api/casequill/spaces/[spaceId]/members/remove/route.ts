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
      return NextResponse.json(
        { error: "Only admins can remove members" },
        { status: 403 },
      );
    }

    const targetMembership = space.memberships.find((m) => m.userId === userId);

    if (!targetMembership) {
      return NextResponse.json(
        { error: "Target user is not a member of this space" },
        { status: 404 },
      );
    }

    if (targetMembership.userId === space.ownerId) {
      return NextResponse.json(
        { error: "Cannot remove the owner from the space" },
        { status: 400 },
      );
    }

    if (targetMembership.userId === adminUserId) {
      return NextResponse.json(
        { error: "Admins cannot remove themselves" },
        { status: 400 },
      );
    }

    await prisma.spaceMembership.delete({
      where: { id: targetMembership.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error removing member", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
