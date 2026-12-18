"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { Cursor } from "@/components/hero/Cursor";
import { MenuOverlay } from "@/components/hero/MenuOverlay";
import { Navbar } from "@/components/hero/Navbar";
import { usePageReady } from "@/components/transition/TransitionProvider";
import { useSmoothScroll } from "@/lib/smoothScroll";
import { PipelineLine } from "./PipelineLine";
import styles from "./about.module.css";

gsap.registerPlugin(ScrollTrigger, SplitText);

type AboutShellProps = {
  children: ReactNode;
};

type Mode = "full" | "quick";

export function AboutShell({ children }: AboutShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const motionRef = useRef<gsap.Context | null>(null);
  const matchMediaRef = useRef<gsap.MatchMedia | null>(null);
  const splitsRef = useRef<SplitText[]>([]);
  const interactionCleanupRef = useRef<(() => void) | null>(null);
  const { lenis } = useSmoothScroll();
  const lenisRef = useRef(lenis);

  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  const disposeMotion = useCallback(() => {
    matchMediaRef.current?.revert();
    matchMediaRef.current = null;
    interactionCleanupRef.current?.();
    interactionCleanupRef.current = null;
    motionRef.current?.revert();
    motionRef.current = null;
    splitsRef.current.forEach((split) => split.revert());
    splitsRef.current = [];
    rootRef.current
      ?.querySelectorAll("[data-journey-layout]")
      .forEach((layout) => layout.removeAttribute("data-journey-enhanced"));
  }, []);

  const onPageReady = useCallback(
    (mode: Mode) => {
      const root = rootRef.current;
      if (!root) return;

      disposeMotion();

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }

      const cleanups: Array<() => void> = [];
      const splitMap = new Map<Element, SplitText>();

      const context = gsap.context(() => {
        const splitTargets = Array.from(
          root.querySelectorAll<HTMLElement>("[data-about-split]"),
        );
        const splits = splitTargets.map((target) =>
          SplitText.create(target, {
            type: "words",
            mask: "words",
            wordsClass: styles.splitWord,
            aria: "auto",
          }),
        );
        splitsRef.current = splits;
        splits.forEach((split, index) => {
          splitMap.set(splitTargets[index], split);
        });

        const introLine = root.querySelector<HTMLElement>(
          "[data-about-eyebrow-line]",
        );
        const introCopies = gsap.utils.toArray<HTMLElement>(
          "[data-about-intro-copy]",
          root,
        );
        const introClosing = root.querySelector<HTMLElement>(
          "[data-about-intro-closing]",
        );
        const figure = root.querySelector<HTMLElement>(
          "[data-instrument-figure]",
        );
        const instrument = root.querySelector<SVGSVGElement>("[data-instrument]");
        const introWords = splits[0]?.words ?? [];

        const intro = gsap.timeline({
          defaults: { ease: "power3.out" },
          delay: mode === "quick" ? 0.02 : 0.08,
        });

        if (introLine) {
          intro.fromTo(
            introLine,
            { scaleX: 0, transformOrigin: "left center" },
            { scaleX: 1, duration: 0.7 },
            0,
          );
        }

        if (introWords.length > 0) {
          intro.fromTo(
            introWords,
            { yPercent: 110, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.9,
              stagger: 0.075,
            },
            0.08,
          );
        }

        if (introCopies.length > 0) {
          intro.fromTo(
            introCopies,
            { y: 18, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 0.7,
              stagger: 0.06,
            },
            0.42,
          );
        }

        if (introClosing) {
          intro.fromTo(
            introClosing,
            { y: 18, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7 },
            0.62,
          );
        }

        if (figure) {
          intro.fromTo(
            figure,
            { y: 26, autoAlpha: 0, scale: 0.985 },
            {
              y: 0,
              autoAlpha: 1,
              scale: 1,
              duration: 1,
            },
            0.3,
          );
        }
        intro.timeScale(mode === "quick" ? 1.45 : 1);

        const instrumentLines = gsap.utils.toArray<SVGPathElement>(
          "[data-instrument-line]",
          root,
        );
        instrumentLines.forEach((line) => {
          const length = line.getTotalLength();
          gsap.set(line, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });

        if (instrumentLines.length > 0 && figure) {
          gsap.to(instrumentLines, {
            strokeDashoffset: 0,
            duration: 1.5,
            stagger: 0.06,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: figure,
              start: "top 85%",
              once: true,
            },
          });
        }

        const core = root.querySelector<SVGElement>("[data-instrument-core]");
        const pulse = root.querySelector<SVGElement>("[data-instrument-pulse]");
        if (core && figure) {
          gsap.fromTo(
            core,
            { strokeOpacity: 0.35 },
            {
              strokeOpacity: 0.85,
              duration: 1.2,
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
              scrollTrigger: {
                trigger: figure,
                start: "top bottom",
                end: "bottom top",
                toggleActions: "play pause resume pause",
              },
            },
          );
        }
        if (pulse && figure) {
          gsap.fromTo(
            pulse,
            {
              scale: 0.6,
              autoAlpha: 0.35,
              transformOrigin: "center center",
            },
            {
              scale: 2.1,
              autoAlpha: 0,
              duration: 2.2,
              repeat: -1,
              ease: "power1.out",
              scrollTrigger: {
                trigger: figure,
                start: "top bottom",
                end: "bottom top",
                toggleActions: "play pause resume pause",
              },
            },
          );
        }

        if (instrument && figure) {
          gsap.fromTo(
            instrument,
            { y: 16 },
            {
              y: -12,
              ease: "none",
              scrollTrigger: {
                trigger: figure,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            },
          );
        }

        gsap.utils
          .toArray<HTMLElement>("[data-about-section]", root)
          .forEach((section) => {
            if (section.id === "about") return;

            const items = Array.from(
              section.querySelectorAll<HTMLElement>("[data-about-reveal]"),
            );
            if (items.length === 0) return;

            const sectionTimeline = gsap.timeline({
              scrollTrigger: {
                trigger: section,
                start: "top 78%",
                once: true,
              },
              defaults: { duration: 0.7, ease: "power3.out" },
            });

            sectionTimeline.from(items, {
              y: 26,
              autoAlpha: 0,
              stagger: 0.08,
              immediateRender: false,
            });

            const heading = section.querySelector<HTMLElement>("[data-about-split]");
            const headingSplit = heading ? splitMap.get(heading) : undefined;
            if (headingSplit) {
              sectionTimeline.from(
                headingSplit.words,
                {
                  yPercent: 110,
                  autoAlpha: 0,
                  duration: 0.85,
                  stagger: 0.06,
                  immediateRender: false,
                },
                0.05,
              );
            }
          });

        gsap.utils.toArray<HTMLElement>("[data-tool-group]", root).forEach((group) => {
          const rule = group.querySelector<HTMLElement>("[data-group-rule]");
          const names = gsap.utils.toArray<HTMLElement>(
            "[data-tool-name]",
            group,
          );
          const descriptions = gsap.utils.toArray<HTMLElement>(
            "[data-tool-description]",
            group,
          );

          const groupTimeline = gsap.timeline({
            scrollTrigger: {
              trigger: group,
              start: "top 88%",
              once: true,
            },
            defaults: { ease: "power3.out" },
          });

          if (rule) {
            groupTimeline.fromTo(
              rule,
              { scaleX: 0, transformOrigin: "left center" },
              { scaleX: 1, duration: 0.8 },
              0,
            );
          }

          if (names.length > 0) {
            groupTimeline.from(
              names,
              {
                y: 14,
                autoAlpha: 0,
                duration: 0.55,
                stagger: 0.06,
                immediateRender: false,
              },
              0.08,
            );
          }

          if (descriptions.length > 0) {
            groupTimeline.from(
              descriptions,
              {
                y: 8,
                autoAlpha: 0,
                duration: 0.45,
                stagger: 0.05,
                immediateRender: false,
              },
              0.18,
            );
          }
        });
      }, root);

      motionRef.current = context;

      const finePointer = window.matchMedia("(pointer: fine)").matches;
      if (finePointer) {
        gsap.utils.toArray<HTMLElement>("[data-tool-item]", root).forEach((item) => {
          const name = item.querySelector<HTMLElement>("[data-tool-name]");
          if (!name) return;

          const enter = () => {
            gsap.to(name, { x: 8, duration: 0.35, ease: "power3.out" });
          };
          const leave = () => {
            gsap.to(name, { x: 0, duration: 0.5, ease: "power3.out" });
          };

          item.addEventListener("pointerenter", enter);
          item.addEventListener("pointerleave", leave);
          item.addEventListener("focus", enter);
          item.addEventListener("blur", leave);
          cleanups.push(() => {
            item.removeEventListener("pointerenter", enter);
            item.removeEventListener("pointerleave", leave);
            item.removeEventListener("focus", enter);
            item.removeEventListener("blur", leave);
            gsap.killTweensOf(name);
          });
        });
      }
      interactionCleanupRef.current = () => {
        cleanups.forEach((cleanup) => cleanup());
      };

      const matchMedia = gsap.matchMedia(root);
      matchMediaRef.current = matchMedia;

      matchMedia.add("(min-width: 1024px)", () => {
        const layout = root.querySelector<HTMLElement>("[data-journey-layout]");
        if (!layout) return;

        const panels = gsap.utils.toArray<HTMLElement>(
          "[data-journey-panel]",
          layout,
        );
        const markers = gsap.utils.toArray<HTMLAnchorElement>(
          "[data-journey-marker]",
          layout,
        );
        const progress = layout.querySelector<HTMLElement>(
          "[data-journey-progress]",
        );
        const count = layout.querySelector<HTMLElement>("[data-journey-count]");
        if (panels.length !== 3 || markers.length !== 3 || !progress) return;

        layout.setAttribute("data-journey-enhanced", "true");

        const panelLines = panels.map((panel) =>
          gsap.utils.toArray<SVGPathElement>("[data-stage-line]", panel),
        );
        panelLines.flat().forEach((line) => {
          const length = line.getTotalLength();
          gsap.set(line, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
        });

        gsap.set(panels.slice(1), { autoAlpha: 0, yPercent: 10 });
        gsap.set(panels[0], { autoAlpha: 1, yPercent: 0 });
        gsap.set(progress, { scaleY: 0, transformOrigin: "top center" });

        const setActive = (index: number) => {
          markers.forEach((marker, markerIndex) => {
            const isActive = markerIndex === index;
            marker.classList.toggle(styles.activeMarker, isActive);
            if (isActive) marker.setAttribute("aria-current", "step");
            else marker.removeAttribute("aria-current");
          });
          if (count) count.textContent = `0${index + 1}`;
        };

        const timeline = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: layout,
            start: "top top+=96",
            end: "bottom bottom-=96",
            scrub: 0.7,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const index = self.progress < 0.34 ? 0 : self.progress < 0.7 ? 1 : 2;
              setActive(index);
            },
          },
        });

        timeline.to(progress, { scaleY: 1, duration: 2.4 }, 0);
        timeline.to(
          panelLines[0],
          { strokeDashoffset: 0, duration: 0.5, stagger: 0.06 },
          0,
        );
        timeline.to(
          panels[0],
          { autoAlpha: 0, yPercent: -8, duration: 0.35 },
          0.75,
        );
        timeline.fromTo(
          panels[1],
          { autoAlpha: 0, yPercent: 10 },
          { autoAlpha: 1, yPercent: 0, duration: 0.35 },
          0.85,
        );
        timeline.to(
          panelLines[1],
          { strokeDashoffset: 0, duration: 0.55, stagger: 0.05 },
          0.95,
        );
        timeline.to(
          panels[1],
          { autoAlpha: 0, yPercent: -8, duration: 0.35 },
          1.65,
        );
        timeline.fromTo(
          panels[2],
          { autoAlpha: 0, yPercent: 10 },
          { autoAlpha: 1, yPercent: 0, duration: 0.35 },
          1.75,
        );
        timeline.to(
          panelLines[2],
          { strokeDashoffset: 0, duration: 0.55, stagger: 0.05 },
          1.85,
        );

        const markerCleanups = markers.map((marker, index) => {
          const onClick = (event: MouseEvent) => {
            event.preventDefault();
            const layoutTop = layout.getBoundingClientRect().top + window.scrollY;
            const scrollable = Math.max(
              1,
              layout.offsetHeight - window.innerHeight + 192,
            );
            const target = layoutTop + scrollable * [0, 0.5, 1][index];

            if (lenisRef.current) {
              lenisRef.current.scrollTo(target, { duration: 1.1 });
            } else {
              window.scrollTo({ top: target, behavior: "smooth" });
            }
          };
          marker.addEventListener("click", onClick);
          return () => marker.removeEventListener("click", onClick);
        });

        return () => {
          markerCleanups.forEach((cleanup) => cleanup());
          layout.removeAttribute("data-journey-enhanced");
          gsap.killTweensOf([
            progress,
            ...panels,
            ...panelLines.flat(),
          ]);
        };
      }, root);

      ScrollTrigger.refresh();
    },
    [disposeMotion],
  );

  usePageReady(onPageReady);

  useEffect(() => {
    return () => disposeMotion();
  }, [disposeMotion]);

  return (
    <div className={styles.page} ref={rootRef}>
      <Cursor />
      <Navbar
        menuOpen={menuOpen}
        onMenuClick={() => setMenuOpen((value) => !value)}
      />
      <MenuOverlay open={menuOpen} onClose={() => setMenuOpen(false)} />
      <PipelineLine />
      <main id="main">{children}</main>
    </div>
  );
}
