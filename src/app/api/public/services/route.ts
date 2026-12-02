
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const services = await prisma.service.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        category: true,
      },
      orderBy: {
        sortOrder: "asc",
      },
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error("Public services fetch error:", error);

    return NextResponse.json(
      { message: "Unable to load services." },
      { status: 500 }
    );
  }
}
