
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const [count, enquiries] = await Promise.all([
      prisma.enquiry.count({
        where: { status: "PENDING" },
      }),

      prisma.enquiry.findMany({
        where: { status: "PENDING" },
        select: {
          id: true,
          name: true,
          eventType: true,
          createdAt: true,
          status: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 5,
      }),
    ]);

    return NextResponse.json({
      count,
      enquiries,
    });
  } catch (error) {
    console.error("Notifications error:", error);

    return NextResponse.json(
      { message: "Unable to load notifications." },
      { status: 500 }
    );
  }
}
