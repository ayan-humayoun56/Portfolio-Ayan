"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";

/* Flip this to invert the scroll-down marquee direction. */
export const SCROLL_DOWN_DIR = -1;

const BASE = 150;
const MAX_BOOST = 2400;
const SKEW_MAX = 8;

type MarqueeProps = {
  text: string;
};

export function Marquee({ text }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const groupARef = useRef<HTMLDivElement>(null);
  const groupBRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const track = trackRef.current;
    const groupA = groupARef.current;
    const groupB = groupBRef.current;
    if (!track || !groupA || !groupB) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const setX = gsap.quickSetter(track, "x", "px");
    const setSkew = gsap.quickSetter(track, "skewX", "deg");

    let x = 0;
    let dir = -1;
    let dirTarget = -1;
    let vel = 0;
    let skew = 0;
    let lastY = window.scrollY;
    let groupWidth = 0;

    /* Measure after fonts are ready so the seam is exact. */
    const measure = () => {
      groupWidth = groupA.getBoundingClientRect().width;
    };

    const setup = async () => {
      await document.fonts.ready;
      measure();
    };

    void setup();

    const onResize = () => {
      measure();
      x = gsap.utils.wrap(-groupWidth || -1, 0, x);
      setX(x);
    };

    window.addEventListener("resize", onResize);

    const tick = (_time: number, dtMs: number) => {
      const dt = Math.min(dtMs, 50) / 1000;
      const dy = (window.scrollY - lastY) / Math.max(dt, 0.001);
      lastY = window.scrollY;

      if (!reduceMotion) {
        if (Math.abs(dy) > 30) {
          dirTarget = dy > 0 ? SCROLL_DOWN_DIR : -SCROLL_DOWN_DIR;
        }
        vel += (Math.abs(dy) - vel) * Math.min(1, dt * 8);
        dir += (dirTarget - dir) * Math.min(1, dt * 6);
      } else {
        vel = 0;
        dir = -1;
        dirTarget = -1;
      }

      const speed = BASE + (reduceMotion ? 0 : Math.min(vel * 0.9, MAX_BOOST));
      x += dir * speed * dt;

      if (groupWidth > 0) {
        x = gsap.utils.wrap(-groupWidth, 0, x);
      }

      const skewTarget = reduceMotion
        ? 0
        : gsap.utils.clamp(-SKEW_MAX, SKEW_MAX, dir * vel * 0.006);
      skew += (skewTarget - skew) * Math.min(1, dt * 10);

      setX(x);
      setSkew(skew);
    };

    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      gsap.set(track, { clearProps: "transform" });
      gsap.set(groupB, { clearProps: "transform" });
    };
  }, []);

  /*
   * Two identical groups, each wide enough for >=2x viewport.
   * Every item gets identical trailing padding (including the last) so the
   * seam between group A end and group B start is invisible.
   */
  const items = Array.from({ length: 6 }, () => text);

  return (
    <div className="hero-marquee" data-hero-marquee aria-hidden="true">
      <div className="hero-marquee-track" ref={trackRef}>
        <div className="hero-marquee-group" ref={groupARef}>
          {items.map((item, index) => (
            <span className="hero-marquee-text" key={`a-${index}`}>
              {item}
            </span>
          ))}
        </div>
        <div className="hero-marquee-group" ref={groupBRef} aria-hidden="true">
          {items.map((item, index) => (
            <span className="hero-marquee-text" key={`b-${index}`}>
              {item}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
