"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Globe from "./Globe";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Cursor } from "./Cursor";
import { Marquee } from "./Marquee";
import { MenuOverlay } from "./MenuOverlay";
import { Navbar } from "./Navbar";
import { ScrollCue } from "./ScrollCue";
import { usePageReady } from "@/components/transition/TransitionProvider";

gsap.registerPlugin(ScrollTrigger);

const EASE_OUT = "power4.out";
const EASE_IN_OUT = "power3.inOut";
const HERO_NAME = "Ayan Humayoun — ";

export function Hero() {
  const rootRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  const marqueeWrapRef = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const onReady = useCallback((mode: "full" | "quick") => {
    const root = rootRef.current;
    if (!root) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const ctx = gsap.context(() => {
      const badge = root.querySelector<HTMLElement>(".hero-location-badge");
      const taglineLines = gsap.utils.toArray<HTMLElement>("[data-hero-line]");
      const scrollCue = root.querySelector<HTMLElement>(".hero-scroll-cue");
      const marquee = root.querySelector<HTMLElement>(".hero-marquee");
      const portrait = portraitRef.current;
      const uiTargets = [badge, scrollCue, ...taglineLines].filter(Boolean) as HTMLElement[];

      if (reduceMotion || mode === "quick") {
        const targets = [badge, scrollCue, marquee, portrait, ...taglineLines].filter(Boolean);
        if (mode === "quick" && !reduceMotion) {
          gsap.fromTo(targets, { autoAlpha: 0.4, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: "power2.out", clearProps: "transform,willChange" });
        } else {
          gsap.set(targets, { clearProps: "all", autoAlpha: 1, y: 0, yPercent: 0 });
        }
        return;
      }

      if (uiTargets.length) gsap.set(uiTargets, { autoAlpha: 0, y: 24 });
      if (marquee) gsap.set(marquee, { autoAlpha: 0, y: 120 });
      if (portrait) gsap.set(portrait, { autoAlpha: 0, y: "12%" });

      const tl = gsap.timeline({ defaults: { ease: EASE_OUT } });
      if (marquee) tl.to(marquee, { autoAlpha: 1, y: 0, duration: 1.1, ease: EASE_OUT }, 0);
      if (portrait) tl.to(portrait, { autoAlpha: 1, y: "0%", duration: 1.4, ease: EASE_OUT }, 0.15);
      if (uiTargets.length) tl.to(uiTargets, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08, ease: EASE_IN_OUT }, 0.45);
      tl.add(() => {
        gsap.set([marquee, portrait, ...uiTargets].filter(Boolean), { clearProps: "willChange" });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  usePageReady(onReady);

  useEffect(() => {
    /* Scroll-driven hero motion lives here: parallax, fade-outs, scale/darken. */
    const root = rootRef.current;
    const portrait = portraitRef.current;
    const marqueeWrap = marqueeWrapRef.current;
    if (!root || !portrait || !marqueeWrap) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    const ctx = gsap.context(() => {
      const badge = root.querySelector<HTMLElement>(".hero-location-badge");
      const right = root.querySelector<HTMLElement>(".hero-right-block");
      const overlay = root.querySelector<HTMLElement>(".hero-darken-overlay");

      gsap.to(portrait, {
        y: "-6%",
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(marqueeWrap, {
        y: "-12%",
        ease: "none",
        scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
      });

      const fadeTargets = [badge, right].filter(Boolean) as HTMLElement[];
      if (fadeTargets.length) {
        gsap.to(fadeTargets, {
          autoAlpha: 0,
          y: -40,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "40% top", scrub: true },
        });
      }

      if (overlay) {
        gsap.to(overlay, {
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: root, start: "top top", end: "bottom top", scrub: true },
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <Cursor />
      <Navbar onMenuClick={() => setMenuOpen((v) => !v)} menuOpen={menuOpen} />
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />

      <section ref={rootRef} className="hero-root" id="top">
        <div className="hero-bg" aria-hidden="true">
          <div className="hero-bg-glow" />
        </div>

        <div ref={portraitRef} className="hero-portrait">
          <div className="hero-portrait-inner" data-cursor="portrait">
            <Image
              src="/hero-portrait.webp"
              alt="Portrait of Ayan Humayoun"
              fill
              priority
              fetchPriority="high"
              decoding="async"
              sizes="(max-width: 768px) 92vw, (max-width: 1200px) 55vw, 1000px"
              className="hero-portrait-image-el"
            />
          </div>
        </div>

        <div className="hero-marquee-wrap">
          <div ref={marqueeWrapRef} className="hero-marquee-parallax">
            <Marquee text={HERO_NAME} />
          </div>
        </div>

        <div className="hero-location-badge" data-hero-ui>
          <div className="hero-location-badge-inner">
            <p className="hero-location-badge-text">
              Based in
              <br />
              Karachi
            </p>
            <div className="hero-globe-disc">
              <Globe size={78} />
            </div>
          </div>
        </div>

        <div className="hero-right-block" data-hero-ui>
          <div className="hero-right-arrow" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="28" height="28" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M7 7L17 17" stroke="currentColor" strokeWidth="1.4" />
              <path d="M7 17H17V7" stroke="currentColor" strokeWidth="1.4" />
            </svg>
          </div>
          <h1 className="hero-right-title">
            <span className="hero-right-line" data-hero-line>
              AI Engineer
            </span>
            <span className="hero-right-line" data-hero-line>
              <span className="hero-right-slash">/</span> Software Engineer
            </span>
          </h1>
        </div>

        <ScrollCue />
        <div className="hero-darken-overlay" aria-hidden="true" />
      </section>
    </>
  );
}
