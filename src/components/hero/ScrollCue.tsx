"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const EASE_OUT = "power3.out";

export function ScrollCue() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    const st = ScrollTrigger.create({
      start: 40,
      onEnter: () => {
        gsap.to(el, { autoAlpha: 0, y: 12, duration: 0.5, ease: EASE_OUT });
      },
      onLeaveBack: () => {
        gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.5, ease: EASE_OUT });
      },
    });

    return () => st.kill();
  }, []);

  return (
    <div ref={ref} className="hero-scroll-cue" aria-hidden="true">
      <svg viewBox="0 0 120 120" className="hero-scroll-cue-svg">
        <defs>
          <path
            id="scroll-cue-circle"
            d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
          />
        </defs>
        <g className="hero-scroll-cue-rotate">
          <text className="hero-scroll-cue-text">
            <textPath href="#scroll-cue-circle">
              SCROLL DOWN • SCROLL DOWN • SCROLL DOWN •
            </textPath>
          </text>
        </g>
        <g className="hero-scroll-cue-arrow">
          <line x1="60" y1="46" x2="60" y2="74" />
          <polyline points="52,66 60,74 68,66" />
        </g>
      </svg>
    </div>
  );
}
