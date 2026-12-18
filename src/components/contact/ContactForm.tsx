"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { TransitionLink } from "@/components/transition/TransitionLink";
import { site } from "@/content/site";
import styles from "./ContactPage.module.css";

const TOPICS = [
  "AI / LLM application",
  "RAG & retrieval",
  "Backend & APIs",
  "Full-stack web",
  "Full-time role",
  "Something else",
] as const;

type Topic = (typeof TOPICS)[number];
type Values = { name: string; email: string; org: string; topics: Topic[]; message: string; website: string };
type FieldKey = "name" | "email" | "org" | "message";
type FieldErrors = Partial<Record<FieldKey, string>>;
type Status = "idle" | "sending" | "sent" | "error" | "not_configured";

const INITIAL_VALUES: Values = { name: "", email: "", org: "", topics: [], message: "", website: "" };

function CheckIcon({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path d="m3.5 10.5 4.2 4.1L16.5 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function validate(values: Values): FieldErrors {
  const errors: FieldErrors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  if (name.length < 2 || name.length > 80) errors.name = "PLEASE ENTER YOUR NAME (2–80 CHARACTERS)";
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "PLEASE ENTER A VALID EMAIL";
  if (values.org.trim().length > 120) errors.org = "PLEASE KEEP THIS UNDER 120 CHARACTERS";
  if (message.length < 10 || message.length > 1200) errors.message = "PLEASE ADD 10–1200 CHARACTERS";
  return errors;
}

function ValidMark({ valid }: { valid: boolean }) {
  return <CheckIcon className={`${styles.validMark} ${valid ? styles.isValid : ""}`} />;
}

export function ContactForm() {
  const [values, setValues] = useState<Values>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [focused, setFocused] = useState<string | null>(null);
  const [copyFallbackHref, setCopyFallbackHref] = useState("");
  const [apiError, setApiError] = useState("");
  const [tokenCount, setTokenCount] = useState(0);
  const [nodePositions, setNodePositions] = useState<number[]>([]);
  const startedAt = useRef(0);
  const formRef = useRef<HTMLFormElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const orgRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);

  const validRows = [
    values.name.trim().length >= 2 && values.name.trim().length <= 80,
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) && values.email.trim().length <= 120,
    values.org.trim().length > 0 && values.org.trim().length <= 120,
    values.topics.length > 0,
    values.message.trim().length >= 10 && values.message.trim().length <= 1200,
  ];
  const completedRows = validRows.findIndex((valid) => !valid) === -1 ? validRows.length : validRows.findIndex((valid) => !valid);
  const filledThread = completedRows / validRows.length;
  const messageBody = useMemo(() => [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Organization: ${values.org.trim() || "Not provided"}`,
    `Topics: ${values.topics.join(", ") || "Not selected"}`,
    "",
    values.message.trim(),
  ].join("\n"), [values]);

  useEffect(() => {
    startedAt.current = Date.now();
    const form = formRef.current;
    if (!form) return;
    const updateNodes = () => {
      const rows = Array.from(form.querySelectorAll<HTMLElement>("[data-progress-row]"));
      const formRect = form.getBoundingClientRect();
      setNodePositions(rows.map((row) => row.getBoundingClientRect().top - formRect.top + row.getBoundingClientRect().height / 2));
    };
    updateNodes();
    const observer = new ResizeObserver(updateNodes);
    observer.observe(form);
    window.addEventListener("resize", updateNodes);
    return () => { observer.disconnect(); window.removeEventListener("resize", updateNodes); };
  }, []);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const spotlight = spotlightRef.current;
    if (!panel || !spotlight || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const xTo = gsap.quickTo(spotlight, "x", { duration: .45, ease: "power3.out" });
    const yTo = gsap.quickTo(spotlight, "y", { duration: .45, ease: "power3.out" });
    const onMove = (event: PointerEvent) => {
      const rect = panel.getBoundingClientRect();
      xTo(event.clientX - rect.left);
      yTo(event.clientY - rect.top);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      gsap.killTweensOf(spotlight);
      gsap.set(spotlight, { clearProps: "transform" });
    };
  }, []);

  useLayoutEffect(() => {
    const button = submitRef.current;
    if (!button || !window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const xTo = gsap.quickTo(button, "x", { duration: .4, ease: "power3.out" });
    const yTo = gsap.quickTo(button, "y", { duration: .4, ease: "power3.out" });
    const onMove = (event: PointerEvent) => {
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - rect.left - rect.width / 2;
      const dy = event.clientY - rect.top - rect.height / 2;
      if (Math.hypot(dx, dy) <= rect.width * .7) { xTo(dx * .35); yTo(dy * .35); }
      else { xTo(0); yTo(0); }
    };
    const onLeave = () => gsap.to(button, { x: 0, y: 0, duration: .7, ease: "elastic.out(1, .35)" });
    window.addEventListener("pointermove", onMove, { passive: true });
    button.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerleave", onLeave);
      gsap.killTweensOf(button);
      gsap.set(button, { clearProps: "transform" });
    };
  }, [status]);

  const updateValue = <K extends keyof Values>(key: K, value: Values[K]) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (key in errors) setErrors((current) => ({ ...current, [key]: undefined }));
    if (key === "message" && typeof value === "string") setTokenCount(Math.ceil(value.length / 4));
  };

  const toggleTopic = (topic: Topic) => {
    setValues((current) => ({ ...current, topics: current.topics.includes(topic) ? current.topics.filter((item) => item !== topic) : [...current.topics, topic] }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === "sending" || status === "sent") return;
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setApiError("");
    setCopyFallbackHref("");
    const firstInvalid = (Object.keys(nextErrors) as FieldKey[])[0];
    if (firstInvalid) {
      const fields = { name: nameRef.current, email: emailRef.current, org: orgRef.current, message: messageRef.current };
      fields[firstInvalid]?.focus();
      return;
    }

    setStatus("sending");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          org: values.org.trim(),
          topics: values.topics,
          message: values.message.trim(),
          website: values.website,
          elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const data = await response.json() as { ok?: boolean; error?: string };
      if (response.ok && data.ok) {
        setStatus("sent");
        return;
      }
      if (response.status === 503 && data.error === "not_configured") {
        const subject = `Portfolio message from ${values.name.trim()}`;
        setCopyFallbackHref(`mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(messageBody)}`);
        setStatus("not_configured");
        setApiError("SOMETHING WENT WRONG. TRY AGAIN OR EMAIL ME DIRECTLY.");
        return;
      }
      if (response.status === 429) setApiError("TOO MANY MESSAGES. PLEASE WAIT A WHILE OR EMAIL ME DIRECTLY.");
      else setApiError("SOMETHING WENT WRONG. TRY AGAIN OR EMAIL ME DIRECTLY.");
      setStatus("error");
    } catch {
      setApiError("SOMETHING WENT WRONG. TRY AGAIN OR EMAIL ME DIRECTLY.");
      setStatus("error");
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const mailtoHref = copyFallbackHref || `mailto:${site.email}?subject=${encodeURIComponent(`Portfolio message from ${values.name.trim()}`)}&body=${encodeURIComponent(messageBody)}`;

  if (status === "sent") {
    return (
      <section className={styles.successPanel} aria-live="polite" aria-labelledby="message-sent-title">
        <div className={styles.successTitleRow}>
          <svg className={styles.successCheck} viewBox="0 0 72 72" fill="none" aria-hidden="true"><path d="m14 37 14 14L59 20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <div>
            <h2 id="message-sent-title" className={styles.successTitle}>Message sent.</h2>
            <p className={styles.successAccent}>Talk soon.</p>
          </div>
        </div>
        <p className={styles.successReply}>{site.replyTime}</p>
        <dl className={styles.successSummary}>
          <div><dt>Name</dt><dd>{values.name.trim()}</dd></div>
          <div><dt>Email</dt><dd>{values.email.trim()}</dd></div>
          <div><dt>Topics</dt><dd>{values.topics.join(", ") || "Not selected"}</dd></div>
        </dl>
        <TransitionLink href="/" label="Home" className={styles.backHome}>Back to home <span aria-hidden="true">↗</span></TransitionLink>
      </section>
    );
  }

  return (
    <div ref={panelRef} className={styles.formPanel}>
      <div ref={spotlightRef} className={styles.spotlight} aria-hidden="true" />
      <form ref={formRef} className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.progressThread} aria-hidden="true">
          <span className={styles.threadTrack} />
          <span className={styles.threadFill} style={{ height: nodePositions.length ? `${nodePositions[nodePositions.length - 1] ?? 0}px` : "0px", transform: `scaleY(${filledThread})` }} />
          {nodePositions.map((top, index) => <span key={index} className={`${styles.threadNode} ${validRows[index] ? styles.threadNodeValid : ""}`} style={{ top }} />)}
        </div>

        <FieldRow index="01" question="What's your name?" required focused={focused === "name"} hint={focused === "name" ? "REQUIRED" : undefined} valid={validRows[0]} error={errors.name}>
          <input ref={nameRef} id="contact-name" name="name" type="text" autoComplete="name" maxLength={80} required value={values.name} placeholder="Your full name *" onChange={(event) => updateValue("name", event.target.value)} onFocus={() => setFocused("name")} onBlur={() => setFocused(null)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} />
        </FieldRow>

        <FieldRow index="02" question="What's your email?" required focused={focused === "email"} hint={focused === "email" ? "REQUIRED" : undefined} valid={validRows[1]} error={errors.email}>
          <input ref={emailRef} id="contact-email" name="email" type="email" inputMode="email" autoComplete="email" maxLength={120} required spellCheck={false} value={values.email} placeholder="name@company.com *" onChange={(event) => updateValue("email", event.target.value)} onFocus={() => setFocused("email")} onBlur={() => setFocused(null)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} />
        </FieldRow>

        <FieldRow index="03" question="Where do you work?" focused={focused === "org"} hint={focused === "org" ? "WE’LL NEVER SHARE IT" : undefined} valid={validRows[2]} error={errors.org}>
          <input ref={orgRef} id="contact-org" name="organization" type="text" autoComplete="organization" maxLength={120} value={values.org} placeholder="Company or team (optional)" onChange={(event) => updateValue("org", event.target.value)} onFocus={() => setFocused("org")} onBlur={() => setFocused(null)} aria-invalid={Boolean(errors.org)} aria-describedby={errors.org ? "contact-org-error" : undefined} />
        </FieldRow>

        <FieldRow index="04" question="What do you have in mind?" focused={focused === "topics"} hint={focused === "topics" ? "OPTIONAL" : undefined} valid={validRows[3]}>
          <div role="group" aria-labelledby="contact-topics-question" className={styles.chips}>
            {TOPICS.map((topic) => {
              const selected = values.topics.includes(topic);
              return (
                <button key={topic} type="button" className={styles.chip} data-selected={selected} aria-pressed={selected} onClick={() => toggleTopic(topic)}>
                  <CheckIcon className={styles.chipCheck} />{topic}
                </button>
              );
            })}
          </div>
        </FieldRow>

        <FieldRow index="05" question="Tell me a little more" required focused={focused === "message"} hint={focused === "message" ? "REQUIRED" : undefined} valid={validRows[4]} error={errors.message}>
          <textarea ref={messageRef} id="contact-message" name="message" rows={3} minLength={10} maxLength={1200} required value={values.message} placeholder="A few lines about the problem, goal or timeline *" onChange={(event) => { updateValue("message", event.target.value); event.currentTarget.style.height = "auto"; event.currentTarget.style.height = `${Math.min(event.currentTarget.scrollHeight, 320)}px`; }} onFocus={() => setFocused("message")} onBlur={() => setFocused(null)} aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error contact-message-count" : "contact-message-count"} />
          <p id="contact-message-count" className={`${styles.tokenCounter} ${values.message.length > 1100 ? styles.tokenCounterActive : ""}`} aria-live="polite">≈ {tokenCount} TOKENS · {values.message.length} / 1200</p>
        </FieldRow>

        {apiError && (
          <p className={styles.apiError} role="alert">
            {apiError} {site.email.startsWith("TODO") ? <span className={styles.directEmail}>{site.email}</span> : <a href={`mailto:${site.email}`}>{site.email}</a>}
          </p>
        )}

        <div className={styles.submitArea} data-contact-row>
          <span className={styles.submitRule} data-contact-rule />
          <p className={styles.privacyNote}>Your details are only used to reply to you.</p>
          {status === "not_configured" ? (
            <a className={styles.sendButton} href={mailtoHref} aria-label="Open your email app with this message">
              <span className={styles.sendLabel}>Email me instead <span aria-hidden="true">↗</span></span>
            </a>
          ) : (
            <button ref={submitRef} className={styles.sendButton} type="submit" disabled={status === "sending"} aria-busy={status === "sending"}>
              {status === "sending" ? <span className={styles.spinner} aria-label="Sending" /> : <span className={styles.sendLabel}>Send it <span aria-hidden="true">↗</span></span>}
            </button>
          )}
        </div>

        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="contact-website">Leave this field empty</label>
          <input id="contact-website" type="text" name="website" autoComplete="off" tabIndex={-1} value={values.website} onChange={(event) => updateValue("website", event.target.value)} />
        </div>
        <p className={styles.statusMessage} aria-live="polite">{status === "sending" ? "Sending your message." : ""}</p>
      </form>
    </div>
  );
}

function FieldRow({
  index,
  question,
  required = false,
  focused,
  hint,
  valid,
  error,
  children,
}: {
  index: string;
  question: string;
  required?: boolean;
  focused: boolean;
  hint?: string;
  valid: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  const questionId = `contact-${index === "04" ? "topics" : index === "05" ? "message" : index === "03" ? "org" : index === "02" ? "email" : "name"}-question`;
  const errorId = `contact-${index === "04" ? "topics" : index === "05" ? "message" : index === "03" ? "org" : index === "02" ? "email" : "name"}-error`;

  return (
    <div className={`${styles.formRow} ${focused ? styles.formRowFocused : ""}`} data-contact-row data-progress-row data-contact-valid={valid}>
      <span className={styles.rowRule} data-contact-rule />
      <span className={`${styles.progressDot} ${valid ? styles.progressDotValid : ""}`} aria-hidden="true" />
      <div className={styles.rowHeading}>
        <span className={styles.rowIndex}>{index}</span>
        <div className={styles.questionBlock}>
          <label id={questionId} className={styles.question} htmlFor={index === "04" ? undefined : `contact-${index === "05" ? "message" : index === "03" ? "org" : index === "02" ? "email" : "name"}`}>
            {question}{required && <span className={styles.requiredMark} aria-hidden="true"> *</span>}
          </label>
          {hint && <span className={styles.fieldHint}>{hint}</span>}
          <ValidMark valid={valid} />
        </div>
      </div>
      <div className={styles.rowField} aria-labelledby={questionId}>
        {children}
        {error && <p id={errorId} className={styles.fieldError}>{error}</p>}
      </div>
    </div>
  );
}
