"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { Container } from "@/components/layout/Container";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { usePageReady } from "@/components/transition/TransitionProvider";
import { projects } from "@/content/projects";
import { workCopy } from "@/content/work";
import { WorkPreview } from "./WorkPreview";
import { ProjectCover } from "./ProjectCover";
import styles from "./WorkArchive.module.css";

type Filter = "all" | "applications" | "machine-learning";
type View = "list" | "grid";

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={styles.arrow}>
      <path d="M4 16 16 4M6 4h10v10" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function WorkArchive() {
  const rootRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const archiveWrapperRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("list");
  const [activeSlug, setActiveSlug] = useState<string | null>(null);

  const onReady = useCallback((mode: "full" | "quick") => {
    const root = rootRef.current;
    if (!root) return;
    const ctx = gsap.context(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const targets = root.querySelectorAll<HTMLElement>("[data-archive-reveal]");
        gsap.set(targets, { autoAlpha: 1, clearProps: "all" });
        return;
      }

      if (mode === "quick") {
        gsap.fromTo(
          root.querySelectorAll<HTMLElement>("[data-archive-reveal]"),
          { autoAlpha: 0.4, y: 12 },
          { autoAlpha: 1, y: 0, duration: 0.4, ease: "power3.out", clearProps: "transform,willChange" },
        );
        return;
      }

      const headingLines = root.querySelectorAll<HTMLElement>(`.${styles.lineInner}`);
      const controls = root.querySelector<HTMLElement>(`.${styles.controls}`);
      const header = root.querySelector<HTMLElement>(`.${styles.tableHeader}`);
      const hairlines = root.querySelectorAll<HTMLElement>(`[data-work-rule]`);
      const rows = root.querySelectorAll<HTMLElement>(`.${styles.rowLink}`);
      const archive = root.querySelector<HTMLElement>(`.${styles.archiveAction}`);
      const timeline = gsap.timeline({ defaults: { ease: "power3.out" } });

      timeline.fromTo(
        headingLines,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.9, stagger: 0.08, ease: "power4.out" },
        0,
      );
      timeline.fromTo(
        controls,
        { autoAlpha: 0, y: 20 },
        { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.05, ease: "power3.out", clearProps: "transform,willChange" },
        0.25,
      );
      timeline.fromTo(
        header,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.45, ease: "power2.out", clearProps: "opacity" },
        0.4,
      );
      timeline.fromTo(
        hairlines,
        { scaleX: 0, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.9, stagger: 0.06, ease: "power3.inOut", clearProps: "transform" },
        0.42,
      );
      timeline.fromTo(
        rows,
        { autoAlpha: 0, y: 24 },
        { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.06, ease: "power3.out", clearProps: "transform,willChange" },
        0.48,
      );
      timeline.fromTo(
        archive,
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out", clearProps: "transform,willChange" },
        0.85,
      );
    }, root);
    return () => ctx.revert();
  }, []);

  usePageReady(onReady);

  useEffect(() => {
    const useGrid =
      window.matchMedia("(max-width: 1023px), (pointer: coarse), (prefers-reduced-motion: reduce)").matches;
    if (!useGrid) return;
    const frame = window.requestAnimationFrame(() => setView("grid"));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const wrapper = archiveWrapperRef.current;
    if (!wrapper) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const entering = Array.from(wrapper.querySelectorAll<HTMLElement>(
        view === "grid" ? `.${styles.gridCard}` : `.${styles.rowLink}`,
      ));
      gsap.fromTo(
        entering,
        { autoAlpha: 0, y: view === "grid" ? 24 : 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: view === "grid" ? 0.5 : 0.45,
          stagger: view === "grid" ? 0.06 : 0.05,
          ease: "power3.out",
          clearProps: "transform,willChange",
        },
      );
    }, wrapper);
    return () => ctx.revert();
  }, [filter, view]);

  useEffect(() => {
    const cards = Array.from(rootRef.current?.querySelectorAll<HTMLElement>(`.${styles.gridCard}`) ?? []);
    if (cards.length === 0) return;
    if (!window.matchMedia("(pointer: fine), (prefers-reduced-motion: no-preference)").matches) return;

    const cleanups: Array<() => void> = [];
    cards.forEach((card) => {
      const image = card.querySelector<HTMLElement>(`.${styles.gridImage}`);
      const viewDisc = card.querySelector<HTMLElement>(`[data-grid-view]`);
      if (!image || !viewDisc) return;

      gsap.set(viewDisc, { scale: 0, xPercent: -50, yPercent: -50 });
      const xTo = gsap.quickTo(viewDisc, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(viewDisc, "y", { duration: 0.5, ease: "power3.out" });

      const onMove = (event: PointerEvent) => {
        const rect = image.getBoundingClientRect();
        xTo(event.clientX - rect.left);
        yTo(event.clientY - rect.top);
      };
      const show = () => gsap.to(viewDisc, { scale: 1, duration: 0.35, ease: "back.out(1.6)", overwrite: true });
      const hide = () => gsap.to(viewDisc, { scale: 0, duration: 0.2, ease: "power2.in", overwrite: true });

      image.addEventListener("pointermove", onMove);
      image.addEventListener("pointerenter", show);
      image.addEventListener("pointerleave", hide);
      cleanups.push(() => {
        image.removeEventListener("pointermove", onMove);
        image.removeEventListener("pointerenter", show);
        image.removeEventListener("pointerleave", hide);
        gsap.killTweensOf(viewDisc);
      });
    });

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [filter, view]);

  const counts = {
    all: projects.length,
    applications: projects.filter((project) => project.filter === "applications").length,
    "machine-learning": projects.filter((project) => project.filter === "machine-learning").length,
  };

  const visibleProjects = projects
    .filter((project) => filter === "all" || project.filter === filter)
    .sort((a, b) => Number(b.year) - Number(a.year));

  const applyFilter = (nextFilter: Filter) => {
    if (nextFilter === filter) return;
    const wrapper = archiveWrapperRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!wrapper || reduced) {
      setFilter(nextFilter);
      return;
    }

    const outgoing = Array.from(wrapper.querySelectorAll<HTMLElement>(
      view === "grid" ? `.${styles.gridCard}` : `.${styles.rowLink}`,
    ));
    const currentHeight = wrapper.offsetHeight;

    gsap.to(outgoing, {
      autoAlpha: 0,
      y: -12,
      duration: 0.25,
      stagger: 0.03,
      ease: "power2.in",
      onComplete: () => {
        gsap.set(wrapper, { height: currentHeight });
        setFilter(nextFilter);
        window.requestAnimationFrame(() => {
          const nextHeight = wrapper.scrollHeight;
          gsap.set(wrapper, { height: currentHeight });
          gsap.to(wrapper, {
            height: nextHeight,
            duration: 0.4,
            ease: "power3.inOut",
            onComplete: () => gsap.set(wrapper, { clearProps: "height" }),
          });
        });
      },
    });
  };

  const applyView = (nextView: View) => {
    if (nextView === view) return;
    const wrapper = archiveWrapperRef.current;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!wrapper || reduced) {
      setView(nextView);
      return;
    }

    const outgoing = Array.from(wrapper.querySelectorAll<HTMLElement>(
      view === "grid" ? `.${styles.gridCard}` : `.${styles.rowLink}`,
    ));
    const currentHeight = wrapper.offsetHeight;
    gsap.to(outgoing, {
      autoAlpha: 0,
      y: -12,
      duration: 0.25,
      stagger: 0.03,
      ease: "power2.in",
      onComplete: () => {
        gsap.set(wrapper, { height: currentHeight });
        setView(nextView);
        window.requestAnimationFrame(() => {
          const nextHeight = wrapper.scrollHeight;
          gsap.set(wrapper, { height: currentHeight });
          gsap.to(wrapper, {
            height: nextHeight,
            duration: 0.4,
            ease: "power3.inOut",
            onComplete: () => gsap.set(wrapper, { clearProps: "height" }),
          });
        });
      },
    });
  };

  return (
    <main ref={rootRef} className={styles.page}>
      <Container>
        <header className={styles.headingBlock}>
          <h1 className={styles.title} data-archive-reveal>
            <span className={styles.lineMask}>
              <span className={styles.lineInner}>{workCopy.heading[0]}</span>
            </span>
            <span className={styles.lineMask}>
              <span className={styles.lineInner}>and <em>tested.</em></span>
            </span>
          </h1>
        </header>

        <div className={styles.controls} data-archive-reveal>
          <div className={styles.filters} role="group" aria-label="Filter projects">
            {([
              ["all", "All"],
              ["applications", "Applications"],
              ["machine-learning", "Machine learning"],
            ] as const).map(([value, label]) => (
              <button
                className={styles.filterPill}
                data-active={filter === value}
                type="button"
                key={value}
                aria-pressed={filter === value}
                onClick={() => applyFilter(value)}
              >
                <span>{label}</span>
                <sup>{counts[value]}</sup>
              </button>
            ))}
          </div>

          <div className={styles.viewToggles} aria-label="View options">
            <button
              type="button"
              className={styles.viewButton}
              data-active={view === "list"}
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => applyView("list")}
            >
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <path d="M4 7H24M4 14H24M4 21H24" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.viewButton}
              data-active={view === "grid"}
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => applyView("grid")}
            >
              <svg viewBox="0 0 28 28" aria-hidden="true">
                <rect x="5" y="5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <rect x="16" y="5" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <rect x="5" y="16" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
                <rect x="16" y="16" width="7" height="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
              </svg>
            </button>
          </div>
        </div>

        <div className={styles.tableHeader} data-archive-reveal>
          {workCopy.columns.map((column) => (
            <span className={styles.tableLabel} key={column}>{column}</span>
          ))}
        </div>

        <div ref={archiveWrapperRef} className={styles.archiveWrapper} data-archive-reveal>
          {view === "list" ? (
            <ul
              ref={listRef}
              className={styles.rows}
              aria-label="Projects"
              onPointerLeave={() => setActiveSlug(null)}
              onBlurCapture={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                  setActiveSlug(null);
                }
              }}
            >
              {visibleProjects.map((project) => (
                <li
                  className={styles.rowItem}
                  key={project.slug}
                  data-work-row={project.slug}
                  data-active={activeSlug === project.slug}
                >
                  <span className={styles.rowRule} data-work-rule="" aria-hidden="true" />
                  <TransitionLink
                    className={styles.rowLink}
                    href={`/work/${project.slug}`}
                    label={project.title}
                    onPointerEnter={() => setActiveSlug(project.slug)}
                    onFocus={() => setActiveSlug(project.slug)}
                  >
                    <span className={styles.projectTitle}>{project.title}</span>
                    <span className={styles.context}>{project.context}</span>
                    <span className={styles.stack}>{project.stackLine}</span>
                    <span className={styles.year}>{project.year}</span>
                  </TransitionLink>
                </li>
              ))}
            </ul>
          ) : (
            <div className={styles.grid}>
              {visibleProjects.map((project) => (
                <TransitionLink
                  className={styles.gridCard}
                  href={`/work/${project.slug}`}
                  label={project.title}
                  key={project.slug}
                >
                  <div className={styles.gridImage} style={{ backgroundColor: project.modalColor }}>
                    <ProjectCover
                      src={project.cover}
                      title={project.title}
                      sizes="(min-width: 1024px) 40vw, 88vw"
                      className={styles.gridProjectCover}
                    />
                    <span className={styles.gridViewDisc} data-grid-view="" aria-hidden="true">View</span>
                  </div>
                  <div className={styles.gridMeta}>
                    <span className={styles.gridTitle}>{project.title}</span>
                    <span className={styles.gridStack}>{project.stackLine} · {project.year}</span>
                  </div>
                </TransitionLink>
              ))}
            </div>
          )}
        </div>

        <div className={styles.archiveAction} data-archive-reveal>
          <a
            className={styles.archivePill}
            href={workCopy.archiveHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>{workCopy.archiveLabel}</span>
            <ArrowUpRight />
          </a>
        </div>
        <span className={styles.liveRegion} aria-live="polite" aria-atomic="true">
          {visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"}
        </span>
      </Container>
      {view === "list" && (
        <WorkPreview projects={visibleProjects} listRef={listRef} />
      )}
    </main>
  );
}
