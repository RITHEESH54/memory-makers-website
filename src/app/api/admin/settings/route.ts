
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const settings = await prisma.siteSetting.upsert({
      where: { id: "main" },
      update: {},
      create: {
        id: "main",
        businessName: "MEMORY MAKERS",
        websiteTitle: "MEMORY MAKERS",
      },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Settings fetch error:", error);

    return NextResponse.json(
      { message: "Unable to load settings." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const businessName =
      typeof body.businessName === "string"
        ? body.businessName.trim()
        : "";

    const websiteTitle =
      typeof body.websiteTitle === "string"
        ? body.websiteTitle.trim()
        : "";

    if (!businessName || !websiteTitle) {
      return NextResponse.json(
        { message: "Business name and website title are required." },
        { status: 400 }
      );
    }

    const optionalText = (value: unknown, maxLength: number) => {
      if (typeof value !== "string") return null;

      const trimmed = value.trim();

      if (trimmed.length > maxLength) {
        throw new Error("One or more fields are too long.");
      }

      return trimmed || null;
    };

    const settings = await prisma.siteSetting.upsert({
      where: { id: "main" },
      update: {
        businessName,
        businessEmail: optionalText(body.businessEmail, 254),
        businessPhone: optionalText(body.businessPhone, 30),
        businessAddress: optionalText(body.businessAddress, 500),
        websiteTitle,
        websiteDescription: optionalText(
          body.websiteDescription,
          1000
        ),
      },
      create: {
        id: "main",
        businessName,
        businessEmail: optionalText(body.businessEmail, 254),
        businessPhone: optionalText(body.businessPhone, 30),
        businessAddress: optionalText(body.businessAddress, 500),
        websiteTitle,
        websiteDescription: optionalText(
          body.websiteDescription,
          1000
        ),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Settings saved successfully.",
      settings,
    });
  } catch (error) {
    console.error("Settings save error:", error);

    return NextResponse.json(
      { message: "Unable to save settings." },
      { status: 500 }
    );
  }
}
