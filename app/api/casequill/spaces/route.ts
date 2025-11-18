import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const ownedSpaces = await prisma.space.findMany({
      where: { ownerId: userId },
      include: { memberships: true },
    });

    const memberSpaces = await prisma.space.findMany({
      where: {
        memberships: {
          some: {
            userId,
          },
        },
      },
      include: { memberships: true },
    });

    const mapSpace = (space: any) => {
      const membership = space.memberships.find((m: any) => m.userId === userId);
      return {
        id: space.id,
        name: space.name,
        spaceCode: space.spaceCode,
        ownerId: space.ownerId,
        memberIds: space.memberships.map((m: any) => m.userId),
        role: membership?.role ?? "USER",
      };
    };

    const owned = ownedSpaces.map(mapSpace);
    const shared = memberSpaces
      .filter((s) => s.ownerId !== userId)
      .map(mapSpace);

    return NextResponse.json({ owned, shared });
  } catch (error) {
    console.error("Error fetching spaces", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const { name } = await req.json();

    if (!name || typeof name !== "string") {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const spaceCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const space = await prisma.space.create({
      data: {
        name,
        spaceCode,
        ownerId: userId,
        memberships: {
          create: {
            userId,
            role: "ADMIN",
          },
        },
      },
      include: { memberships: true },
    });

    const membership = space.memberships.find((m) => m.userId === userId);

    return NextResponse.json({
      id: space.id,
      name: space.name,
      spaceCode: space.spaceCode,
      ownerId: space.ownerId,
      memberIds: space.memberships.map((m) => m.userId),
      role: membership?.role ?? "ADMIN",
    });
  } catch (error) {
    console.error("Error creating space", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
