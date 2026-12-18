"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TransitionLink } from "@/components/transition/TransitionLink";

const EASE_IN_OUT = "power3.inOut";

const links = [
  { label: "Work", href: "/#work", index: "01" },
  { label: "About", href: "/about", index: "02" },
  { label: "Contact", href: "/contact", index: "03" },
];

type NavbarProps = {
  onMenuClick: () => void;
  menuOpen: boolean;
};

export function Navbar({ onMenuClick, menuOpen }: NavbarProps) {
  const navRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const button = buttonRef.current;
    if (!nav || !button) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    /* Initial state: navbar visible, ball hidden. */
    gsap.set(nav, { autoAlpha: 1, yPercent: 0 });
    gsap.set(button, { autoAlpha: 0, scale: 0, transformOrigin: "center center" });

    if (reduceMotion) {
      // Keep navbar visible; simple swap without motion.
      const st = ScrollTrigger.create({
        start: 80,
        end: "max",
        onToggle: (self) => {
          if (self.isActive) {
            gsap.set(nav, { autoAlpha: 0 });
            gsap.set(button, { autoAlpha: 1, scale: 1 });
          } else {
            gsap.set(nav, { autoAlpha: 1 });
            gsap.set(button, { autoAlpha: 0, scale: 0 });
          }
        },
      });
      return () => st.kill();
    }

    /*
     * One paused timeline toggled by scroll position.
     * >80px: navbar slides up/fades, ball pops in.
     * <80px: reverse.
     */
    const tl = gsap.timeline({ paused: true });
    tl.to(nav, { yPercent: -120, autoAlpha: 0, duration: 0.5, ease: EASE_IN_OUT }, 0);
    tl.to(button, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(1.7)" }, 0.1);
    tlRef.current = tl;

    const st = ScrollTrigger.create({
      start: 80,
      end: "max",
      onToggle: (self) => {
        if (self.isActive) tl.play();
        else tl.reverse();
      },
    });

    // Sync initial position (e.g. refresh mid-page).
    if (window.scrollY > 80) tl.progress(1);

    return () => {
      st.kill();
      tl.kill();
      tlRef.current = null;
    };
  }, []);

  useLayoutEffect(() => {
    /* Magnetic hover: button follows cursor within radius, elastic return. */
    const button = buttonRef.current;
    if (!button) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (!finePointer || reduceMotion) return;

    const xTo = gsap.quickTo(button, "x", { duration: 0.5, ease: "power3.out" });
    const yTo = gsap.quickTo(button, "y", { duration: 0.5, ease: "power3.out" });

    const onMove = (event: PointerEvent) => {
      const rect = button.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy);
      const radius = 90;
      if (dist < radius) {
        xTo(dx * 0.35);
        yTo(dy * 0.35);
      } else {
        xTo(0);
        yTo(0);
      }
    };

    const onLeave = () => {
      gsap.to(button, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
    };

    window.addEventListener("pointermove", onMove);
    button.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      button.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  /* When menu opens at top, ensure the ball is visible. */
  useLayoutEffect(() => {
    const button = buttonRef.current;
    const nav = navRef.current;
    const tl = tlRef.current;
    if (!button || !nav) return;
    if (menuOpen) {
      if (tl) tl.play();
      else gsap.set(button, { autoAlpha: 1, scale: 1 });
    } else if (window.scrollY <= 80 && tl) {
      tl.reverse();
    }
  }, [menuOpen]);

  return (
    <>
      <header ref={navRef} className="hero-nav" data-hero-ui>
        <TransitionLink className="hero-nav-brand" href="/" data-cursor="link">
          <span className="hero-nav-copy">©</span>
          <span className="hero-nav-brand-name">Ayan Humayoun</span>
        </TransitionLink>
        <nav className="hero-nav-links" aria-label="Primary">
          {links.map((link) => (
            <TransitionLink key={link.href} href={link.href} className="hero-nav-link" data-cursor="link">
              <span className="hero-nav-link-roll">
                <span className="hero-nav-link-text">{link.label}</span>
                <span className="hero-nav-link-text" aria-hidden="true">
                  {link.label}
                </span>
              </span>
              <span className="hero-nav-link-dot" aria-hidden="true" />
            </TransitionLink>
          ))}
        </nav>
      </header>

      <div className="hero-menu-button-wrap">
        <button
          ref={buttonRef}
          type="button"
          className={`hero-menu-button ${menuOpen ? "is-open" : ""}`}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="hero-menu-overlay"
          onClick={onMenuClick}
          data-cursor="link"
        >
          <span className="hero-menu-button-fill" aria-hidden="true" />
          <span className="hero-menu-button-lines" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
    </>
  );
}

export const navLinks = links;
