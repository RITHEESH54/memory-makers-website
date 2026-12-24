import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAdminSession } from "@/lib/auth";
import path from "path";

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
    const body = (await request.json()) as HandleUploadBody;

    const response = await handleUpload({
      body,
      request,

      onBeforeGenerateToken: async (pathname, clientPayload) => {
        const adminId = await getAdminSession();

        if (!adminId) {
          throw new Error("Unauthorized");
        }

        const payload = JSON.parse(clientPayload || "{}");
        const contentType = payload.contentType;

        if (
          typeof contentType !== "string" ||
          !Object.hasOwn(allowedTypes, contentType)
        ) {
          throw new Error("Unsupported file type.");
        }

        const extension = path.extname(pathname).toLowerCase();

        if (!allowedTypes[contentType].includes(extension)) {
          throw new Error("Invalid file extension.");
        }

        const isVideo = contentType.startsWith("video/");

        return {
          allowedContentTypes: [contentType],
          maximumSizeInBytes: isVideo
            ? 100 * 1024 * 1024
            : 10 * 1024 * 1024,
          addRandomSuffix: true,
          allowOverwrite: false,
          tokenPayload: JSON.stringify({
            adminId,
          }),
        };
      },

      onUploadCompleted: async ({ blob }) => {
        console.log("Cloud upload completed:", blob.pathname);
      },
    });

    return NextResponse.json(response);
  } catch (error) {
    console.error("Upload error:", error);

    return NextResponse.json(
      {
        error:
          error instanceof Error && error.message === "Unauthorized"
            ? "Unauthorized"
            : "Unable to authorize file upload.",
      },
      {
        status:
          error instanceof Error && error.message === "Unauthorized"
            ? 401
            : 400,
      }
    );
  }
}