
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";

// CREATE NEW ENQUIRY
export async function POST(request: Request) {
  try {
    const body = await request.json();

    const {
      name,
      email,
      phone,
      eventType,
      eventDate,
      location,
      venue,
      address,
      selectedServices,
      message,
    } = body;

    // Validate required fields
    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof phone !== "string" ||
      !phone.trim()
    ) {
      return NextResponse.json(
        { error: "Name and phone are required." },
        { status: 400 }
      );
    }

    if (
      email !== undefined &&
      email !== null &&
      typeof email !== "string"
    ) {
      return NextResponse.json(
        { error: "Invalid email." },
        { status: 400 }
      );
    }

    if (
      selectedServices !== undefined &&
      (!Array.isArray(selectedServices) ||
        !selectedServices.every(
          (item) => typeof item === "string"
        ))
    ) {
      return NextResponse.json(
        { error: "Invalid selected services." },
        { status: 400 }
      );
    }

    // Save enquiry in PostgreSQL
    const enquiry = await prisma.enquiry.create({
      data: {
        name: name.trim(),
        phone: phone.trim(),
        email: email?.trim() || null,
        eventType: eventType || null,
        eventDate: eventDate || null,
        location: location || null,
        venue: venue || null,
        address: address || null,
        selectedServices: selectedServices || [],
        message: message || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Enquiry submitted successfully.",
        enquiry,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Enquiry API error:", error);

    return NextResponse.json(
      { error: "Unable to save enquiry." },
      { status: 500 }
    );
  }
}

// GET ALL ENQUIRIES (ADMIN ONLY)
export async function GET() {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 401 }
      );
    }

    const enquiries = await prisma.enquiry.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({
      success: true,
      enquiries,
    });

  } catch (error) {
    console.error("Fetch enquiries error:", error);

    return NextResponse.json(
      { error: "Unable to fetch enquiries." },
      { status: 500 }
    );
  }
}

// UPDATE ENQUIRY STATUS (ADMIN ONLY)
export async function PATCH(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id, status } = body;

    const allowedStatuses = [
      "PENDING",
      "CONTACTED",
      "CONFIRMED",
      "COMPLETED",
      "CANCELLED",
    ];

    if (
      typeof id !== "string" ||
      !id.trim() ||
      !allowedStatuses.includes(status)
    ) {
      return NextResponse.json(
        { error: "Invalid enquiry ID or status." },
        { status: 400 }
      );
    }

    const enquiry = await prisma.enquiry.update({
      where: { id },
      data: { status },
    });

    return NextResponse.json({
      success: true,
      message: "Enquiry status updated successfully.",
      enquiry,
    });

  } catch (error) {
    console.error("Update enquiry status error:", error);

    return NextResponse.json(
      { error: "Unable to update enquiry status." },
      { status: 500 }
    );
  }
}
