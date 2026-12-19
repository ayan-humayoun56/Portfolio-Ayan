"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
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
