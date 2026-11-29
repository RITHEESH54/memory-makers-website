
"use client";

import { ReactNode } from "react";
import { ReactLenis } from "lenis/react";

export default function SmoothScroll({
  children
}: {
  children: ReactNode;
}) {
  return (
    <ReactLenis
      root
      options={{
        duration: 1.2,
        smoothWheel: true,
        wheelMultiplier: 0.9,
        touchMultiplier: 1.5
      }}
    >
      {children}
    </ReactLenis>
  );
}
