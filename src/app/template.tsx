
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Template({
  children
}: {
  children: React.ReactNode;
}) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!pageRef.current) return;

    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (mediaQuery.matches) return;

    const animation = gsap.fromTo(
      pageRef.current,
      {
        opacity: 0,
        y: 22,
        filter: "blur(6px)"
      },
      {
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
        duration: 0.9,
        ease: "power4.out",
        clearProps: "all"
      }
    );

    return () => {
      animation.kill();
    };
  }, []);

  return (
    <div ref={pageRef} className="page-transition">
      {children}
    </div>
  );
}
