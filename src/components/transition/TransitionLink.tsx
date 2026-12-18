"use client";

import Link from "next/link";
import { forwardRef, type AnchorHTMLAttributes, type MouseEvent, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "./TransitionProvider";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  label?: string;
  children: ReactNode;
};

export const TransitionLink = forwardRef<HTMLAnchorElement, Props>(function TransitionLink(
  { href, label, onClick, onMouseEnter, onFocus, children, ...props },
  ref,
) {
  const pathname = usePathname();
  const router = useRouter();
  const { navigate } = useTransition();

  const isInternal = (value: string) => {
    if (value.startsWith("#")) return true;
    try { return new URL(value, window.location.origin).origin === window.location.origin; }
    catch { return false; }
  };

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (!isInternal(href) || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (props.target === "_blank") return;

    if (href.startsWith("#")) return;
    if (href.startsWith("/#") && pathname === "/") return;

    event.preventDefault();
    void navigate(href, label);
  };

  return (
    <Link
      ref={ref}
      href={href}
      onClick={handleClick}
      onMouseEnter={(e) => {
        onMouseEnter?.(e);
        if (isInternal(href) && !href.startsWith("#")) router.prefetch(href.split("#")[0]);
      }}
      onFocus={(e) => {
        onFocus?.(e);
        if (isInternal(href) && !href.startsWith("#")) router.prefetch(href.split("#")[0]);
      }}
      {...props}
    >
      {children}
    </Link>
  );
});
