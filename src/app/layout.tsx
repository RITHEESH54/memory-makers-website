
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import LogoIntro from "@/components/LogoIntro";
import SmoothScroll from "@/components/SmoothScroll";
import ScrollProgress from "@/components/ScrollProgress";
import BackToTop from "@/components/BackToTop";

export const metadata: Metadata = {
  title: "Memory Makers | Crafting Unforgettable Experiences",
  description:
    "Discover extraordinary games, photo experiences and personalised gifts with Memory Makers."
};

export default function RootLayout({
  children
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
