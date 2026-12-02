
import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const allowedTypes: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "image/gif": [".gif"],
  "video/mp4": [".mp4"],
  "video/webm": [".webm"],
};

export async function POST(request: Request) {
  try {
    const adminId = await getAdminSession();

    if (!adminId) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a file." },
        { status: 400 }
      );
    }

    const extensions = allowedTypes[file.type];

    if (!extensions) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, GIF, MP4 and WEBM files are allowed." },
        { status: 400 }
      );
    }

    const extension = path.extname(file.name).toLowerCase();

    if (!extensions.includes(extension)) {
      return NextResponse.json(
        { error: "The file extension does not match its file type." },
        { status: 400 }
      );
    }

    const isVideo = file.type.startsWith("video/");
    const maxSize = isVideo ? 100 * 1024 * 1024 : 10 * 1024 * 1024;

    if (file.size > maxSize) {
      return NextResponse.json(
        {
          error: isVideo
            ? "Video must be 100 MB or smaller."
            : "Image must be 10 MB or smaller.",
        },
        { status: 400 }
      );
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "public",
      "uploads"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const filename = `${randomUUID()}${extension}`;
    const filePath = path.join(uploadDirectory, filename);

    const buffer = Buffer.from(await file.arrayBuffer());

    await writeFile(filePath, buffer);

    return NextResponse.json(
      {
        success: true,
        url: `/uploads/${filename}`,
        type: isVideo ? "video" : "image",
        message: "File uploaded successfully.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Upload error:", error);

    return NextResponse.json(
      { error: "Unable to upload file." },
      { status: 500 }
    );
  }
}
