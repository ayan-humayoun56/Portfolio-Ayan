"use client";

import {
  useLayoutEffect,
  useRef,
  type CSSProperties,
  type MouseEvent,
} from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "@/lib/smoothScroll";
import styles from "./about.module.css";

const chapters = [
  { id: "about", index: "01", label: "About" },
  { id: "journey", index: "02", label: "Journey" },
  { id: "toolkit", index: "03", label: "Toolkit" },
] as const;

const clamp = (value: number) => Math.min(1, Math.max(0, value));

export function PipelineLine() {
  const rootRef = useRef<HTMLElement>(null);
  const { lenis } = useSmoothScroll();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const fill = root.querySelector<HTMLElement>(`.${styles.fill}`);
    const nodes = Array.from(root.querySelectorAll<HTMLAnchorElement>(`.${styles.node}`));
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("#main [data-about-section]"),
    );
    if (!fill || nodes.length !== chapters.length || sections.length !== chapters.length) {
      return;
    }

    let currentTheme = "";
    let currentActive = -1;

    const update = () => {
      const scrollY = window.scrollY;
      const viewportMidpoint = scrollY + window.innerHeight * 0.5;
      const ranges = sections.map((section) => {
        const rect = section.getBoundingClientRect();
        const start = rect.top + scrollY;
        return { start, end: start + rect.height };
      });

      let activeIndex = 0;
      for (let index = 1; index < ranges.length; index += 1) {
        if (ranges[index].start <= viewportMidpoint) activeIndex = index;
      }

      const start = ranges[0].start;
      const end = ranges[ranges.length - 1].end - window.innerHeight;
      const progress = end > start ? clamp((scrollY - start) / (end - start)) : 0;
      fill.style.setProperty("--rail-progress", progress.toFixed(4));

      if (activeIndex !== currentActive) {
        currentActive = activeIndex;
        nodes.forEach((node, index) => {
          const isActive = index === activeIndex;
          node.classList.toggle(styles.active, isActive);
          if (isActive) node.setAttribute("aria-current", "step");
          else node.removeAttribute("aria-current");
        });
      }

      const theme = sections[activeIndex].dataset.theme === "light" ? "light" : "dark";
      if (theme !== currentTheme) {
        currentTheme = theme;
        root.dataset.railTheme = theme;
      }
    };

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: "top top",
      end: "bottom bottom",
      onUpdate: update,
      onRefresh: update,
    });

    update();

    return () => trigger.kill();
  }, []);

  const onNodeClick = (
    event: MouseEvent<HTMLAnchorElement>,
    id: string,
  ) => {
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (lenis && !reduceMotion) {
      lenis.scrollTo(target, { offset: -window.innerHeight * 0.08 });
    } else {
      target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <nav
      className={styles.rail}
      data-rail-theme="dark"
      ref={rootRef}
      aria-label="About page progress"
    >
      <div className={styles.track}>
        <div className={styles.fill} />
        {chapters.map((chapter, index) => (
          <a
            className={`${styles.node} ${index === 0 ? styles.active : ""}`}
            href={`#${chapter.id}`}
            key={chapter.id}
            style={
              { "--node-position": `${8 + index * 42}%` } as CSSProperties
            }
            aria-current={index === 0 ? "step" : undefined}
            data-cursor="link"
            onClick={(event) => onNodeClick(event, chapter.id)}
          >
            <span className={styles.dot} aria-hidden="true" />
            <span className={styles.label}>{`${chapter.index} ${chapter.label}`}</span>
          </a>
        ))}
      </div>
    </nav>
  );
}
