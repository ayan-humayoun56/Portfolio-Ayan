"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Container } from "@/components/layout/Container";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { usePageReady } from "@/components/transition/TransitionProvider";
import { Project, projects } from "@/content/projects";
import { ProjectCover } from "./ProjectCover";
import styles from "./ProjectCaseStudy.module.css";

gsap.registerPlugin(ScrollTrigger);

type ProjectCaseStudyProps = { project: Project; nextProject: Project };

function ArrowUpRight({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 19 19 5M7 5h12v12" fill="none" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function ProjectCaseStudy({ project, nextProject }: ProjectCaseStudyProps) {
  const rootRef = useRef<HTMLElement>(null);
  const coverRef = useRef<HTMLDivElement>(null);
  const coverImageRef = useRef<HTMLDivElement>(null);
  const nextLinkRef = useRef<HTMLAnchorElement>(null);
  const nextPreviewRef = useRef<HTMLDivElement>(null);
  const nextViewRef = useRef<HTMLSpanElement>(null);
  const introCleanupRef = useRef<(() => void) | null>(null);

  const onReady = useCallback((mode: "full" | "quick") => {
    introCleanupRef.current?.();
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = gsap.context(() => {
      const title = root.querySelector<HTMLElement>("[data-study-title]");
      const intro = root.querySelectorAll<HTMLElement>("[data-study-intro]");
      const strip = root.querySelectorAll<HTMLElement>("[data-study-strip]");
      const cover = coverRef.current;
      const image = coverImageRef.current;
      const flowLine = root.querySelector<HTMLElement>("[data-flow-line]");
      const flowNodes = gsap.utils.toArray<HTMLElement>("[data-flow-node]", root);
      const revealTargets = [title, ...Array.from(intro), ...Array.from(strip)].filter(Boolean);

      if (reduced || mode === "quick") {
        gsap.fromTo(revealTargets, { autoAlpha: 0 }, {
          autoAlpha: 1,
          duration: reduced ? 0.3 : 0.45,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "all",
        });
        if (cover) gsap.fromTo(cover, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, clearProps: "all" });
        if (flowLine) gsap.set(flowLine, { scaleX: 1, scaleY: 1 });
        gsap.set(flowNodes, { autoAlpha: 1 });
        ScrollTrigger.refresh();
        return;
      }

      if (title) gsap.fromTo(title, { yPercent: 110 }, {
        yPercent: 0,
        duration: 1,
        ease: "power4.out",
        clearProps: "transform,willChange",
      });
      gsap.fromTo(intro, { autoAlpha: 0, y: 18 }, {
        autoAlpha: 1,
        y: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: "power3.out",
        clearProps: "transform,willChange",
        delay: 0.18,
      });

      if (cover && image) {
        gsap.fromTo(cover, { clipPath: "inset(14% round 28px)" }, {
          clipPath: "inset(0% round 28px)",
          duration: 1.2,
          ease: "power3.inOut",
          scrollTrigger: { trigger: cover, start: "top 78%", once: true },
        });
        gsap.fromTo(image, { scale: 1.15 }, {
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: cover, start: "top bottom", end: "bottom top", scrub: true },
        });
      }

      strip.forEach((column, index) => {
        gsap.fromTo(column, { autoAlpha: 0, y: 18 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          delay: index * 0.08,
          ease: "power3.out",
          clearProps: "transform,willChange",
          scrollTrigger: { trigger: column, start: "top 88%", once: true },
        });
      });

      if (flowLine && flowNodes.length) {
        const horizontal = window.matchMedia("(min-width: 769px)").matches;
        gsap.set(flowLine, { scaleX: horizontal ? 0 : 1, scaleY: horizontal ? 1 : 0 });
        gsap.set(flowNodes, { autoAlpha: 0.35 });
        gsap.to(flowLine, {
          scaleX: 1,
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: flowLine.parentElement, start: "top 72%", end: "bottom 72%", scrub: true },
        });
        flowNodes.forEach((node) => {
          gsap.to(node, {
            autoAlpha: 1,
            duration: 0.18,
            scrollTrigger: {
              trigger: node,
              start: horizontal ? "left 68%" : "top 72%",
              end: horizontal ? "left 50%" : "top 50%",
              scrub: true,
            },
          });
          const dot = node.querySelector<HTMLElement>("[data-flow-dot]");
          if (dot) gsap.fromTo(dot, { scale: 0.7 }, {
            scale: 1,
            duration: 0.2,
            ease: "power2.out",
            scrollTrigger: { trigger: node, start: horizontal ? "left 70%" : "top 74%", once: true },
          });
        });
      }

      const challengeCards = root.querySelectorAll<HTMLElement>("[data-challenge]");
      if (challengeCards.length) {
        gsap.fromTo(challengeCards, { autoAlpha: 0, y: 16 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,willChange",
          scrollTrigger: { trigger: challengeCards[0].parentElement, start: "top 78%", once: true },
        });
      }
      ScrollTrigger.refresh();
    }, root);
    introCleanupRef.current = () => ctx.revert();
  }, []);

  usePageReady(onReady);

  useEffect(() => () => introCleanupRef.current?.(), []);

  useLayoutEffect(() => {
    const link = nextLinkRef.current;
    const card = nextPreviewRef.current;
    const view = nextViewRef.current;
    if (!link || !card || !view) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const xTo = gsap.quickTo(card, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(card, "y", { duration: 0.5, ease: "power3.out" });
      const rotationTo = gsap.quickTo(card, "rotation", { duration: 0.5, ease: "power3.out" });
      const onMove = (event: PointerEvent) => {
        const width = card.offsetWidth;
        const height = card.offsetHeight;
        xTo(gsap.utils.clamp(16, window.innerWidth - width - 16, event.clientX + 70 - width / 2));
        yTo(gsap.utils.clamp(16, window.innerHeight - height - 16, event.clientY + 36 - height / 2));
        rotationTo(gsap.utils.clamp(-6, 6, event.movementX * 0.3));
      };
      const show = () => {
        gsap.to(card, { autoAlpha: 1, scale: 1, clipPath: "inset(0% round 20px)", duration: 0.45, ease: "power3.out", overwrite: true });
        gsap.fromTo(view, { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(1.6)", overwrite: true });
      };
      const hide = () => {
        gsap.to(card, { autoAlpha: 0, scale: 0.4, clipPath: "inset(8% round 20px)", duration: 0.3, ease: "power2.in", overwrite: true });
        gsap.to(view, { scale: 0, duration: 0.2, ease: "power2.in", overwrite: true });
      };
      link.addEventListener("pointerenter", show);
      link.addEventListener("pointermove", onMove, { passive: true });
      link.addEventListener("pointerleave", hide);
      link.addEventListener("focus", show);
      link.addEventListener("blur", hide);
      return () => {
        link.removeEventListener("pointerenter", show);
        link.removeEventListener("pointermove", onMove);
        link.removeEventListener("pointerleave", hide);
        link.removeEventListener("focus", show);
        link.removeEventListener("blur", hide);
      };
    }, rootRef);
    return () => ctx.revert();
  }, [nextProject]);

  const nextIndex = projects.findIndex((item) => item.slug === nextProject.slug);

  return (
    <main ref={rootRef} className={styles.page} data-theme="light">
      <Container>
        <header className={styles.hero}>
          <div className={styles.heroMeta}>
            <p>CASE STUDY {project.index} / 03 <span aria-hidden="true">·</span> 2 MIN READ</p>
            <TransitionLink href="/work" label="Work" className={styles.allWork}>ALL WORK <ArrowUpRight /></TransitionLink>
          </div>
          <div className={styles.titleMask}><h1 data-study-title>{project.title}</h1></div>
          <p className={styles.kicker} data-study-intro>{project.kicker}</p>
          <p className={styles.projectType} data-study-intro>{project.type}</p>
          <p className={styles.summary} data-study-intro>{project.summary}</p>
        </header>

        <div ref={coverRef} className={styles.heroCover} data-study-cover>
          <div ref={coverImageRef} className={styles.heroCoverImage}>
            <ProjectCover src={project.cover} title={project.title} sizes="(max-width: 768px) 100vw, 92vw" priority />
          </div>
        </div>

        <section className={styles.tldr} aria-label="Project overview">
          <article className={styles.tldrColumn} data-study-strip>
            <h2>OBJECTIVE</h2><p>{project.objective}</p>
          </article>
          <article className={styles.tldrColumn} data-study-strip>
            <h2>ROLE</h2><p>{project.role}</p>
          </article>
          <article className={styles.tldrColumn} data-study-strip>
            <h2>STACK</h2>
            <ul className={styles.stack}>
              {project.stack.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          </article>
          <article className={styles.tldrColumn} data-study-strip>
            <h2>STATUS</h2><p>{project.status}</p>
          </article>
        </section>
      </Container>

      <section className={styles.flowSection} aria-labelledby="flow-title">
        <Container>
          <header className={styles.flowHeader}>
            <p>(02)</p>
            <h2 id="flow-title">How it works</h2>
          </header>
          <div className={styles.flowTrack}>
            <span className={styles.flowLine} data-flow-line aria-hidden="true" />
            <ol className={styles.flowNodes}>
              {project.flow.map((step, index) => (
                <li className={styles.flowNode} data-flow-node key={step.title + "-" + index}>
                  <span className={styles.flowDot} data-flow-dot aria-hidden="true" />
                  <span className={styles.flowIndex}>{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.sub}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      <Container>
        <section className={styles.challenges} aria-labelledby="challenges-title">
          <h2 id="challenges-title">What I ran into</h2>
          <div className={styles.challengeGrid}>
            {project.challenges.map((challenge, index) => (
              <article className={styles.challenge} data-challenge key={challenge.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h3>{challenge.title}</h3>
                <p>{challenge.text}</p>
              </article>
            ))}
          </div>
          <nav className={styles.projectLinks} aria-label={project.title + " links"}>
            {project.links.map((link) => (
              <a
                className={link.primary ? styles.primaryLink : styles.secondaryLink}
                href={link.href}
                key={link.label}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{link.label}</span><ArrowUpRight />
              </a>
            ))}
          </nav>
        </section>
      </Container>

      <section className={styles.nextSection} aria-labelledby="next-title">
        <Container>
          <p className={styles.nextLabel}>NEXT PROJECT <span>{String(nextIndex + 1).padStart(2, "0")} / 03</span></p>
          <TransitionLink
            ref={nextLinkRef}
            className={styles.nextLink}
            href={"/work/" + nextProject.slug}
            label={nextProject.title}
            id="next-title"
          >
            <span>{nextProject.title}</span><ArrowUpRight />
          </TransitionLink>
        </Container>
      </section>

      <div ref={nextPreviewRef} className={styles.nextPreview} aria-hidden="true">
        <ProjectCover src={nextProject.cover} title={nextProject.title} sizes="(min-width: 1024px) 24vw, 0px" />
        <span ref={nextViewRef} className={styles.viewDisc}>View</span>
      </div>
    </main>
  );
}
