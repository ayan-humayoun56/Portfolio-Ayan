"use client";

import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";

type HeroIntroProps = {
  children: ReactNode;
};

export function HeroIntro({ children }: HeroIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const context = gsap.context(() => {
      const revealItems = gsap.utils.toArray<HTMLElement>("[data-hero-reveal]");
      const portrait = root.querySelector<HTMLElement>("[data-hero-portrait]");
      const image = root.querySelector<HTMLElement>("[data-hero-image]");
      const marquee = root.querySelector<HTMLElement>("[data-hero-marquee]");
      const header = document.querySelector<HTMLElement>(".site-header");

      if (reduceMotion) {
        gsap.set([header, ...revealItems, portrait, image, marquee].filter(Boolean), {
          clearProps: "all",
        });
        return;
      }

      if (header) gsap.set(header, { autoAlpha: 0, y: -16 });
      if (marquee) gsap.set(marquee, { autoAlpha: 0 });
      gsap.set(revealItems, { autoAlpha: 0, y: 20 });
      if (portrait) {
        gsap.set(portrait, { clipPath: "inset(100% 0% 0% 0%)" });
      }
      if (image) {
        gsap.set(image, { scale: 1.06, yPercent: 2 });
      }

      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        delay: 0.08,
      });

      if (header) {
        timeline.to(
          header,
          { autoAlpha: 1, y: 0, duration: 0.9 },
          0,
        );
      }

      if (marquee) {
        timeline.to(
          marquee,
          { autoAlpha: 1, duration: 1.1, ease: "power2.out" },
          0.15,
        );
      }

      if (portrait) {
        timeline.to(
          portrait,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.4,
            ease: "power4.inOut",
          },
          0.18,
        );
      }

      if (image) {
        timeline.to(
          image,
          { scale: 1, yPercent: 0, duration: 1.7, ease: "power2.out" },
          0.18,
        );
      }

      timeline.to(
        revealItems,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.85,
          stagger: 0.12,
          ease: "power3.out",
        },
        0.72,
      );
    }, root);

    const magnetic = root.querySelector<HTMLElement>("[data-hero-magnetic]");
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let handleMove: ((event: PointerEvent) => void) | undefined;
    let handleLeave: (() => void) | undefined;

    if (magnetic && finePointer && !reduceMotion) {
      handleMove = (event: PointerEvent) => {
        const bounds = magnetic.getBoundingClientRect();
        const x = event.clientX - (bounds.left + bounds.width / 2);
        const y = event.clientY - (bounds.top + bounds.height / 2);
        gsap.to(magnetic, {
          x: x * 0.18,
          y: y * 0.18,
          duration: 0.45,
          ease: "power3.out",
        });
      };

      handleLeave = () => {
        gsap.to(magnetic, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1, 0.4)",
        });
      };

      magnetic.addEventListener("pointermove", handleMove);
      magnetic.addEventListener("pointerleave", handleLeave);
    }

    return () => {
      if (magnetic && handleMove && handleLeave) {
        magnetic.removeEventListener("pointermove", handleMove);
        magnetic.removeEventListener("pointerleave", handleLeave);
      }
      context.revert();
    };
  }, []);

  return (
    <div ref={rootRef} className="hero-scene">
      {children}
    </div>
  );
}
