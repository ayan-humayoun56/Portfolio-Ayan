"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { site } from "@/content/site";
import styles from "./Footer.module.css";

gsap.registerPlugin(ScrollTrigger);

function AnimatedText({ text }: { text: string }) {
  return (
    <span className={styles.animatedText}>
      {Array.from(text).map((character, index) => (
        <span className={styles.charMask} key={`${character}-${index}`}>
          <span className="footer-heading-char">{character === " " ? "\u00a0" : character}</span>
        </span>
      ))}
    </span>
  );
}

function ArrowUpRight() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.arrowIcon}>
      <path d="M3 13 13 3M4 3h9v9" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function copyFallback(value: string) {
  const textarea = document.createElement("textarea");
  textarea.value = value;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand("copy");
  textarea.remove();
}

export function Footer() {
  const pathname = usePathname();
  const variant = pathname === "/contact" ? "slim" : "full";
  const rootRef = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const stringRef = useRef<SVGSVGElement>(null);
  const stringPathRef = useRef<SVGPathElement>(null);
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const ctaLabelRef = useRef<HTMLSpanElement>(null);
  const [karachiTime, setKarachiTime] = useState("");
  const [visitorTime, setVisitorTime] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const format = (timeZone: string) => new Intl.DateTimeFormat("en-US", {
        timeZone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(now);
      setKarachiTime(`${format(site.timeZone)} ${site.tzShort}`);
      const visitorZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setVisitorTime(visitorZone && visitorZone !== site.timeZone ? `You · ${format(visitorZone)}` : "");
    };
    update();
    const interval = window.setInterval(update, 30000);
    return () => window.clearInterval(interval);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(site.email);
      else copyFallback(site.email);
    } catch {
      try { copyFallback(site.email); } catch { setCopyMessage("Copy failed. Select the email to copy it."); return; }
    }
    setCopied(true);
    setCopyMessage("Email copied to clipboard.");
    window.setTimeout(() => {
      setCopied(false);
      setCopyMessage("");
    }, 1400);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let removeStringPhysics = () => {};
    const ctx = gsap.context(() => {
      const headingChars = root.querySelectorAll<HTMLElement>(".footer-heading-char");
      const stringPath = stringPathRef.current;
      const cta = ctaRef.current;
      const pills = root.querySelectorAll<HTMLElement>("[data-footer-pill]");
      const bottom = root.querySelector<HTMLElement>("[data-footer-bottom]");

      if (variant === "full") {
        if (reduced) {
          const targets = [root.querySelector("[data-footer-heading]"), stringRef.current, cta, ...Array.from(pills), bottom].filter(Boolean);
          gsap.fromTo(targets, { autoAlpha: 0 }, { autoAlpha: 1, duration: .45, stagger: .05, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 90%", once: true } });
        } else {
          const timeline = gsap.timeline({ scrollTrigger: { trigger: root, start: "top 85%", once: true } });
          timeline.fromTo(headingChars, { yPercent: 110 }, { yPercent: 0, duration: .9, stagger: .02, ease: "power4.out" }, 0);
          if (stringPath) timeline.fromTo(stringPath, { scaleX: 0, transformOrigin: "left center" }, { scaleX: 1, duration: 1.1, ease: "power3.inOut" }, 0);
          if (cta) timeline.fromTo(cta, { scale: .4 }, { scale: 1, duration: .75, ease: "back.out(1.4)" }, .25);
          const revealTargets = [...Array.from(pills), ...(bottom ? [bottom] : [])];
          timeline.fromTo(revealTargets, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .6, stagger: .08, ease: "power3.out" }, .35);
          gsap.fromTo(inner, { yPercent: -18 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: root, start: "top bottom", end: "bottom bottom", scrub: 1 } });
        }
      } else if (reduced) {
        gsap.fromTo([root.querySelector("[data-footer-top]"), ...Array.from(pills), bottom].filter(Boolean), { autoAlpha: 0 }, { autoAlpha: 1, duration: .4, stagger: .04, ease: "power2.out", scrollTrigger: { trigger: root, start: "top 90%", once: true } });
      }

      if (variant !== "full" || reduced || !finePointer || !stringRef.current || !stringPath) return;

      const svg = stringRef.current;
      const curve = { y: 40 };
      let inView = false;
      const draw = () => {
        const width = svg.clientWidth;
        if (!width) return;
        svg.setAttribute("viewBox", `0 0 ${width} 80`);
        stringPath.setAttribute("d", `M0 40 Q ${width / 2} ${curve.y} ${width} 40`);
      };
      const moveY = gsap.quickTo(curve, "y", { duration: .28, ease: "power2.out", onUpdate: draw });
      const observer = ScrollTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onToggle: (self) => { inView = self.isActive; },
      });
      const resize = new ResizeObserver(draw);
      resize.observe(svg);
      draw();
      const onMove = (event: PointerEvent) => {
        if (!inView) return;
        const rect = svg.getBoundingClientRect();
        const lineY = rect.top + 40;
        const verticalOffset = event.clientY - lineY;
        if (Math.abs(verticalOffset) > 90) return;
        const horizontalFalloff = Math.max(0, 1 - Math.abs(event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2));
        curve.y = 40;
        moveY(40 + gsap.utils.clamp(-28, 28, verticalOffset * .75 * horizontalFalloff));
      };
      const onLeave = () => gsap.to(curve, { y: 40, duration: 1.1, ease: "elastic.out(1, .35)", onUpdate: draw });
      window.addEventListener("pointermove", onMove, { passive: true });
      svg.addEventListener("pointerleave", onLeave);
      removeStringPhysics = () => {
        window.removeEventListener("pointermove", onMove);
        svg.removeEventListener("pointerleave", onLeave);
        resize.disconnect();
        observer.kill();
        gsap.killTweensOf(curve);
      };
    }, root);

    const cta = ctaRef.current;
    const ctaLabel = ctaLabelRef.current;
    let removeMagnetic = () => {};
    if (variant === "full" && cta && ctaLabel && !reduced && finePointer) {
      const xTo = gsap.quickTo(cta, "x", { duration: .4, ease: "power3.out" });
      const yTo = gsap.quickTo(cta, "y", { duration: .4, ease: "power3.out" });
      const labelXTo = gsap.quickTo(ctaLabel, "x", { duration: .4, ease: "power3.out" });
      const labelYTo = gsap.quickTo(ctaLabel, "y", { duration: .4, ease: "power3.out" });
      const onMove = (event: PointerEvent) => {
        const rect = cta.getBoundingClientRect();
        const dx = event.clientX - rect.left - rect.width / 2;
        const dy = event.clientY - rect.top - rect.height / 2;
        if (Math.hypot(dx, dy) <= rect.width * .7) {
          xTo(dx * .35);
          yTo(dy * .35);
          labelXTo(dx * .55);
          labelYTo(dy * .55);
        } else {
          xTo(0);
          yTo(0);
          labelXTo(0);
          labelYTo(0);
        }
      };
      const onLeave = () => {
        gsap.to(cta, { x: 0, y: 0, duration: .75, ease: "elastic.out(1, .35)" });
        gsap.to(ctaLabel, { x: 0, y: 0, duration: .75, ease: "elastic.out(1, .35)" });
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      cta.addEventListener("pointerleave", onLeave);
      removeMagnetic = () => {
        window.removeEventListener("pointermove", onMove);
        cta.removeEventListener("pointerleave", onLeave);
        gsap.killTweensOf(cta);
        gsap.killTweensOf(ctaLabel);
      };
    }

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(refreshFrame);
      removeMagnetic();
      removeStringPhysics();
      ctx.revert();
    };
  }, [pathname, variant]);

  const isConfiguredEmail = !site.email.startsWith("TODO");

  return (
    <footer ref={rootRef} id="site-footer" className={styles.footer} data-variant={variant}>
      <div ref={innerRef} className={styles.inner}>
        <div className={styles.topRow} data-footer-top>
          <span className={styles.availability}>
            <span className={styles.pulseDot} aria-hidden="true" />
            <span>{site.availability}</span>
          </span>
        </div>

        {variant === "full" && (
          <div className={styles.intro}>
            <h2 className={styles.heading} data-footer-heading aria-label="Have something worth building?">
              <span className={styles.headingLine}><AnimatedText text="Have something" /></span>
              <span className={styles.headingLine}><AnimatedText text="worth building?" /></span>
              <span className={styles.mobileLine}><AnimatedText text="worth building?" /></span>
            </h2>
            <p className={styles.supportingText}>
              I’m always interested in thoughtful engineering, ambitious ideas and people building useful things.
            </p>
            <div className={styles.stringRow}>
              <svg ref={stringRef} className={styles.stringSvg} viewBox="0 0 1000 80" preserveAspectRatio="none" aria-hidden="true">
                <path ref={stringPathRef} d="M0 40 Q 500 40 1000 40" vectorEffect="non-scaling-stroke" />
              </svg>
              <TransitionLink ref={ctaRef} href="/contact" label="Contact" className={styles.cta}>
                <span ref={ctaLabelRef} className={styles.ctaLabel}><ArrowUpRight />Get in touch</span>
              </TransitionLink>
            </div>
          </div>
        )}

        <div className={styles.contactPills}>
          <button type="button" className={styles.pill} onClick={copyEmail} data-copied={copied} data-footer-pill>
            <span className={styles.pillRoll} aria-hidden="true"><span>{site.email}</span><span>Copied</span></span>
            <span className={styles.srOnly}>{copied ? "Copied email address" : `Copy ${site.email}`}</span>
          </button>
        </div>

        <div className={styles.bottomRow} data-footer-bottom>
          <div className={styles.bottomCell}>
            <span className={styles.metaLabel}>Version</span>
            <span className={styles.metaValue}>{site.edition}</span>
          </div>
          <div className={styles.bottomCell}>
            <span className={styles.metaLabel}>Local time</span>
            <span className={styles.metaValue}>{karachiTime || "— PKT"}</span>
            {visitorTime && <span className={styles.visitorTime}>{visitorTime}</span>}
          </div>
          <div className={`${styles.bottomCell} ${styles.socialCell}`}>
            <span className={styles.metaLabel}>Socials</span>
            <span className={styles.socialLinks}>
              {site.socials.map((social, index) => {
                const configured = !social.href.startsWith("TODO") && (social.label !== "Email" || isConfiguredEmail);
                const label = social.label === "LinkedIn" && !configured ? "LinkedIn (add URL)" : social.label;
                const link = configured ? (
                  <a href={social.href} target={social.href.startsWith("http") ? "_blank" : undefined} rel={social.href.startsWith("http") ? "noreferrer noopener" : undefined} key={social.label}>
                    <span className={styles.socialRoll}><span>{social.label}</span><span aria-hidden="true">{social.label}</span></span>
                  </a>
                ) : <span key={social.label}>{label}</span>;
                return <span className={styles.socialItem} key={social.label}>{index > 0 && <span aria-hidden="true"> · </span>}{link}</span>;
              })}
            </span>
          </div>
        </div>
      </div>
      <span className={styles.srOnly} aria-live="polite">{copyMessage}</span>
    </footer>
  );
}
