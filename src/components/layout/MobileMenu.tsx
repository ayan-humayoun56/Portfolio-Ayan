"use client";

import { useEffect, useRef } from "react";
import { navigationLinks } from "@/lib/navigation";

export function MobileMenu() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;

    const closeOnLink = (event: MouseEvent) => {
      const target = event.target;
      if (target instanceof Element && target.closest("a")) {
        details.open = false;
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !details.open) return;
      details.open = false;
      details.querySelector("summary")?.focus();
    };

    details.addEventListener("click", closeOnLink);
    details.addEventListener("keydown", closeOnEscape);

    return () => {
      details.removeEventListener("click", closeOnLink);
      details.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <details ref={detailsRef} className="nav-menu group relative md:hidden">
      <summary className="label-mono -mr-2 flex min-h-11 items-center px-2 text-[color:var(--text-secondary)]">
        Menu
      </summary>
      <div className="absolute right-0 top-[calc(100%+0.75rem)] w-52 border border-[color:var(--line)] bg-[color:var(--surface)] p-5">
        <ul className="flex flex-col gap-1">
          {navigationLinks.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="nav-mobile-link">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
