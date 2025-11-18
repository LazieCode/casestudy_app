import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { spaceCode } = await req.json();

    if (!spaceCode || typeof spaceCode !== "string") {
      return NextResponse.json({ error: "spaceCode is required" }, { status: 400 });
    }

    const normalizedCode = spaceCode.toUpperCase().trim();

    const space = await prisma.space.findUnique({
      where: { spaceCode: normalizedCode },
      include: { memberships: true },
    });

    if (!space) {
      return NextResponse.json({ error: "Invalid space code" }, { status: 404 });
    }

    const existingMembership = space.memberships.find((m) => m.userId === userId);

    if (existingMembership) {
      return NextResponse.json({ error: "You are already a member of this space" }, { status: 400 });
    }

    const membership = await prisma.spaceMembership.create({
      data: {
        spaceId: space.id,
        userId,
        role: "USER",
      },
    });

    const updatedSpace = {
      id: space.id,
      name: space.name,
      spaceCode: space.spaceCode,
      ownerId: space.ownerId,
      memberIds: [...space.memberships.map((m) => m.userId), membership.userId],
      role: membership.role,
    };

    return NextResponse.json(updatedSpace);
  } catch (error) {
    console.error("Error joining space", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
