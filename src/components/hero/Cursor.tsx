"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

const EASE_CURSOR = "power3.out";

export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    const label = labelRef.current;
    if (!dot || !label) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (!finePointer || reduceMotion) return;

    gsap.set(dot, { xPercent: -50, yPercent: -50 });
    const xTo = gsap.quickTo(dot, "x", { duration: 0.28, ease: EASE_CURSOR });
    const yTo = gsap.quickTo(dot, "y", { duration: 0.28, ease: EASE_CURSOR });

    let visible = false;

    const onMove = (event: PointerEvent) => {
      if (!visible) {
        visible = true;
        gsap.to(dot, { autoAlpha: 1, duration: 0.2 });
      }
      xTo(event.clientX);
      yTo(event.clientY);

      const target = event.target as HTMLElement | null;
      const overLink = Boolean(
        target?.closest("a, button, summary, [data-cursor='link']"),
      );
      const overPortrait = Boolean(target?.closest("[data-cursor='portrait']"));

      gsap.to(dot, {
        width: overLink ? 56 : 12,
        height: overLink ? 56 : 12,
        duration: 0.28,
        ease: EASE_CURSOR,
      });

      gsap.to(label, {
        autoAlpha: overPortrait && !overLink ? 1 : 0,
        duration: 0.2,
      });
    };

    const onLeave = () => {
      gsap.to(dot, { autoAlpha: 0, duration: 0.2 });
    };

    window.addEventListener("pointerdown", onMove as EventListener);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove as EventListener);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div ref={dotRef} className="hero-cursor" aria-hidden="true">
      <span ref={labelRef} className="hero-cursor-label">
        Hi
      </span>
    </div>
  );
}
