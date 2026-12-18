"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { navLinks } from "./Navbar";
import { useSmoothScroll } from "@/lib/smoothScroll";
import { TransitionLink } from "@/components/transition/TransitionLink";

const EASE_IN_OUT = "power4.inOut";
const EASE_OUT = "power4.out";

type MenuOverlayProps = {
  open: boolean;
  onClose: () => void;
};

export function MenuOverlay({ open, onClose }: MenuOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const { lenis } = useSmoothScroll();

  useEffect(() => {
    const overlay = overlayRef.current;
    if (!overlay) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (open) {
      lenis?.stop();
      document.documentElement.style.overflow = "hidden";
      document.body.style.overflow = "hidden";
      gsap.set(overlay, { display: "flex" });

      if (reduceMotion) {
        gsap.set(overlay, { clipPath: "circle(150% at calc(100% - 72px) 68px)" });
        return;
      }

      const tl = gsap.timeline();
      tl.fromTo(
        overlay,
        { clipPath: "circle(0% at calc(100% - 72px) 68px)" },
        {
          clipPath: "circle(150% at calc(100% - 72px) 68px)",
          duration: 0.9,
          ease: EASE_IN_OUT,
        },
      );

      tl.fromTo(
        ".menu-overlay-item-inner",
        { yPercent: 120 },
        { yPercent: 0, duration: 0.9, stagger: 0.08, ease: EASE_OUT },
        0.25,
      );

      tl.fromTo(
        ".menu-overlay-meta",
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.6, ease: EASE_OUT },
        0.55,
      );
    } else {
      lenis?.start();
      document.documentElement.style.overflow = "";
      document.body.style.overflow = "";
      if (reduceMotion) {
        gsap.set(overlay, { display: "none" });
        return;
      }
      gsap.to(overlay, {
        clipPath: "circle(0% at calc(100% - 72px) 68px)",
        duration: 0.7,
        ease: EASE_IN_OUT,
        onComplete: () => {
          gsap.set(overlay, { display: "none" });
        },
      });
    }
  }, [open, lenis]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <div
      id="hero-menu-overlay"
      ref={overlayRef}
      className="menu-overlay"
      aria-hidden={!open}
      aria-modal={open ? true : undefined}
      role="dialog"
    >
      <div className="menu-overlay-inner">
        <div className="menu-overlay-top">
          <p className="menu-overlay-label">Navigation</p>
        </div>
        <nav className="menu-overlay-nav" aria-label="Overlay navigation">
          {navLinks.map((link) => (
            <TransitionLink
              key={link.href}
              href={link.href}
              className="menu-overlay-item"
              onClick={onClose}
              data-cursor="link"
            >
              <span className="menu-overlay-index">{link.index}</span>
              <span className="menu-overlay-mask">
                <span className="menu-overlay-item-inner">{link.label}</span>
              </span>
            </TransitionLink>
          ))}
        </nav>
        <div className="menu-overlay-meta">
          <p>Karachi</p>
          <p>AI Engineer / Software Engineer</p>
        </div>
      </div>
    </div>
  );
}
