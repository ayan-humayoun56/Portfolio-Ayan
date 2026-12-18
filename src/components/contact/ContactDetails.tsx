"use client";

import { useEffect, useState } from "react";
import { site } from "@/content/site";
import styles from "./ContactPage.module.css";

function ExternalArrow() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path d="M4 12 12 4M5 4h7v7" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

function CopyEmail() {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");

  const copy = async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(site.email);
      else throw new Error("Clipboard unavailable");
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = site.email;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try { document.execCommand("copy"); } catch { setMessage("Copy failed. Select the address to copy it."); textarea.remove(); return; }
      textarea.remove();
    }
    setCopied(true);
    setMessage("Email copied to clipboard.");
    window.setTimeout(() => { setCopied(false); setMessage(""); }, 1400);
  };

  return (
    <>
      <button type="button" className={styles.copyLink} data-copied={copied} onClick={copy}>
        <span className={styles.copyRoll} aria-hidden="true"><span>{site.email}</span><span>Copied</span></span>
        <span className={styles.visuallyHidden}>{copied ? "Copied email address" : `Copy ${site.email}`}</span>
      </button>
      <span className={styles.visuallyHidden} aria-live="polite">{message}</span>
    </>
  );
}

export function ContactDetails() {
  const [karachiTime, setKarachiTime] = useState("");
  const [visitorTime, setVisitorTime] = useState("");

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

  return (
    <aside className={styles.details} data-contact-details>
      <section className={styles.detailBlock}>
        <h2 className={styles.detailLabel}>Direct</h2>
        <CopyEmail />
      </section>
      <section className={styles.detailBlock}>
        <h2 className={styles.detailLabel}>Status</h2>
        <span className={styles.status}><span className={styles.statusDot} />{site.availability}</span>
      </section>
      <section className={styles.detailBlock}>
        <h2 className={styles.detailLabel}>Based in</h2>
        <p className={styles.detailValue}>{site.city}</p>
        <p className={styles.localTime}>{karachiTime || "— PKT"}</p>
        {visitorTime && <p className={styles.visitorTime}>{visitorTime}</p>}
      </section>
      <section className={styles.detailBlock}>
        <h2 className={styles.detailLabel}>Elsewhere</h2>
        <ul className={styles.socialList}>
          {site.socials.map((social) => {
            const configured = !social.href.startsWith("TODO");
            return (
              <li key={social.label}>
                {configured ? (
                  <a href={social.href} target={social.href.startsWith("http") ? "_blank" : undefined} rel={social.href.startsWith("http") ? "noreferrer noopener" : undefined}>
                    <span>{social.label}</span><ExternalArrow />
                  </a>
                ) : (
                  <span className={styles.socialPlaceholder}>{social.label}{social.href.startsWith("TODO") ? " (add URL)" : ""}</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </aside>
  );
}
