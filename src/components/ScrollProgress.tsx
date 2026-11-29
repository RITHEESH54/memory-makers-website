
"use client";

import { useEffect } from "react";

export default function ScrollProgress() {
  useEffect(() => {
    const progressBar = document.querySelector(
      ".scroll-progress-bar"
    ) as HTMLElement | null;

    if (!progressBar) return;

    let frame = 0;

    const updateProgress = () => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        const scrollableHeight =
          document.documentElement.scrollHeight - window.innerHeight;

        const progress =
          scrollableHeight > 0
            ? window.scrollY / scrollableHeight
            : 0;

        progressBar.style.transform = `scaleX(${progress})`;
      });
    };

    window.addEventListener("scroll", updateProgress, {
      passive: true
    });

    window.addEventListener("resize", updateProgress);

    updateProgress();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div className="scroll-progress-bar" />
    </div>
  );
}
