
"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export default function HomeAnimations() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const mediaQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    if (mediaQuery.matches) return;

    const cleanups: (() => void)[] = [];

    // MOUSE-RESPONSIVE LIGHT

    const cursorGlow = document.querySelector(
      ".cursor-glow"
    ) as HTMLElement | null;

    let handleMouseMove: ((event: MouseEvent) => void) | undefined;

    if (cursorGlow && window.matchMedia("(hover: hover)").matches) {
      const xTo = gsap.quickTo(cursorGlow, "x", {
        duration: 0.8,
        ease: "power3.out"
      });

      const yTo = gsap.quickTo(cursorGlow, "y", {
        duration: 0.8,
        ease: "power3.out"
      });

      handleMouseMove = (event: MouseEvent) => {
        xTo(event.clientX - 175);
        yTo(event.clientY - 175);
      };

      window.addEventListener("mousemove", handleMouseMove);
    }

    const ctx = gsap.context(() => {

      // LIVE AMBIENT BACKGROUND

      gsap.to(".ambient-orb-one", {
        x: 100,
        y: 70,
        scale: 1.25,
        duration: 12,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });

      gsap.to(".ambient-orb-two", {
        x: -90,
        y: -60,
        scale: 1.2,
        duration: 15,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });

      gsap.to(".ambient-light", {
        rotation: 360,
        duration: 35,
        repeat: -1,
        ease: "none"
      });

      // HERO CINEMATIC REVEAL

      const heroTimeline = gsap.timeline({
        defaults: { ease: "power4.out" }
      });

      heroTimeline
        .from(".hero-content > *", {
          y: 65,
          opacity: 0,
          duration: 1.2,
          stagger: 0.2
        })
        .from(
          ".hero-index",
          {
            x: 35,
            opacity: 0,
            duration: 1
          },
          "-=0.6"
        );

      // CINEMATIC TEXT REVEALS

      gsap.utils.toArray<HTMLElement>(
        ".section-heading, .collection-section-heading, .service-detail-heading"
      ).forEach((heading) => {
        gsap.fromTo(
          heading,
          {
            y: 45,
            opacity: 0,
            clipPath: "inset(0 0 100% 0)"
          },
          {
            y: 0,
            opacity: 1,
            clipPath: "inset(0 0 0% 0)",
            duration: 1.2,
            ease: "power4.out",
            scrollTrigger: {
              trigger: heading,
              start: "top 85%",
              once: true
            }
          }
        );
      });

      // GENERAL SCROLL REVEALS

      gsap.utils.toArray<HTMLElement>(
".intro-section > :not(.sakura-background)"      ).forEach((element) => {
        gsap.from(element, {
          y: 55,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: element,
            start: "top 85%",
            once: true
          }
        });
      });

      // CATEGORY AND SERVICE CARD REVEALS

      gsap.utils.toArray<HTMLElement>(
        ".category-card, .service-card"
      ).forEach((card, index) => {
        gsap.from(card, {
          y: 70,
          opacity: 0,
          scale: 0.96,
          duration: 0.9,
          delay: index * 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: card,
            start: "top 90%",
            once: true
          }
        });
      });

      // FEATURED SECTION REVEAL

      gsap.utils.toArray<HTMLElement>(
        ".featured-box, .collection-cta, .service-enquiry"
      ).forEach((section) => {
        gsap.from(section, {
          y: 65,
          opacity: 0,
          duration: 1.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            once: true
          }
        });
      });

      // IMAGE PARALLAX

      gsap.utils.toArray<HTMLElement>(
        ".category-art, .service-detail-art"
      ).forEach((image) => {
        gsap.to(image, {
          yPercent: -12,
          ease: "none",
          scrollTrigger: {
            trigger: image,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
          }
        });
      });

      // MAGNETIC BUTTON HOVER

      if (window.matchMedia("(hover: hover)").matches) {
        gsap.utils.toArray<HTMLElement>(
          ".primary-button, .nav-cta"
        ).forEach((button) => {
          const xTo = gsap.quickTo(button, "x", {
            duration: 0.35,
            ease: "power3.out"
          });

          const yTo = gsap.quickTo(button, "y", {
            duration: 0.35,
            ease: "power3.out"
          });

          const move = (event: MouseEvent) => {
            const bounds = button.getBoundingClientRect();

            xTo(
              (event.clientX - bounds.left - bounds.width / 2) * 0.12
            );

            yTo(
              (event.clientY - bounds.top - bounds.height / 2) * 0.12
            );
          };

          const reset = () => {
            xTo(0);
            yTo(0);
          };

          button.addEventListener("mousemove", move);
          button.addEventListener("mouseleave", reset);

          cleanups.push(() => {
            button.removeEventListener("mousemove", move);
            button.removeEventListener("mouseleave", reset);
          });
        });
      }

      // 3D CARD TILT INTERACTION

      if (window.matchMedia("(hover: hover)").matches) {
        gsap.utils.toArray<HTMLElement>(
          ".category-card, .service-card"
        ).forEach((card) => {
          const handleMove = (event: MouseEvent) => {
            const bounds = card.getBoundingClientRect();

            const x = event.clientX - bounds.left;
            const y = event.clientY - bounds.top;
            // UPDATE CARD SPOTLIGHT POSITION
card.style.setProperty("--mouse-x", `${x}px`);
card.style.setProperty("--mouse-y", `${y}px`);

            const rotateX =
              ((y / bounds.height) - 0.5) * -8;

            const rotateY =
              ((x / bounds.width) - 0.5) * 8;

            gsap.to(card, {
              rotateX,
              rotateY,
              transformPerspective: 900,
              duration: 0.4,
              ease: "power2.out",
              overwrite: "auto"
            });
          };

          const handleLeave = () => {
            gsap.to(card, {
              rotateX: 0,
              rotateY: 0,
              duration: 0.6,
              ease: "power3.out",
              overwrite: "auto"
            });
          };

          card.addEventListener("mousemove", handleMove);
          card.addEventListener("mouseleave", handleLeave);

          cleanups.push(() => {
            card.removeEventListener("mousemove", handleMove);
            card.removeEventListener("mouseleave", handleLeave);
          });
        });
      }

    });

    return () => {
      if (handleMouseMove) {
        window.removeEventListener("mousemove", handleMouseMove);
      }

      cleanups.forEach((cleanup) => cleanup());

      ctx.revert();
    };
  }, []);

  return (
    <div className="ambient-background" aria-hidden="true">
      <div className="cursor-glow" />
      <div className="ambient-orb ambient-orb-one" />
      <div className="ambient-orb ambient-orb-two" />
      <div className="ambient-light" />
    </div>
  );
}
