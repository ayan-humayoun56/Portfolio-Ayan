"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSmoothScroll } from "@/lib/smoothScroll";
import { getIntroGate } from "@/components/hero/Preloader";

type Mode = "full" | "quick";
type ReadyCb = (mode: Mode) => void;
type TransitionContextValue = {
  navigate: (href: string, label?: string) => Promise<void>;
  registerPageReady: (cb: ReadyCb | null) => void;
};

const TransitionContext = createContext<TransitionContextValue>({
  navigate: async () => {},
  registerPageReady: () => {},
});

export function useTransition() {
  return useContext(TransitionContext);
}

export function usePageReady(cb: ReadyCb | null) {
  const { registerPageReady } = useTransition();
  useEffect(() => {
    registerPageReady(cb);
    return () => registerPageReady(null);
  }, [cb, registerPageReady]);
}

const TOP_CURVED = "M0 100 Q50 -100 100 100 Z";
const TOP_FLAT = "M0 100 Q50 100 100 100 Z";
export const BOT_FLAT = "M0 0 Q50 0 100 0 Z";
export const BOT_CURVED = "M0 0 Q50 200 100 0 Z";
const normalize = (path: string) => {
  const clean = path.split("#")[0].split("?")[0] || "/";
  return clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
};
const labelForHref = (href: string) => {
  const path = normalize(href);
  if (path === "/") return "Home";
  if (path === "/about") return "About";
  if (path === "/work") return "Work";
  if (path === "/contact") return "Contact";
  return path.replace(/^\//, "").replace(/-/g, " ") || "Home";
};
const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const raf = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
const raf2 = async () => { await raf(); await raf(); };

const PACE = {
  cover: 0.6,
  label: 0.45,
  labelStart: 0.3,
  hold: 0.1,
  reveal: 0.7,
  newPageIntro: 0.25,
} as const;

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { lenis } = useSmoothScroll();
  const overlayRef = useRef<HTMLDivElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const topPathRef = useRef<SVGPathElement>(null);
  const bottomPathRef = useRef<SVGPathElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const busyRef = useRef(false);
  const isPopRef = useRef(false);
  const popModeRef = useRef(false);
  const pendingResolveRef = useRef<(() => void) | null>(null);
  const lastPathRef = useRef(normalize(pathname || "/"));
  const scrollMap = useRef(new Map<string, number>());
  const pageReadyRef = useRef<ReadyCb | null>(null);
  const pendingModeRef = useRef<Mode | null>(null);
  const initialGateConsumedRef = useRef(false);

  const emitPageReady = useCallback((mode: Mode) => {
    const callback = pageReadyRef.current;
    if (callback) callback(mode);
    else pendingModeRef.current = mode;
  }, []);

  const registerPageReady = useCallback((callback: ReadyCb | null) => {
    if (callback) {
      pageReadyRef.current = callback;
      if (pendingModeRef.current) {
        const mode = pendingModeRef.current;
        pendingModeRef.current = null;
        callback(mode);
      }
      if (!busyRef.current && !initialGateConsumedRef.current) {
        initialGateConsumedRef.current = true;
        void getIntroGate().then((gate) => {
          if (pageReadyRef.current === callback && !busyRef.current) {
            callback(gate === "first" ? "full" : "quick");
          }
        });
      }
      return;
    }
    // An unmounting route must not clear the callback from its replacement.
    pageReadyRef.current = null;
  }, []);

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  useEffect(() => {
    const onPopState = () => {
      scrollMap.current.set(lastPathRef.current, lenis?.scroll ?? window.scrollY);
      isPopRef.current = true;
      popModeRef.current = true;
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      const y = lenis?.scroll ?? window.scrollY;
      lenis?.scrollTo(y, { immediate: true, force: true });
      ScrollTrigger.refresh();
      emitPageReady("quick");
      popModeRef.current = false;
    };
    window.addEventListener("popstate", onPopState);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      window.removeEventListener("popstate", onPopState);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [emitPageReady, lenis]);

  useEffect(() => {
    const current = normalize(pathname || "/");
    lastPathRef.current = current;
    if (pendingResolveRef.current) {
      pendingResolveRef.current();
      pendingResolveRef.current = null;
      return;
    }
    if (isPopRef.current) {
      isPopRef.current = false;
      const y = scrollMap.current.get(current) ?? 0;
      window.scrollTo(0, y);
      lenis?.scrollTo(y, { immediate: true, force: true });
      requestAnimationFrame(() => ScrollTrigger.refresh());
      emitPageReady("quick");
      window.setTimeout(() => { popModeRef.current = false; }, 100);
    }
  }, [pathname, lenis, emitPageReady]);

  const navigate = useCallback(async (href: string, label?: string) => {
    const url = new URL(href, window.location.origin);
    const target = normalize(url.pathname);
    const current = normalize(pathname || "/");
    if (busyRef.current || target === current) return;

    const overlay = overlayRef.current;
    const dim = dimRef.current;
    const wrap = wrapRef.current;
    const top = topPathRef.current;
    const bottom = bottomPathRef.current;
    const pageLabel = labelRef.current;
    const dot = dotRef.current;
    if (!overlay || !dim || !wrap || !top || !bottom || !pageLabel || !dot) {
      router.push(href);
      return;
    }

    busyRef.current = true;
    pendingModeRef.current = null;
    scrollMap.current.set(current, lenis?.scroll ?? window.scrollY);
    lenis?.stop();
    router.prefetch(href);
    pageLabel.textContent = label || labelForHref(target);

    let watchdog = 0;
    const reset = () => {
      gsap.killTweensOf([overlay, dim, wrap, top, bottom, pageLabel, dot]);
      gsap.set(overlay, { autoAlpha: 0, pointerEvents: "none" });
      gsap.set(dim, { opacity: 0 });
      gsap.set(wrap, { y: window.innerHeight * 1.15 });
      gsap.set([pageLabel, dot], { clearProps: "all" });
      lenis?.start();
      busyRef.current = false;
    };
    watchdog = window.setTimeout(reset, 6000);

    try {
      gsap.set(overlay, { autoAlpha: 1, pointerEvents: "all" });
      gsap.set(wrap, { y: window.innerHeight * 1.15 });
      gsap.set(top, { attr: { d: TOP_CURVED } });
      gsap.set(bottom, { attr: { d: BOT_FLAT } });
      gsap.set(dim, { opacity: 0 });
      gsap.set(pageLabel, { yPercent: 110, autoAlpha: 1 });
      gsap.set(dot, { scale: 0, autoAlpha: 1 });

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        await gsap.timeline()
          .to(dim, { opacity: 0.45, duration: 0.12 })
          .to(overlay, { autoAlpha: 0.35, duration: 0.13 }, "<")
          .then();
        const mounted = new Promise<void>((resolve) => { pendingResolveRef.current = resolve; });
        router.push(href);
        await Promise.race([mounted, sleep(2500)]);
        window.scrollTo(0, 0);
        lenis?.scrollTo(0, { immediate: true, force: true });
        await document.fonts.ready;
        await raf2();
        ScrollTrigger.refresh();
        gsap.to(overlay, { autoAlpha: 0, duration: 0.13, onComplete: () => emitPageReady("quick") });
        await sleep(140);
        return;
      }

      await gsap.timeline({ defaults: { ease: "power3.inOut" } })
        .to(dim, { opacity: 0.45, duration: PACE.cover }, 0)
        .to(wrap, { y: 0, duration: PACE.cover }, 0)
        .to(top, { attr: { d: TOP_FLAT }, duration: PACE.cover }, 0)
        .to(dot, { scale: 1, duration: 0.35, ease: "back.out(2)" }, PACE.labelStart)
        .to(pageLabel, { yPercent: 0, duration: PACE.label, ease: "power4.out" }, PACE.labelStart)
        .then();
      await sleep(PACE.hold * 1000);

      const mounted = new Promise<void>((resolve) => { pendingResolveRef.current = resolve; });
      router.push(href);
      await Promise.race([mounted, sleep(2500)]);
      await document.fonts.ready;
      window.scrollTo(0, 0);
      lenis?.scrollTo(0, { immediate: true, force: true });
      await raf2();
      ScrollTrigger.refresh();

      await gsap.timeline({ defaults: { ease: "power3.inOut" } })
        .to([pageLabel, dot], { autoAlpha: 0, y: -20, duration: 0.3 }, 0)
        .to(bottom, { attr: { d: BOT_CURVED }, duration: PACE.reveal }, 0)
        .to(wrap, { y: () => -window.innerHeight * 1.15, duration: PACE.reveal }, 0)
        .to(dim, { opacity: 0, duration: PACE.reveal }, 0)
        .call(() => emitPageReady("full"), [], PACE.newPageIntro)
        .then();
      if (url.hash) {
        lenis?.scrollTo(url.hash, { offset: 0 });
        if (!lenis) document.querySelector(url.hash)?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      // The route can still render if a transition animation is interrupted.
    } finally {
      window.clearTimeout(watchdog);
      reset();
      pendingResolveRef.current = null;
    }
  }, [emitPageReady, lenis, pathname, router]);

  const value = useMemo(() => ({ navigate, registerPageReady }), [navigate, registerPageReady]);
  return (
    <TransitionContext.Provider value={value}>
      {children}
      <div ref={overlayRef} id="tx" className="tx" aria-hidden="true">
        <div ref={dimRef} className="tx-dim" />
        <div ref={wrapRef} className="tx-wrap">
          <svg className="tx-cap tx-cap-top" viewBox="0 0 100 100" preserveAspectRatio="none"><path ref={topPathRef} d={TOP_CURVED} /></svg>
          <div className="tx-panel">
            <div className="tx-label">
              <span ref={dotRef} className="tx-dot" />
              <span className="tx-label-mask"><span ref={labelRef} className="tx-label-text" /></span>
            </div>
          </div>
          <svg className="tx-cap tx-cap-bottom" viewBox="0 0 100 100" preserveAspectRatio="none"><path ref={bottomPathRef} d={BOT_FLAT} /></svg>
        </div>
      </div>
    </TransitionContext.Provider>
  );
}
