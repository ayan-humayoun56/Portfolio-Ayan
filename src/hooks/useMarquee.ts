"use client";

import { useLayoutEffect } from "react";
import { gsap } from "gsap";

export const SCROLL_DOWN_DIR = -1;

type Opts = {
  track: HTMLDivElement | null;
  groupA: HTMLDivElement | null;
  groupB?: HTMLDivElement | null;
  base?: number;
  maxBoost?: number;
  skewMax?: number;
  direction?: 1 | -1;
  scrollDirectionAware?: boolean;
};

export function useTickerMarquee({
  track,
  groupA,
  groupB,
  base = 150,
  maxBoost = 2400,
  skewMax = 8,
  direction = -1,
  scrollDirectionAware = true,
}: Opts) {
  useLayoutEffect(() => {
    if (!track || !groupA) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const setX = gsap.quickSetter(track, "x", "px");
    const setSkew = gsap.quickSetter(track, "skewX", "deg");

    let x = 0;
    let dir: number = direction;
    let dirTarget: number = direction;
    let vel = 0;
    let skew = 0;
    let lastY = window.scrollY;
    let groupWidth = 0;

    const measure = () => {
      groupWidth = groupA.getBoundingClientRect().width;
      if (groupB) gsap.set(groupB, { x: 0 });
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

      if (!reduceMotion && scrollDirectionAware) {
        if (Math.abs(dy) > 30) {
          dirTarget = dy > 0 ? SCROLL_DOWN_DIR * direction : -SCROLL_DOWN_DIR * direction;
        }
        vel += (Math.abs(dy) - vel) * Math.min(1, dt * 8);
        dir += (dirTarget - dir) * Math.min(1, dt * 6);
      } else {
        vel = 0;
        dir = direction;
        dirTarget = direction;
      }

      const speed = base + (reduceMotion ? 0 : Math.min(vel * 0.9, maxBoost));
      x += dir * speed * dt;
      if (groupWidth > 0) x = gsap.utils.wrap(-groupWidth, 0, x);

      const skewTarget = reduceMotion ? 0 : gsap.utils.clamp(-skewMax, skewMax, dir * vel * 0.006);
      skew += (skewTarget - skew) * Math.min(1, dt * 10);
      setX(x);
      setSkew(skew);
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      window.removeEventListener("resize", onResize);
      gsap.set(track, { clearProps: "transform" });
    };
  }, [track, groupA, groupB, base, maxBoost, skewMax, direction, scrollDirectionAware]);
}
