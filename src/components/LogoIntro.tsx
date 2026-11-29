
"use client";

import { useEffect, useState } from "react";
import gsap from "gsap";

export default function LogoIntro() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const introPlayed = sessionStorage.getItem(
      "memory-makers-intro"
    );

    if (introPlayed) return;

    sessionStorage.setItem("memory-makers-intro", "true");
    setVisible(true);

    const timeline = gsap.timeline({
      defaults: { ease: "power3.out" },
      onComplete: () => setVisible(false)
    });

    timeline
      .fromTo(
        ".intro-ring",
        { scale: 0.3, opacity: 0, rotation: -90 },
        { scale: 1, opacity: 1, rotation: 0, duration: 1.2 }
      )
      .fromTo(
        ".intro-logo",
        { scale: 0.85, opacity: 0, filter: "blur(12px)" },
        { scale: 1, opacity: 1, filter: "blur(0px)", duration: 1.1 },
        "-=0.5"
      )
      .fromTo(
        ".intro-wordmark",
        { y: 18, opacity: 0, letterSpacing: "12px" },
        { y: 0, opacity: 1, letterSpacing: "4px", duration: 1 },
        "-=0.4"
      )
      .to(".intro-light", {
        x: "120vw",
        opacity: 1,
        duration: 1.1,
        ease: "power2.inOut"
      }, "-=0.5")
      .to(".logo-intro", {
        opacity: 0,
        duration: 0.9,
        ease: "power2.inOut"
      }, "+=0.4");

    return () => {
      timeline.kill();
    };
  }, []);

  if (!visible) return null;

  return (
    <div className="logo-intro">
      <div className="intro-ring" />

      <div className="intro-light" />

      <div className="intro-content">
        <img
          src="/logo.png"
          alt="Memory Makers"
          className="intro-logo"
        />

        <p className="intro-wordmark">
          CRAFTING UNFORGETTABLE EXPERIENCES
        </p>
      </div>
    </div>
  );
}
