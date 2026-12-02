
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import LogoIntro from "@/components/LogoIntro";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await prisma.siteSetting.findUnique({
      where: { id: "main" },
      select: {
        websiteTitle: true,
        websiteDescription: true,
      },
    });

    return {
      title:
        settings?.websiteTitle ||
        "Memory Makers | Crafting Unforgettable Experiences",
      description:
        settings?.websiteDescription ||
        "Discover extraordinary games, photo experiences and personalised gifts with Memory Makers.",
    };
  } catch (error) {
    console.error("Website metadata error:", error);

    return {
      title: "Memory Makers | Crafting Unforgettable Experiences",
      description:
        "Discover extraordinary games, photo experiences and personalised gifts with Memory Makers.",
    };
  }
}

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <SmoothScroll>
          <ScrollProgress />
          <LogoIntro />
          {children}
          <BackToTop />
        </SmoothScroll>
      </body>
    </html>
  );
}
