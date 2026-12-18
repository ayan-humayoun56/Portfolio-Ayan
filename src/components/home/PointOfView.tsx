"use client";

import { useCallback, useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { usePageReady } from "@/components/transition/TransitionProvider";
import { homeContent } from "@/content/home";
import styles from "./PointOfView.module.css";

gsap.registerPlugin(ScrollTrigger);

function QuoteLine({ children }: { children: ReactNode }) {
  return (
    <span className={styles.lineMask} data-pov-line>
      <span className={styles.line}>{children}</span>
    </span>
  );
}

function ArrowUpRight() {
  return (
    <svg className={styles.arrow} viewBox="0 0 16 16" aria-hidden="true">
      <path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function PointOfView() {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLAnchorElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  const onReady = useCallback((mode: "full" | "quick") => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const lines = root.querySelectorAll<HTMLElement>("[data-pov-line]");
      const button = buttonRef.current;
      const targets = [...Array.from(lines), button].filter(Boolean);
      if (reduced) {
        gsap.fromTo(targets, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, stagger: 0.06, clearProps: "all" });
        return;
      }
      if (mode === "quick") {
        gsap.fromTo(targets, { autoAlpha: 0.4, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.05, ease: "power2.out", clearProps: "transform,willChange" });
        return;
      }

      const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 75%", once: true } });
      timeline.fromTo(lines, { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: 0.12, ease: "power4.out", clearProps: "transform,willChange" }, 0);
      if (button) timeline.fromTo(button, { scale: 0.4, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.7, ease: "back.out(1.5)", clearProps: "transform,willChange" }, 0.4);
    }, root);
    return () => ctx.revert();
  }, []);

  usePageReady(onReady);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const label = labelRef.current;
    if (!button || !label || window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;

    const xTo = gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });
    const labelXTo = gsap.quickTo(label, "x", { duration: 0.5, ease: "power3.out" });
    const labelYTo = gsap.quickTo(label, "y", { duration: 0.5, ease: "power3.out" });
    const onMove = (event: PointerEvent) => {
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      if (Math.hypot(dx, dy) < rect.width * 1.4) {
        xTo(dx * 0.35);
        yTo(dy * 0.35);
        labelXTo(dx * 0.55);
        labelYTo(dy * 0.55);
      } else {
        xTo(0);
        yTo(0);
        labelXTo(0);
        labelYTo(0);
      }
    };
    const onLeave = () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, .4)" });
      gsap.to(label, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, .4)" });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    button.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([button, label]);
    };
  }, []);

  const [before, after] = homeContent.pointOfView.quote.split("break");

  return (
    <div ref={rootRef} className={styles.section}>
      <Container>
        <SectionLabel index="01">Point of view</SectionLabel>
        <h2 id="pov-title" className={styles.quote}>
          <span className={styles.openingQuote} aria-hidden="true">“</span>
          <QuoteLine>{before}</QuoteLine>
          <QuoteLine><span className={styles.accent}>break</span>{after}<span aria-hidden="true">”</span></QuoteLine>
        </h2>
        <div className={styles.buttonWrap}>
          <TransitionLink ref={buttonRef} className={styles.aboutButton} href="/about" label="About">
            <span className={styles.buttonFill} aria-hidden="true" />
            <span ref={labelRef} className={styles.buttonLabel}>See about<ArrowUpRight /></span>
          </TransitionLink>
        </div>
      </Container>
    </div>
  );
}
