"use client";

import { useEffect, useRef, type RefObject } from "react";
import { gsap } from "gsap";
import type { Project } from "@/content/projects";

type PointerPosition = { x: number; y: number };

export function useWorkPreview(
  cardRef: RefObject<HTMLDivElement | null>,
  stripRef: RefObject<HTMLDivElement | null>,
  listRef: RefObject<HTMLUListElement | null>,
  projects: readonly Project[],
) {
  const pointerRef = useRef<PointerPosition>({ x: 0, y: 0 });
  const activeIndexRef = useRef(-1);
  const shownRef = useRef(false);
  const ignoreUntilRef = useRef(0);

  useEffect(() => {
    const card = cardRef.current;
    const strip = stripRef.current;
    const list = listRef.current;
    if (!card || !strip || !list) return;

    const capable = window.matchMedia(
      "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    ).matches;
    if (!capable) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    const xTo = gsap.quickTo(card, "x", { duration: 0.8, ease: "power3.out" });
    const yTo = gsap.quickTo(card, "y", { duration: 0.8, ease: "power3.out" });
    const stripTo = gsap.quickTo(strip, "yPercent", { duration: 0.7, ease: "power3.out" });
    const view = card.querySelector<HTMLElement>("[data-work-preview-view]");
    const size = () => card.getBoundingClientRect().width;

    gsap.set(card, { autoAlpha: 0, scale: 0, transformOrigin: "center" });
    gsap.set(view, { scale: 0, transformOrigin: "center" });

    let lastScrollY = window.scrollY;
    let lastPointerSignature = "";
    let lastLayoutSignature = "";

    const setActive = (index: number) => {
      if (index === activeIndexRef.current || index < 0 || index >= projects.length) return;
      activeIndexRef.current = index;
      const next = projects[index];

      list.querySelectorAll<HTMLElement>("[data-work-row]").forEach((row) => {
        row.dataset.previewActive = row.dataset.workRow === next.slug ? "true" : "false";
      });

      stripTo(-(100 / projects.length) * index);
    };

    const show = (x: number, y: number) => {
      if (shownRef.current || Date.now() < ignoreUntilRef.current) return;
      const cardSize = size();
      gsap.set(card, { x: x - cardSize / 2, y: y - cardSize / 2 });
      shownRef.current = true;
      gsap.to(card, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "expo.out", overwrite: true });
      if (view) {
        gsap.fromTo(
          view,
          { scale: 0 },
          { scale: 1, duration: 0.4, delay: 0.1, ease: "back.out(1.6)", overwrite: true },
        );
      }
    };

    const hide = () => {
      if (!shownRef.current) return;
      shownRef.current = false;
      activeIndexRef.current = -1;
      if (view) gsap.to(view, { scale: 0, duration: 0.2, ease: "power2.in", overwrite: true });
      gsap.to(card, { autoAlpha: 0, scale: 0, duration: 0.35, ease: "power3.in", overwrite: true });
      list.querySelectorAll<HTMLElement>("[data-work-row]").forEach((row) => {
        row.dataset.previewActive = "false";
      });
    };

    const onMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
      const cardSize = size();
      xTo(event.clientX - cardSize / 2);
      yTo(event.clientY - cardSize / 2);
    };

    const onEnter = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
      show(event.clientX, event.clientY);
    };

    const onLeave = () => hide();
    const onWindowLeave = () => hide();
    const onClick = () => hide();

    const onFocus = (event: FocusEvent) => {
      const row = (event.target as HTMLElement).closest<HTMLElement>("[data-work-row]");
      if (!row) return;
      const index = projects.findIndex((project) => project.slug === row.dataset.workRow);
      setActive(index);
      const rect = row.getBoundingClientRect();
      const cardSize = size();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      gsap.set(card, { x: x - cardSize / 2, y: y - cardSize / 2 });
      show(x, y);
    };

    const onBlur = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (!next || !list.contains(next)) hide();
    };

    const onResize = () => {
      gsap.set(strip, { yPercent: activeIndexRef.current >= 0
        ? -(100 / projects.length) * activeIndexRef.current
        : 0 });
    };

    list.addEventListener("pointermove", onMove, { passive: true });
    list.addEventListener("pointerenter", onEnter, { passive: true });
    list.addEventListener("pointerleave", onLeave, { passive: true });
    list.addEventListener("focusin", onFocus);
    list.addEventListener("focusout", onBlur);
    list.addEventListener("click", onClick);
    window.addEventListener("mouseleave", onWindowLeave);
    window.addEventListener("resize", onResize);

    const update = () => {
      const pointer = pointerRef.current;
      const scrollY = window.scrollY;
      const pointerSignature = `${pointer.x}:${pointer.y}`;
      const layoutSignature = `${window.innerWidth}:${window.innerHeight}:${scrollY}`;

      if (
        pointerSignature === lastPointerSignature &&
        scrollY === lastScrollY &&
        layoutSignature === lastLayoutSignature
      ) {
        return;
      }

      lastPointerSignature = pointerSignature;
      lastScrollY = scrollY;
      lastLayoutSignature = layoutSignature;

      if (pointer.x === 0 && pointer.y === 0) return;
      const rect = list.getBoundingClientRect();
      const insideList =
        pointer.x >= rect.left &&
        pointer.x <= rect.right &&
        pointer.y >= rect.top &&
        pointer.y <= rect.bottom;
      if (!insideList) {
        hide();
        return;
      }

      show(pointer.x, pointer.y);
      const el = document.elementFromPoint(pointer.x, pointer.y);
      const row = el?.closest<HTMLElement>("[data-work-row]");
      if (!row) return;
      const index = projects.findIndex((project) => project.slug === row.dataset.workRow);
      setActive(index);
    };

    gsap.ticker.add(update);

    return () => {
      gsap.ticker.remove(update);
      list.removeEventListener("pointermove", onMove);
      list.removeEventListener("pointerenter", onEnter);
      list.removeEventListener("pointerleave", onLeave);
      list.removeEventListener("focusin", onFocus);
      list.removeEventListener("focusout", onBlur);
      list.removeEventListener("click", onClick);
      window.removeEventListener("mouseleave", onWindowLeave);
      window.removeEventListener("resize", onResize);
      gsap.killTweensOf([card, strip, view].filter(Boolean));
      ignoreUntilRef.current = 0;
      shownRef.current = false;
      activeIndexRef.current = -1;
    };
  }, [cardRef, listRef, projects, stripRef]);

  return {
    ignoreHoverFor(milliseconds: number) {
      ignoreUntilRef.current = Date.now() + milliseconds;
    },
  };
}
