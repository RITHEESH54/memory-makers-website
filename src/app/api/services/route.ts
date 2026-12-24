import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAdminSession } from "@/lib/auth";
import { deleteUnusedBlob } from "@/lib/blob-cleanup";

export const runtime = "nodejs";

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string")
  );
}

function validPrice(value: unknown) {
  return (
    value === null ||
    (typeof value === "number" &&
      Number.isFinite(value) &&
      value >= 0)
  );
}

function validOptionalText(value: unknown) {
  return value === null || typeof value === "string";
}

type ServiceMedia = {
  image: string | null;
  galleryImages: string[];
  videoUrl: string | null;
};

function getMediaUrls(service: ServiceMedia): string[] {
  return [
    ...new Set(
      [
        service.image,
        ...service.galleryImages,
        service.videoUrl,
      ].filter(
        (url): url is string =>
          typeof url === "string" && url.trim().length > 0
      )
    ),
  ];
}

async function cleanupMedia(urls: string[]) {
  if (process.env.ENABLE_BLOB_CLEANUP !== "true") {
    return;
  }

  for (const url of new Set(urls)) {
    await deleteUnusedBlob(url);
  }
}

// GET: Fetch all services
export async function GET() {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const services = await prisma.service.findMany({
      orderBy: [
        { sortOrder: "asc" },
        { createdAt: "desc" },
      ],
    });

    return NextResponse.json(services);
  } catch (error) {
    console.error("Get services error:", error);

    return NextResponse.json(
      { error: "Unable to fetch services." },
      { status: 500 }
    );
  }
}

// POST: Create a service
export async function POST(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    const {
      name,
      category,
      description,
      price,
      image,
      galleryImages,
      videoUrl,
      features,
      isActive,
      sortOrder,
    } = body;

    if (
      typeof name !== "string" ||
      !name.trim() ||
      typeof category !== "string" ||
      !category.trim()
    ) {
      return NextResponse.json(
        { error: "Service name and category are required." },
        { status: 400 }
      );
    }

    if (
      price !== undefined &&
      price !== null &&
      !validPrice(price)
    ) {
      return NextResponse.json(
        { error: "Invalid price." },
        { status: 400 }
      );
    }

    if (
      description !== undefined &&
      !validOptionalText(description)
    ) {
      return NextResponse.json(
        { error: "Invalid description." },
        { status: 400 }
      );
    }

    if (
      image !== undefined &&
      !validOptionalText(image)
    ) {
      return NextResponse.json(
        { error: "Invalid image URL." },
        { status: 400 }
      );
    }

    if (
      videoUrl !== undefined &&
      !validOptionalText(videoUrl)
    ) {
      return NextResponse.json(
        { error: "Invalid video URL." },
        { status: 400 }
      );
    }

    if (
      galleryImages !== undefined &&
      !isStringArray(galleryImages)
    ) {
      return NextResponse.json(
        { error: "Invalid gallery images." },
        { status: 400 }
      );
    }

    if (
      features !== undefined &&
      !isStringArray(features)
    ) {
      return NextResponse.json(
        { error: "Invalid features list." },
        { status: 400 }
      );
    }

    if (
      isActive !== undefined &&
      typeof isActive !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Invalid active status." },
        { status: 400 }
      );
    }

    if (
      sortOrder !== undefined &&
      (!Number.isInteger(sortOrder) || sortOrder < 0)
    ) {
      return NextResponse.json(
        { error: "Invalid sort order." },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        name: name.trim(),
        category: category.trim(),
        description: description ?? null,
        price: price ?? null,
        image: image ?? null,
        galleryImages: galleryImages ?? [],
        videoUrl: videoUrl ?? null,
        features: features ?? [],
        isActive: isActive ?? true,
        sortOrder: sortOrder ?? 0,
      },
    });

    return NextResponse.json(service, { status: 201 });
  } catch (error) {
    console.error("Create service error:", error);

    return NextResponse.json(
      { error: "Unable to create service." },
      { status: 500 }
    );
  }
}

// PATCH: Update a service
export async function PATCH(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { id } = body;

    if (typeof id !== "string" || !id.trim()) {
      return NextResponse.json(
        { error: "Service ID is required." },
        { status: 400 }
      );
    }

    const data: {
      name?: string;
      category?: string;
      description?: string | null;
      price?: number | null;
      image?: string | null;
      galleryImages?: string[];
      videoUrl?: string | null;
      features?: string[];
      isActive?: boolean;
      sortOrder?: number;
    } = {};

    if (body.name !== undefined) {
      if (
        typeof body.name !== "string" ||
        !body.name.trim()
      ) {
        return NextResponse.json(
          { error: "Service name cannot be empty." },
          { status: 400 }
        );
      }

      data.name = body.name.trim();
    }

    if (body.category !== undefined) {
      if (
        typeof body.category !== "string" ||
        !body.category.trim()
      ) {
        return NextResponse.json(
          { error: "Category cannot be empty." },
          { status: 400 }
        );
      }

      data.category = body.category.trim();
    }

    if (body.description !== undefined) {
      if (!validOptionalText(body.description)) {
        return NextResponse.json(
          { error: "Invalid description." },
          { status: 400 }
        );
      }

      data.description = body.description;
    }

    if (body.price !== undefined) {
      if (!validPrice(body.price)) {
        return NextResponse.json(
          { error: "Invalid price." },
          { status: 400 }
        );
      }

      data.price = body.price;
    }

    if (body.image !== undefined) {
      if (!validOptionalText(body.image)) {
        return NextResponse.json(
          { error: "Invalid image URL." },
          { status: 400 }
        );
      }

      data.image = body.image;
    }

    if (body.galleryImages !== undefined) {
      if (!isStringArray(body.galleryImages)) {
        return NextResponse.json(
          { error: "Invalid gallery images." },
          { status: 400 }
        );
      }

      data.galleryImages = body.galleryImages;
    }

    if (body.videoUrl !== undefined) {
      if (!validOptionalText(body.videoUrl)) {
        return NextResponse.json(
          { error: "Invalid video URL." },
          { status: 400 }
        );
      }

      data.videoUrl = body.videoUrl;
    }

    if (body.features !== undefined) {
      if (!isStringArray(body.features)) {
        return NextResponse.json(
          { error: "Invalid features list." },
          { status: 400 }
        );
      }

      data.features = body.features;
    }

    if (body.isActive !== undefined) {
      if (typeof body.isActive !== "boolean") {
        return NextResponse.json(
          { error: "Invalid active status." },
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
          { error: "Invalid sort order." },
          { status: 400 }
        );
      }

      data.sortOrder = body.sortOrder;
    }

    const existingService = await prisma.service.findUnique({
      where: { id },
    });

    if (!existingService) {
      return NextResponse.json(
        { error: "Service not found." },
        { status: 404 }
      );
    }

    const service = await prisma.service.update({
      where: { id },
      data,
    });

    const oldUrls = getMediaUrls(existingService);
    const newUrls = new Set(getMediaUrls(service));

    const removedUrls = oldUrls.filter(
      (url) => !newUrls.has(url)
    );

    await cleanupMedia(removedUrls);

    return NextResponse.json(service);
  } catch (error) {
    console.error("Update service error:", error);

    return NextResponse.json(
      { error: "Unable to update service." },
      { status: 500 }
    );
  }
}

// DELETE: Delete a service
export async function DELETE(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();

    if (
      typeof body.id !== "string" ||
      !body.id.trim()
    ) {
      return NextResponse.json(
        { error: "Service ID is required." },
        { status: 400 }
      );
    }

    const service = await prisma.service.delete({
      where: { id: body.id },
    });

    await cleanupMedia(getMediaUrls(service));

    return NextResponse.json({
      success: true,
      message: "Service deleted successfully.",
    });
  } catch (error) {
    console.error("Delete service error:", error);

    return NextResponse.json(
      { error: "Unable to delete service." },
      { status: 500 }
    );
  }
}