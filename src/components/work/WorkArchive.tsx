"use client";

import { useCallback, useRef } from "react";
import { gsap } from "gsap";
import { Container } from "@/components/layout/Container";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { usePageReady } from "@/components/transition/TransitionProvider";
import styles from "./WorkArchive.module.css";

export function WorkArchive() {
  const rootRef = useRef<HTMLElement>(null);
  const onReady = useCallback((mode: "full" | "quick") => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      const targets = root.querySelectorAll<HTMLElement>("[data-archive-reveal]");
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        gsap.set(targets, { autoAlpha: 1, clearProps: "all" });
        return;
      }
      gsap.fromTo(targets,
        { autoAlpha: mode === "quick" ? 0.4 : 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: mode === "quick" ? 0.45 : 0.7, stagger: 0.08, ease: "power3.out", clearProps: "transform,willChange" },
      );
    }, root);
    return () => ctx.revert();
  }, []);

  usePageReady(onReady);

  return (
    <main ref={rootRef} className={styles.page}>
      <Container>
        <p className={styles.label} data-archive-reveal>WORK / ARCHIVE</p>
        <h1 className={styles.title} data-archive-reveal>Work</h1>
        <p className={styles.message} data-archive-reveal>The full archive is coming soon.</p>
        <TransitionLink className={styles.homeLink} href="/" label="Home" data-archive-reveal>
          Back to Home <span aria-hidden="true">↗</span>
        </TransitionLink>
      </Container>
    </main>
  );
}
