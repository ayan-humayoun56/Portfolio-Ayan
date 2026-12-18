"use client";

import Image from "next/image";
import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "@/components/layout/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { projects } from "@/content/projects";
import styles from "./SelectedWork.module.css";

gsap.registerPlugin(ScrollTrigger);

function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 28 28" aria-hidden="true">
      <path d="M6 22 22 6M8 6h14v14" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function SelectedWork() {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const moreLinkRef = useRef<HTMLAnchorElement>(null);
  const moreLabelRef = useRef<HTMLSpanElement>(null);
  const [activeProject, setActiveProject] = useState<string | null>(null);
  const activeProjectRef = useRef<string | null>(null);

  useLayoutEffect(() => {
    activeProjectRef.current = activeProject;
  }, [activeProject]);

  const activate = useCallback((slug: string, row?: HTMLElement) => {
    setActiveProject(slug);
    if (!row || !previewRef.current || !window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches) return;
    const rowRect = row.getBoundingClientRect();
    const card = previewRef.current;
    const cardWidth = card.offsetWidth;
    const cardHeight = card.offsetHeight;
    const x = gsap.utils.clamp(16, window.innerWidth - cardWidth - 16, rowRect.left + rowRect.width / 2 - cardWidth / 2);
    const y = gsap.utils.clamp(16, window.innerHeight - cardHeight - 16, rowRect.top + rowRect.height / 2 - cardHeight / 2);
    gsap.to(card, { x, y, duration: 0.45, ease: "power3.out", overwrite: true });
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    const card = previewRef.current;
    if (!root || !list || !card) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fineDesktop = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;
    let removePointerListener = () => {};
    const ctx = gsap.context(() => {
      const rules = root.querySelectorAll<HTMLElement>("[data-project-rule]");
      if (!reduced) {
        rules.forEach((rule, index) => {
          gsap.fromTo(rule, { scaleX: 0 }, {
            scaleX: 1,
            duration: 0.9,
            delay: index * 0.1,
            ease: "power3.inOut",
            scrollTrigger: { trigger: rule.closest("[data-project-row]"), start: "top 84%", once: true },
          });
        });
      }

      if (!fineDesktop || reduced) return;
      gsap.set(card, { autoAlpha: 0, scale: 0.4, clipPath: "inset(8% round 20px)", transformOrigin: "center" });
      const xTo = gsap.quickTo(card, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(card, "y", { duration: 0.5, ease: "power3.out" });
      const rotationTo = gsap.quickTo(card, "rotation", { duration: 0.5, ease: "power3.out" });
      let lastX = 0;
      let lastTime = 0;
      const onMove = (event: PointerEvent) => {
        if (!activeProjectRef.current) return;
        const cardWidth = card.offsetWidth;
        const cardHeight = card.offsetHeight;
        const x = gsap.utils.clamp(16, window.innerWidth - cardWidth - 16, event.clientX + 74 - cardWidth / 2);
        const y = gsap.utils.clamp(16, window.innerHeight - cardHeight - 16, event.clientY + 34 - cardHeight / 2);
        xTo(x);
        yTo(y);
        const elapsedFrames = Math.max(1, (event.timeStamp - lastTime) / 16.7);
        const horizontalVelocity = lastTime ? (event.clientX - lastX) / elapsedFrames : 0;
        rotationTo(gsap.utils.clamp(-8, 8, horizontalVelocity * 0.02));
        lastX = event.clientX;
        lastTime = event.timeStamp;
      };
      list.addEventListener("pointermove", onMove, { passive: true });
      removePointerListener = () => list.removeEventListener("pointermove", onMove);
    }, root);

    return () => {
      removePointerListener();
      ctx.revert();
    };
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const card = previewRef.current;
    if (!root || !card) return;
    const ctx = gsap.context(() => {
      const imageLayers = root.querySelectorAll<HTMLElement>("[data-preview-image]");
      const viewDisc = card.querySelector<HTMLElement>("[data-view-disc]");
      if (activeProject) {
        gsap.to(card, { autoAlpha: 1, scale: 1, clipPath: "inset(0% round 20px)", duration: 0.45, ease: "power3.out", overwrite: true });
        imageLayers.forEach((image) => {
          const active = image.dataset.previewImage === activeProject;
          gsap.to(image, { autoAlpha: active ? 1 : 0, scale: active ? 1 : 1.08, duration: 0.35, ease: "power2.out", overwrite: true });
        });
        if (viewDisc) gsap.fromTo(viewDisc, { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(1.6)", overwrite: true });
      } else {
        gsap.to(card, { autoAlpha: 0, scale: 0.4, clipPath: "inset(8% round 20px)", duration: 0.3, ease: "power2.in", overwrite: true });
        if (viewDisc) gsap.to(viewDisc, { scale: 0, duration: 0.2, ease: "power2.in", overwrite: true });
      }
    }, root);
    return () => ctx.revert();
  }, [activeProject]);

  useLayoutEffect(() => {
    const link = moreLinkRef.current;
    const label = moreLabelRef.current;
    if (!link || !label || window.matchMedia("(pointer: coarse), (prefers-reduced-motion: reduce)").matches) return;
    const xTo = gsap.quickTo(link, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(link, "y", { duration: 0.5, ease: "power3.out" });
    const labelXTo = gsap.quickTo(label, "x", { duration: 0.5, ease: "power3.out" });
    const labelYTo = gsap.quickTo(label, "y", { duration: 0.5, ease: "power3.out" });
    const onMove = (event: PointerEvent) => {
      const rect = link.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      if (Math.hypot(dx, dy) < rect.width * 1.4) {
        xTo(dx * 0.35); yTo(dy * 0.35);
        labelXTo(dx * 0.55); labelYTo(dy * 0.55);
      } else {
        xTo(0); yTo(0); labelXTo(0); labelYTo(0);
      }
    };
    const onLeave = () => {
      gsap.to(link, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, .4)" });
      gsap.to(label, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, .4)" });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    link.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      link.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf([link, label]);
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      <Container>
        <header className={styles.header}>
          <SectionLabel index="02">Selected work</SectionLabel>
          <h2 id="work-title" className={`type-section ${styles.title}`}>Selected work</h2>
          <p className={styles.count}>03 PROJECTS</p>
        </header>

        <ul
          ref={listRef}
          className={styles.rows}
          onPointerLeave={() => setActiveProject(null)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setActiveProject(null);
          }}
        >
          {projects.map((project) => (
            <li key={project.slug} className={styles.row} data-project-row data-active={activeProject === project.slug} data-dimmed={Boolean(activeProject && activeProject !== project.slug)}>
              <span className={styles.rowRule} data-project-rule aria-hidden="true" />
              <TransitionLink
                className={styles.rowLink}
                href={`/work/${project.slug}`}
                label={project.title}
                onPointerEnter={() => setActiveProject(project.slug)}
                onFocus={(event) => activate(project.slug, event.currentTarget)}
              >
                <span className={styles.index}>{project.index}</span>
                <span className={styles.projectCopy}>
                  <span className={styles.rowTitle}>{project.title}</span>
                <span className={styles.summary}>{project.summary}</span>
                <span className={styles.inlineCover}>
                    <Image src={project.cover} alt="" fill sizes="(max-width: 767px) 88vw, 80vw" />
                  </span>
                </span>
                <span className={styles.tags}>
                  {project.tags.map((tag) => <span key={tag}>{tag}</span>)}
                </span>
                <ArrowUpRight className={styles.rowArrow} />
                {project === projects[projects.length - 1] && <span className={`${styles.rowRule} ${styles.rowBottomRule}`} data-project-rule aria-hidden="true" />}
              </TransitionLink>
            </li>
          ))}
        </ul>

        <div className={styles.moreWrap}>
          <TransitionLink ref={moreLinkRef} className={styles.moreLink} href="/work" label="Work">
            <span className={styles.moreFill} aria-hidden="true" />
            <span ref={moreLabelRef} className={styles.moreLabel}>View more<br />work<ArrowUpRight className={styles.moreArrow} /></span>
          </TransitionLink>
        </div>
      </Container>

      <div ref={previewRef} className={styles.preview} aria-hidden="true" data-work-preview>
        {projects.map((project) => (
          <div key={project.slug} className={styles.previewImage} data-preview-image={project.slug}>
            <Image src={project.cover} alt="" fill sizes="(min-width: 1024px) 24vw, 0px" />
          </div>
        ))}
        <span className={styles.viewDisc} data-view-disc>View</span>
      </div>
    </div>
  );
}
