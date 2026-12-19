"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { site } from "@/content/site";
import { NameArt } from "./NameArt";
import styles from "./Footer.module.css";

gsap.registerPlugin(ScrollTrigger);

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

function RollingLink({
  href,
  label,
  kind,
  onEmail,
}: {
  href: string;
  label: string;
  kind: "email" | "external" | "resume";
  onEmail: (event: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  if (!href || href.includes("TODO")) return null;
  const external = kind === "external";
  return (
    <a
      className={styles.linkItem}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      onClick={kind === "email" ? onEmail : undefined}
    >
      <span className={styles.linkDiamond} aria-hidden="true" />
      <span className={styles.linkRoll} aria-hidden="true">
        <span>{label}</span>
        <span>{label}</span>
      </span>
      <span className={styles.srOnly}>{label}</span>
    </a>
  );
}

export function Footer() {
  const pathname = usePathname();
  const variant = pathname === "/contact" ? "slim" : "full";
  const rootRef = useRef<HTMLElement>(null);
  const [karachiTime, setKarachiTime] = useState("");
  const [copied, setCopied] = useState(false);
  const [copyMessage, setCopyMessage] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      setKarachiTime(
        new Intl.DateTimeFormat("en-US", {
          timeZone: site.footer.timeZone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: true,
        }).format(now),
      );
    };
    update();
    const interval = window.setInterval(update, 30000);
    return () => window.clearInterval(interval);
  }, []);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || variant !== "full") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const inner = root.querySelector<HTMLElement>(`[data-footer-inner]`);
    const name = root.querySelector<HTMLElement>(`.${styles.nameArt}`);
    const diamonds = root.querySelectorAll<HTMLElement>(`.${styles.diamondPosition}`);
    const leftLines = root.querySelectorAll<HTMLElement>(`.${styles.leftLines} .${styles.topLineMask} > span`);
    const ctaLines = root.querySelectorAll<HTMLElement>(`.${styles.ctaLines} .${styles.ctaLineMask} > span`);
    const hint = root.querySelector<HTMLElement>(`.${styles.ctaHint}`);
    const links = root.querySelectorAll<HTMLElement>(`.${styles.linkItem}`);
    const bottom = root.querySelector<HTMLElement>(`[data-footer-bottom]`);

    const ctx = gsap.context(() => {
      if (reduced) {
        gsap.set([leftLines, ctaLines, hint, links, bottom, diamonds, name].filter(Boolean), {
          clearProps: "all",
        });
        gsap.set(name, { clipPath: "inset(0 0 0 0)", skewY: -10, yPercent: 0 });
        gsap.set(diamonds, { scale: 1 });
        return;
      }

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 70%",
          once: true,
        },
      });
      timeline.fromTo(
        leftLines,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.8, stagger: 0.08, ease: "power4.out" },
        0,
      );
      timeline.fromTo(
        ctaLines,
        { yPercent: 110 },
        { yPercent: 0, duration: 0.8, stagger: 0.08, ease: "power4.out" },
        0,
      );
      timeline.fromTo(
        hint,
        { autoAlpha: 0 },
        { autoAlpha: 1, duration: 0.45, ease: "power2.out" },
        0.3,
      );
      timeline.fromTo(
        links,
        { autoAlpha: 0, y: 14 },
        { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.06, ease: "power3.out", clearProps: "transform" },
        0.2,
      );
      if (name) {
        timeline.fromTo(
          name,
          {
            clipPath: "inset(0 0 0 100%)",
            skewY: -16,
            yPercent: 8,
          },
          {
            clipPath: "inset(0 0 0 0)",
            skewY: -10,
            yPercent: 0,
            duration: 1.1,
            ease: "power4.out",
          },
          0.25,
        );
      }
      timeline.fromTo(
        diamonds,
        { scale: 0 },
        { scale: 1, duration: 0.55, stagger: 0.08, ease: "back.out(2)", clearProps: "transform" },
        0.91,
      );
      timeline.fromTo(
        bottom,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power3.out", clearProps: "transform" },
        0.9,
      );

      if (inner) {
        gsap.fromTo(
          inner,
          { yPercent: -10 },
          {
            yPercent: 0,
            ease: "none",
            scrollTrigger: {
              trigger: root,
              start: "top bottom",
              end: "top top",
              scrub: true,
            },
          },
        );
      }
    }, root);

    const refreshFrame = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      window.cancelAnimationFrame(refreshFrame);
      ctx.revert();
    };
  }, [variant]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || variant !== "full") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const nameBox = root.querySelector<HTMLElement>(`.${styles.nameBox}`);
    const name = root.querySelector<HTMLElement>(`.${styles.nameArt}`);
    const glow = root.querySelector<HTMLElement>(`[data-footer-glow]`);
    const diamonds = Array.from(root.querySelectorAll<HTMLElement>(`.${styles.diamondPosition}`));
    if (!nameBox || !name) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    let removePointer = () => {};
    let removeTouch = () => {};

    const burst = () => {
      if (burstRunning) return;
      burstRunning = true;
      const rect = nameBox.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      diamonds.forEach((diamond) => {
        const angle = Math.random() * Math.PI * 2;
        const distance = 60 + Math.random() * 80;
        gsap.to(diamond, {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          duration: 0.45,
          ease: "power3.out",
          overwrite: true,
        });
      });
      gsap.timeline({
        onComplete: () => {
          diamonds.forEach((diamond) => gsap.to(diamond, { x: 0, y: 0, duration: 0.1 }));
          burstRunning = false;
        },
      })
        .to(name, { scale: 0.985, duration: 0.18, ease: "power2.out" })
        .to(name, { scale: 1, duration: 0.32, ease: "back.out(1.6)" });

      window.setTimeout(() => {
        diamonds.forEach((diamond) => {
          gsap.to(diamond, { x: 0, y: 0, duration: 1.2, ease: "elastic.out(1, 0.4)", overwrite: true });
        });
      }, 300);
      void cx;
      void cy;
    };

    let burstRunning = false;
    const onNamePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      burst();
    };
    nameBox.addEventListener("pointerdown", onNamePointerDown);
    removeTouch = () => nameBox.removeEventListener("pointerdown", onNamePointerDown);

    if (!finePointer) {
      return () => removeTouch();
    }

    let inView = false;
    let visible = true;
    let pointerX = 0;
    let pointerY = 0;
    let cachedCenters: Array<{ x: number; y: number }> = [];

    const refreshCenters = () => {
      cachedCenters = diamonds.map((diamond) => {
        const rect = diamond.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      });
    };

    const observer = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? false;
    });
    observer.observe(root);

    const onVisibility = () => {
      visible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    gsap.set(name, { x: 0, y: 0, transformOrigin: "center" });
    if (glow) gsap.set(glow, { xPercent: -50, yPercent: -50 });

    const skewTo = gsap.quickTo(name, "skewY", { duration: 0.8, ease: "power3.out" });
    const nameXTo = gsap.quickTo(name, "x", { duration: 0.8, ease: "power3.out" });
    const glowXTo = glow ? gsap.quickTo(glow, "x", { duration: 0.9, ease: "power3.out" }) : null;
    const glowYTo = glow ? gsap.quickTo(glow, "y", { duration: 0.9, ease: "power3.out" }) : null;
    const diamondMotion = diamonds.map((diamond) => {
      const depth = Number(diamond.dataset.diamondDepth || "1");
      return {
        depth,
        xTo: gsap.quickTo(diamond, "x", { duration: 0.7, ease: "power3.out" }),
        yTo: gsap.quickTo(diamond, "y", { duration: 0.7, ease: "power3.out" }),
      };
    });

    const onEnter = () => {
      refreshCenters();
      if (glow) gsap.to(glow, { autoAlpha: 1, duration: 0.35 });
    };
    const onLeave = () => {
      skewTo(-10);
      nameXTo(0);
      if (glow) gsap.to(glow, { autoAlpha: 0, duration: 0.35 });
      diamondMotion.forEach((motion) => {
        motion.xTo(0);
        motion.yTo(0);
      });
    };
    const onMove = (event: PointerEvent) => {
      if (!inView || !visible) return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      const rect = root.getBoundingClientRect();
      const normX = gsap.utils.clamp(-1, 1, ((pointerX - rect.left) / rect.width) * 2 - 1);
      const normY = gsap.utils.clamp(-1, 1, ((pointerY - rect.top) / rect.height) * 2 - 1);

      skewTo(-10 + normX * 1.2);
      nameXTo(normX * -10);
      if (glowXTo && glowYTo) {
        glowXTo(pointerX - rect.left - rect.width / 2);
        glowYTo(pointerY - rect.top - rect.height / 2);
      }

      diamondMotion.forEach((motion, index) => {
        let dx = normX * -18 * motion.depth;
        let dy = normY * -18 * motion.depth;
        const center = cachedCenters[index];
        if (center) {
          const repelDx = pointerX - center.x;
          const repelDy = pointerY - center.y;
          const distance = Math.hypot(repelDx, repelDy);
          if (distance < 120 && distance > 0) {
            const falloff = 1 - distance / 120;
            dx += (-repelDx / distance) * 26 * falloff;
            dy += (-repelDy / distance) * 26 * falloff;
          }
        }
        motion.xTo(dx);
        motion.yTo(dy);
      });
    };

    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", refreshCenters);
    removePointer = () => {
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", refreshCenters);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
      gsap.killTweensOf([name, glow, ...diamonds].filter(Boolean));
    };

    return () => {
      removePointer();
      removeTouch();
    };
  }, [variant]);

  const copyEmail = useCallback(async (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(site.email);
      else copyFallback(site.email);
    } catch {
      try {
        copyFallback(site.email);
      } catch {
        setCopyMessage("Could not copy email.");
        window.location.href = `mailto:${site.email}`;
        return;
      }
    }
    setCopied(true);
    setCopyMessage("Email copied");
    window.setTimeout(() => setCopied(false), 1400);
  }, []);

  const fullLinks = site.footer.links
    .map((link) => link.kind === "email"
      ? { ...link, href: `mailto:${site.email}` }
      : link)
    .filter((link) => link.href && !link.href.includes("TODO"));

  const copyForLink = copied ? "Copied" : "Email";

  if (variant === "slim") {
    return (
      <footer ref={rootRef} id="site-footer" className={styles.footer} data-variant="slim">
        <div className={styles.slimInner}>
          <div className={styles.topRow} data-footer-top>
            <span className={styles.availability}>
              <span className={styles.pulseDot} aria-hidden="true" />
              <span>{site.availability}</span>
            </span>
          </div>
          <div className={styles.contactPills}>
            <button type="button" className={styles.pill} onClick={async () => {
              try {
                if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(site.email);
                else copyFallback(site.email);
              } catch {
                copyFallback(site.email);
              }
            }} data-footer-pill>
              <span className={styles.pillRoll} aria-hidden="true"><span>{site.email}</span><span>Copied</span></span>
              <span className={styles.srOnly}>Copy {site.email}</span>
            </button>
          </div>
          <div className={styles.bottomRow} data-footer-bottom>
            <div className={styles.bottomCell}>
              <span className={styles.metaLabel}>Version</span>
              <span className={styles.metaValue}>{site.edition}</span>
            </div>
            <div className={styles.bottomCell}>
              <span className={styles.metaLabel}>Local time</span>
              <span className={styles.metaValue}>{karachiTime ? `${karachiTime} ${site.tzShort}` : `— ${site.tzShort}`}</span>
            </div>
            <div className={`${styles.bottomCell} ${styles.socialCell}`}>
              <span className={styles.metaLabel}>Socials</span>
              <span className={styles.socialLinks}>
                {site.socials.map((social, index) => (
                  <span className={styles.socialItem} key={social.label}>
                    {index > 0 && <span aria-hidden="true"> · </span>}
                    <a href={social.href} target={social.href.startsWith("http") ? "_blank" : undefined} rel={social.href.startsWith("http") ? "noreferrer noopener" : undefined}>
                      <span className={styles.socialRoll}><span>{social.label}</span><span aria-hidden="true">{social.label}</span></span>
                    </a>
                  </span>
                ))}
              </span>
            </div>
          </div>
        </div>
        <span className={styles.srOnly} aria-live="polite">{copyMessage}</span>
      </footer>
    );
  }

  return (
    <footer ref={rootRef} id="site-footer" className={styles.footer} data-variant="full">
      <div className={styles.fullInner} data-footer-inner="">
        <div className={styles.topRowFull}>
          <div className={styles.leftLines} data-footer-left="">
            {site.footer.leftLines.map((line) => (
              <span className={styles.topLineMask} key={line}><span>{line}</span></span>
            ))}
          </div>
          <TransitionLink
            href="/contact"
            label="Contact"
            className={styles.ctaBlock}
            aria-label="Let's build something useful. Tap here."
          >
            <span className={styles.ctaLines}>
              {site.footer.ctaLines.map((line) => (
                <span className={styles.ctaLineMask} key={line}><span>{line}</span></span>
              ))}
            </span>
            <span className={styles.ctaHint}><span className={styles.ctaDiamond} aria-hidden="true" />{site.footer.ctaHint}</span>
          </TransitionLink>
        </div>

        <span className={styles.spacer} aria-hidden="true" />

        <nav className={styles.linksRow} aria-label="Footer links" data-footer-links="">
          {fullLinks.map((link) => (
            <RollingLink
              key={link.label}
              href={link.href}
              label={link.kind === "email" && copied ? copyForLink : link.label}
              kind={link.kind as "email" | "external" | "resume"}
              onEmail={copyEmail}
            />
          ))}
        </nav>

        <div className={styles.nameBoxWrap}>
          <div className={styles.cursorGlow} data-footer-glow="" aria-hidden="true" />
          <NameArt />
        </div>

        <div className={styles.fullBottom} data-footer-bottom="">
          <span className={styles.credit}>{site.footer.credit}</span>
          <span className={styles.centerCredit}>
            <span>{site.footer.copyright}</span>
            <span className={styles.clockLine}>
              <span className={styles.bottomDiamond} aria-hidden="true" />
              Karachi · {karachiTime || "04:44 PM"} {site.footer.tzShort}
            </span>
          </span>
          <span className={styles.creditUrdu} lang="ur" dir="rtl">{site.footer.creditUrdu}</span>
        </div>
      </div>
      <span className={styles.srOnly} aria-live="polite">{copyMessage}</span>
    </footer>
  );
}
