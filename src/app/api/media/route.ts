import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { deleteUnusedBlob } from "@/lib/blob-cleanup";

export const runtime = "nodejs";

const validCategories = ["games", "photos", "gifts"];
const validTypes = ["image", "video"];

function validMediaUrl(value: string) {
  if (value.startsWith("/uploads/")) return true;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

// GET: Retrieve all media
export async function GET() {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const media = await prisma.media.findMany({
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(media);
  } catch (error) {
    console.error("Media fetch error:", error);

    return NextResponse.json(
      { message: "Failed to fetch media" },
      { status: 500 }
    );
  }
}

// POST: Add new media
export async function POST(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const title =
      typeof body.title === "string" ? body.title.trim() : "";

    const category = body.category;
    const type = body.type;
    const url = body.url;

    if (
      !title ||
      !validCategories.includes(category) ||
      !validTypes.includes(type) ||
      typeof url !== "string" ||
      !validMediaUrl(url)
    ) {
      return NextResponse.json(
        { message: "Please provide valid media details." },
        { status: 400 }
      );
    }

    const media = await prisma.media.create({
      data: {
        title,
        category,
        type,
        url,
      },
    });

    return NextResponse.json(
      { success: true, media },
      { status: 201 }
    );
  } catch (error) {
    console.error("Media creation error:", error);

    return NextResponse.json(
      { message: "Failed to add media" },
      { status: 500 }
    );
  }
}

// PATCH: Update media
export async function PATCH(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id } = body;

    if (typeof id !== "string" || !id) {
      return NextResponse.json(
        { message: "Media ID is required." },
        { status: 400 }
      );
    }

    const data: {
      title?: string;
      category?: string;
      type?: string;
      url?: string;
      isActive?: boolean;
      sortOrder?: number;
    } = {};

    if (body.title !== undefined) {
      if (typeof body.title !== "string" || !body.title.trim()) {
        return NextResponse.json(
          { message: "Invalid title." },
          { status: 400 }
        );
      }

      data.title = body.title.trim();
    }

    if (body.category !== undefined) {
      if (!validCategories.includes(body.category)) {
        return NextResponse.json(
          { message: "Invalid category." },
          { status: 400 }
        );
      }

      data.category = body.category;
    }

    if (body.type !== undefined) {
      if (!validTypes.includes(body.type)) {
        return NextResponse.json(
          { message: "Invalid media type." },
          { status: 400 }
        );
      }

      data.type = body.type;
    }

    if (body.url !== undefined) {
      if (
        typeof body.url !== "string" ||
        !validMediaUrl(body.url)
      ) {
        return NextResponse.json(
          { message: "Invalid media URL." },
          { status: 400 }
        );
      }

      data.url = body.url;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { message: "Invalid visibility setting." },
          { status: 400 }
        );
      }

      data.isActive = body.isActive;
    }

    if (body.sortOrder !== undefined) {
      if (
        !Number.isInteger(body.sortOrder) ||
        body.sortOrder < 0
      ) {
        return NextResponse.json(
          { message: "Invalid display order." },
          { status: 400 }
        );
      }

      data.sortOrder = body.sortOrder;
    }

    const media = await prisma.media.update({
      where: { id },
      data,
    });

    return NextResponse.json({
      success: true,
      media,
    });
  } catch (error) {
    console.error("Media update error:", error);

    return NextResponse.json(
      { message: "Failed to update media" },
      { status: 500 }
    );
  }
}

// DELETE: Remove media and optionally clean up Blob storage
export async function DELETE(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (typeof body.id !== "string" || !body.id) {
      return NextResponse.json(
        { message: "Media ID is required." },
        { status: 400 }
      );
    }

    const media = await prisma.media.delete({
      where: { id: body.id },
    });

    let blobDeleted = false;

    if (process.env.ENABLE_BLOB_CLEANUP === "true") {
      blobDeleted = await deleteUnusedBlob(media.url);
    }

    return NextResponse.json({
      success: true,
      blobDeleted,
    });
  } catch (error) {
    console.error("Media deletion error:", error);

    return NextResponse.json(
      { message: "Failed to delete media" },
      { status: 500 }
    );
  }
}