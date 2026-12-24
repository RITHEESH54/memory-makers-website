import { del } from "@vercel/blob";
import { prisma } from "@/lib/prisma";

function isBlobUrl(value: string): boolean {
  try {
    const url = new URL(value);

    return (
      url.protocol === "https:" &&
      url.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

export async function deleteUnusedBlob(
  url: string | null | undefined
): Promise<boolean> {
  if (!url || !isBlobUrl(url)) {
    return false;
  }

  try {
    const [mediaCount, serviceCount] = await Promise.all([
      prisma.media.count({
        where: { url },
      }),

      prisma.service.count({
        where: {
          OR: [
            { image: url },
            { videoUrl: url },
            {
              galleryImages: {
                has: url,
              },
            },
          ],
        },
      }),
    ]);

    if (mediaCount > 0 || serviceCount > 0) {
      return false;
    }

    await del(url);

    return true;
  } catch (error) {
    console.error("Blob cleanup error:", error);

    return false;
  }
}