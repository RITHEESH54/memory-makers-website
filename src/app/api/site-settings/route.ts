
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await prisma.siteSetting.findUnique({
      where: { id: "main" },
      select: {
        businessName: true,
        businessEmail: true,
        businessPhone: true,
        businessAddress: true,
      },
    });

    return NextResponse.json(
      settings || {
        businessName: "MEMORY MAKERS",
        businessEmail: null,
        businessPhone: null,
        businessAddress: null,
      }
    );
  } catch (error) {
    console.error("Public settings error:", error);

    return NextResponse.json(
      { message: "Unable to load business information." },
      { status: 500 }
    );
  }
}
