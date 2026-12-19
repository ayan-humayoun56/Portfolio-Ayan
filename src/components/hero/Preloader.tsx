"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useSmoothScroll } from "@/lib/smoothScroll";
import { BOT_CURVED, BOT_FLAT } from "@/components/transition/TransitionProvider";

type IntroGate = "first" | "seen" | "quick";
let resolveIntroGate: ((value: IntroGate) => void) | null = null;
const introGatePromise = new Promise<IntroGate>((resolve) => { resolveIntroGate = resolve; });

export function getIntroGate() {
  return introGatePromise;
}

const FRAMES = [
  { tag: "PYTHON", seconds: 0.22 },
  { tag: "C++", seconds: 0.18 },
  { tag: "POSTGRESQL", seconds: 0.15 },
  { tag: "FASTAPI", seconds: 0.13 },
  { tag: "LANGCHAIN", seconds: 0.12 },
  { tag: "PROMPT", seconds: 0.11 },
] as const;

const PACE = {
  blankGap: 0.08,
  responseReveal: 0.45,
  responseStagger: 0.02,
  hold: 0.25,
  textExit: 0.25,
  lift: 0.8,
  heroIntroOffset: 0.25,
  dot: 0.3,
} as const;

function Snippet({ index }: { index: number }) {
  if (index === 0) return <><b>print</b><i>(</i><s>&quot;Hello&quot;</s><i>)</i></>;
  if (index === 1) return <><b>std::cout</b> <i>&lt;&lt;</i> <s>&quot;Hello&quot;</s><i>;</i></>;
  if (index === 2) return <><b>SELECT</b> <s>&apos;Hello&apos;</s><i>;</i></>;
  if (index === 3) return <><i>@</i><b>app.get</b><i>(</i><s>&quot;/hello&quot;</s><i>)</i></>;
  if (index === 4) return <><b>chain.invoke</b><i>(</i><s>&quot;Hello&quot;</s><i>)</i></>;
  return <><b>user</b><i>:</i> <s>&quot;Hello&quot;</s></>;
}

function ResponseWord({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`preloader-response-word ${className}`}>
      {Array.from(text).map((char, index) => (
        <span className="preloader-response-mask" key={`${char}-${index}`}>
          <span className="preloader-response-char">{char}</span>
        </span>
      ))}
    </span>
  );
}

export function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);
  const { lenis } = useSmoothScroll();

  useEffect(() => {
    if (!lenis) return;
    const visible = document.documentElement.dataset.intro === "pending" && !done;
    if (visible) lenis.stop();
    else lenis.start();
    return () => lenis.start();
  }, [done, lenis]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let seen = false;
    try { seen = window.sessionStorage.getItem("intro-seen") === "1"; } catch { /* Storage can be disabled. */ }
    if (seen) {
      document.documentElement.dataset.intro = "seen";
      setDone(true);
      resolveIntroGate?.("seen");
      resolveIntroGate = null;
      return;
    }
    // Keep the CSS gate in sync with the exact session marker checked above.
    // A stale or unrelated truthy value must never hide a first-load intro.
    document.documentElement.dataset.intro = "pending";

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const grid = root.querySelector<HTMLElement>(".preloader-grid");
    const dot = root.querySelector<HTMLElement>(".preloader-dot");
    const frameEls = Array.from(root.querySelectorAll<HTMLElement>(".preloader-frame"));
    const response = root.querySelector<HTMLElement>(".preloader-response");
    const responseChars = Array.from(root.querySelectorAll<HTMLElement>(".preloader-response-char"));
    const caret = root.querySelector<HTMLElement>(".preloader-caret");
    const counter = root.querySelector<HTMLElement>(".preloader-counter");
    const status = root.querySelector<HTMLElement>(".preloader-status");
    const progressFill = root.querySelector<HTMLElement>(".preloader-progress-fill");
    const topMeta = root.querySelector<HTMLElement>(".preloader-top");
    const bottomMeta = root.querySelector<HTMLElement>(".preloader-bottom");
    const responseTag = response?.querySelector<HTMLElement>(".preloader-frame-tag");
    const responseText = response?.querySelector<HTMLElement>(".preloader-response-content");
    const capPath = root.querySelector<SVGPathElement>(".preloader-cap path");
    if (!grid || !dot || !response || !counter || !status || !progressFill || !capPath || !responseText) {
      try { window.sessionStorage.setItem("intro-seen", "1"); } catch { /* Continue without storage. */ }
      document.documentElement.dataset.intro = "seen";
      resolveIntroGate?.("first");
      resolveIntroGate = null;
      setDone(true);
      return;
    }

    let completed = false;
    let watchdog = 0;
    let activeTimeline: gsap.core.Timeline | null = null;
    const progress = { value: 0 };
    const setProgress = gsap.quickSetter(progressFill, "scaleX");
    const setCounter = gsap.quickSetter(counter, "textContent");
    const setStatus = gsap.quickSetter(status, "textContent");
    const paintProgress = () => {
      const value = Math.max(0, Math.min(100, progress.value));
      setCounter(String(Math.floor(value)).padStart(3, "0"));
      setProgress(value / 100);
      setStatus(value < 25 ? "QUERY" : value < 50 ? "RETRIEVE" : value < 75 ? "EVALUATE" : "SHIP");
    };
    const resolveGate = (mode: IntroGate) => {
      resolveIntroGate?.(mode);
      resolveIntroGate = null;
    };
    const finish = () => {
      if (completed) return;
      completed = true;
      window.clearTimeout(watchdog);
      try { window.sessionStorage.setItem("intro-seen", "1"); } catch { /* The sequence still completes without storage. */ }
      document.documentElement.dataset.intro = "seen";
      const elements = [root, ...Array.from(root.querySelectorAll<HTMLElement>("*"))];
      gsap.set(elements, { clearProps: "all" });
      setDone(true);
      resolveGate(reduced ? "quick" : "first");
    };

    const ctx = gsap.context(() => {
      const timeline = activeTimeline = gsap.timeline({ paused: true, onComplete: finish });
      gsap.set(dot, { scale: 0, transformOrigin: "center" });
      gsap.set(grid, { opacity: 0 });
      gsap.set(progressFill, { scaleX: 0, transformOrigin: "left center" });
      gsap.set(capPath, { attr: { d: BOT_FLAT } });

      if (reduced) {
        frameEls.forEach((frame) => gsap.set(frame, { autoAlpha: 0 }));
        gsap.set(response, { autoAlpha: 1 });
        gsap.set(responseChars, { yPercent: 0, autoAlpha: 1 });
        gsap.set(dot, { scale: 1 });
        gsap.set(progress, { value: 100 });
        paintProgress();
        timeline.to(root, { autoAlpha: 0, duration: .3, ease: "power2.out" }, .8);
        timeline.call(() => resolveGate("quick"), [], .8);
        timeline.play(0);
        return;
      }

      timeline.to(grid, { opacity: 1, duration: .5, ease: "power2.out" }, 0);
      timeline.to(dot, { scale: 1, duration: PACE.dot, ease: "back.out(2)" }, 0);
      let time = .25;
      FRAMES.forEach((frame, index) => {
        const element = frameEls[index];
        if (!element) return;
        if (index > 0) timeline.set(frameEls[index - 1], { autoAlpha: 0 }, time);
        timeline.set(element, { autoAlpha: 1 }, time);
        time += frame.seconds;
      });
      timeline.to(progress, { value: 92, duration: FRAMES.reduce((total, frame) => total + frame.seconds, 0), ease: "none", onUpdate: paintProgress }, .25);

      const blankStart = time;
      const promptFrame = frameEls[FRAMES.length - 1];
      if (promptFrame) timeline.to(promptFrame, { autoAlpha: 0, duration: PACE.blankGap, ease: "power2.out" }, blankStart);
      if (caret) timeline.to(caret, { autoAlpha: 1, duration: .01 }, blankStart);
      const responseStart = blankStart + PACE.blankGap;
      if (caret) timeline.to(caret, { autoAlpha: 0, duration: .01 }, responseStart);
      timeline.set(response, { autoAlpha: 1 }, responseStart);
      timeline.set(responseChars, { yPercent: 110, autoAlpha: 1 }, responseStart);
      const charDuration = PACE.responseReveal;
      const charStagger = PACE.responseStagger;
      timeline.to(responseChars, { yPercent: 0, duration: charDuration, stagger: charStagger, ease: "power4.out" }, responseStart);
      const responseEnd = responseStart + charDuration + charStagger * Math.max(0, responseChars.length - 1);
      timeline.addLabel("hold", responseEnd);
      timeline.addPause("hold", () => {
        const portrait = document.querySelector<HTMLImageElement>(".hero-portrait-image-el");
        const portraitReady = portrait?.decode ? portrait.decode().catch(() => undefined) : Promise.resolve();
        let capTimer = 0;
        const cappedReadiness = Promise.race([
          Promise.allSettled([document.fonts.ready, portraitReady]),
          new Promise<void>((resolve) => { capTimer = window.setTimeout(resolve, 4000); }),
        ]);
        const minimumHold = new Promise<void>((resolve) => window.setTimeout(resolve, PACE.hold * 1000));
        void Promise.all([cappedReadiness, minimumHold]).then(() => {
          window.clearTimeout(capTimer);
          if (!completed) timeline.play();
        });
      });

      timeline.to(progress, { value: 100, duration: .15, ease: "none", onUpdate: paintProgress }, "hold");
      const exitStart = responseEnd + .15;
      timeline.to(responseText, { yPercent: -110, autoAlpha: 0, duration: PACE.textExit, ease: "power3.in" }, exitStart);
      timeline.to([dot, topMeta, bottomMeta, responseTag], { autoAlpha: 0, duration: PACE.textExit }, exitStart);
      const capHeight = Math.max(80, window.innerHeight * .14);
      const liftDistance = window.innerHeight + capHeight;
      timeline.call(() => { root.style.willChange = "transform"; }, [], exitStart);
      timeline.to(root, { y: -liftDistance, duration: PACE.lift, ease: "power3.inOut" }, exitStart);
      timeline.to(capPath, { attr: { d: BOT_CURVED }, duration: PACE.lift, ease: "power3.inOut" }, exitStart);
      timeline.call(() => resolveGate("first"), [], exitStart + PACE.heroIntroOffset);
      timeline.play(0);
    }, root);

    watchdog = window.setTimeout(() => {
      resolveGate(reduced ? "quick" : "first");
      if (activeTimeline) activeTimeline.progress(1);
      else finish();
    }, 7000);

    return () => {
      window.clearTimeout(watchdog);
      ctx.revert();
    };
  }, []);

  if (done) return null;

  return (
    <div ref={rootRef} id="preloader" className="preloader" role="status" aria-live="polite">
      <span className="preloader-sr-only">Loading portfolio</span>
      <div className="preloader-grid" aria-hidden="true" />
      <div className="preloader-top" aria-hidden="true">
        <span>© Ayan Humayoun</span><span>Portfolio 2026</span>
      </div>
      <div className="preloader-center" aria-hidden="true">
        <div className="preloader-line-row">
          <span className="preloader-dot" />
          <div className="preloader-code-stack">
            {FRAMES.map((frame, index) => (
              <div className="preloader-frame" key={frame.tag} style={{ opacity: index === 0 ? 1 : 0, visibility: index === 0 ? "visible" : "hidden" }}>
                <span className="preloader-frame-tag">{frame.tag}</span>
                <code className="preloader-code-line"><Snippet index={index} /></code>
              </div>
            ))}
            <div className="preloader-frame preloader-response" style={{ opacity: 0, visibility: "hidden" }}>
              <span className="preloader-frame-tag">RESPONSE</span>
              <div className="preloader-response-line">
                <div className="preloader-response-content">
                  <ResponseWord text="Hello," />{" "}
                  <ResponseWord text="I'm" />{" "}
                  <ResponseWord text="Ayan." className="preloader-accent" />
                </div>
              </div>
            </div>
          </div>
          <span className="preloader-caret" aria-hidden="true">|</span>
        </div>
      </div>
      <div className="preloader-bottom" aria-hidden="true">
        <span className="preloader-counter">000</span>
        <span className="preloader-status">QUERY</span>
      </div>
      <div className="preloader-progress-track" aria-hidden="true"><div className="preloader-progress-fill" /></div>
      <svg className="preloader-cap" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d={BOT_FLAT} fill="#1A1A1C" /></svg>
    </div>
  );
}
