"use client";

import { useCallback, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cursor } from "@/components/hero/Cursor";
import { MenuOverlay } from "@/components/hero/MenuOverlay";
import { Navbar } from "@/components/hero/Navbar";
import { usePageReady } from "@/components/transition/TransitionProvider";
import { ContactDetails } from "./ContactDetails";
import { ContactForm } from "./ContactForm";
import styles from "./ContactPage.module.css";

gsap.registerPlugin(ScrollTrigger);

function DownRightArrow() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true">
      <path d="M4 5 15 16M6 16h9V7" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function TitleText({ text }: { text: string }) {
  return (
    <span className={styles.titleText}>
      {text.split(" ").filter(Boolean).map((word, wordIndex) => (
        <span className={styles.titleWord} key={`${word}-${wordIndex}`}>
          {Array.from(word).map((character, index) => (
            <span className={styles.titleMask} key={`${character}-${index}`}>
              <span className="contact-title-char">{character}</span>
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}

export function ContactPage() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const onReady = useCallback((mode: "full" | "quick") => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const chars = root.querySelectorAll<HTMLElement>(".contact-title-char");
      const arrow = root.querySelector<HTMLElement>("[data-contact-arrow]");
      const meta = root.querySelector<HTMLElement>("[data-contact-meta]");
      const rows = root.querySelectorAll<HTMLElement>("[data-contact-row]");
      const details = root.querySelector<HTMLElement>("[data-contact-details]");
      const revealTargets = [...Array.from(chars), arrow, meta, ...Array.from(rows), details].filter(Boolean);

      if (reduced) {
        gsap.set(revealTargets, { clearProps: "all", autoAlpha: 1, y: 0, yPercent: 0, rotateZ: 0 });
        ScrollTrigger.refresh();
        return;
      }
      if (mode === "quick") {
        gsap.fromTo(revealTargets, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .45, stagger: .025, ease: "power2.out", clearProps: "transform,willChange", onComplete: () => ScrollTrigger.refresh() });
        return;
      }

      gsap.set(chars, { yPercent: 110 });
      gsap.set(arrow, { scale: 0, transformOrigin: "center" });
      gsap.set(meta, { autoAlpha: 0, y: 12 });
      const rowRules = root.querySelectorAll<HTMLElement>("[data-contact-rule]");
      gsap.set(rowRules, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(rows, { y: 18 });
      gsap.set(details, { autoAlpha: 0, y: 16 });

      const timeline = gsap.timeline({ onComplete: () => {
        gsap.set(revealTargets, { clearProps: "transform,willChange" });
        ScrollTrigger.refresh();
      } });
      timeline.to(chars, { yPercent: 0, duration: 1, stagger: .015, ease: "power4.out" }, 0);
      timeline.to(arrow, { scale: 1, duration: .7, ease: "back.out(1.6)" }, .18);
      timeline.to(meta, { autoAlpha: 1, y: 0, duration: .55, ease: "power3.out" }, .45);
      timeline.to(rowRules, { scaleX: 1, duration: .9, stagger: .08, ease: "power3.inOut" }, .55);
      timeline.to(rows, { y: 0, duration: .65, stagger: .07, ease: "power3.out" }, .58);
      timeline.to(details, { autoAlpha: 1, y: 0, duration: .65, ease: "power3.out" }, .8);
    }, root);
    return () => ctx.revert();
  }, []);

  usePageReady(onReady);

  return (
    <div ref={rootRef} className={styles.page} data-theme="light">
      <Cursor />
      <Navbar onMenuClick={() => setMenuOpen((value) => !value)} menuOpen={menuOpen} />
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      <main id="main" className={styles.main}>
        <div className={styles.container}>
          <header className={styles.header}>
            <h1 className={styles.title} aria-label="Let’s build something useful.">
              <span className={styles.titleLine}>
                <span className={styles.titleArrow} data-contact-arrow><DownRightArrow /></span>
                <span><TitleText text="Let’s build" /></span>
              </span>
              <span className={styles.titleLine}>
                <TitleText text="something" />
                <span className={styles.titleAccent}><TitleText text="useful." /></span>
              </span>
            </h1>
            <p className={styles.meta} data-contact-meta>(CONTACT) <span>—</span> REPLY WITHIN 24H <span>—</span> KARACHI, PK</p>
          </header>

          <div className={styles.contentGrid}>
            <ContactForm />
            <ContactDetails />
          </div>
        </div>
      </main>
    </div>
  );
}
