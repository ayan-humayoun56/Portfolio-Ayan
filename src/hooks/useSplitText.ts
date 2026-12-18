"use client";

import { useLayoutEffect } from "react";

type SplitType = "chars" | "words" | "lines";

function splitNode(node: HTMLElement, type: SplitType) {
  if (node.dataset.splitDone === type) return;
  node.dataset.splitDone = type;
  const text = node.textContent || "";
  node.textContent = "";
  if (type === "chars") {
    const words = text.split(/(\s+)/);
    for (const word of words) {
      if (/^\s+$/.test(word)) {
        node.appendChild(document.createTextNode(word));
        continue;
      }
      const wordWrap = document.createElement("span");
      wordWrap.className = "split-word";
      for (const ch of Array.from(word)) {
        const outer = document.createElement("span");
        outer.className = "split-char-mask";
        const inner = document.createElement("span");
        inner.className = "split-char";
        inner.textContent = ch;
        outer.appendChild(inner);
        wordWrap.appendChild(outer);
      }
      node.appendChild(wordWrap);
    }
    return;
  }

  if (type === "words") {
    const parts = text.split(/(\s+)/);
    for (const part of parts) {
      if (/^\s+$/.test(part)) {
        node.appendChild(document.createTextNode(part));
        continue;
      }
      const outer = document.createElement("span");
      outer.className = "split-word-mask";
      const inner = document.createElement("span");
      inner.className = "split-word";
      inner.textContent = part;
      outer.appendChild(inner);
      node.appendChild(outer);
    }
    return;
  }

  // lines: split by words, then group by offsetTop after layout
  const words = text.trim().split(/\s+/);
  const wordSpans: HTMLSpanElement[] = [];
  words.forEach((w, i) => {
    const span = document.createElement("span");
    span.className = "split-line-word";
    span.textContent = w;
    node.appendChild(span);
    wordSpans.push(span);
    if (i < words.length - 1) node.appendChild(document.createTextNode(" "));
  });

  // group into lines
  const lines: HTMLSpanElement[][] = [];
  let currentTop: number | null = null;
  let current: HTMLSpanElement[] = [];
  wordSpans.forEach((span) => {
    const top = span.offsetTop;
    if (currentTop === null || Math.abs(top - currentTop) > 2) {
      if (current.length) lines.push(current);
      current = [span];
      currentTop = top;
    } else {
      current.push(span);
    }
  });
  if (current.length) lines.push(current);

  node.textContent = "";
  lines.forEach((lineWords) => {
    const outer = document.createElement("span");
    outer.className = "split-line-mask";
    const inner = document.createElement("span");
    inner.className = "split-line";
    lineWords.forEach((w, i) => {
      inner.appendChild(document.createTextNode(w.textContent || ""));
      if (i < lineWords.length - 1) inner.appendChild(document.createTextNode(" "));
    });
    outer.appendChild(inner);
    node.appendChild(outer);
  });
}

export function useSplitText(
  root: React.RefObject<HTMLElement | null>,
  selector: string,
  type: SplitType,
) {
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const targets = Array.from(el.querySelectorAll<HTMLElement>(selector));
    const run = async () => {
      await document.fonts.ready;
      targets.forEach((t) => splitNode(t, type));
    };
    void run();

    let raf = 0;
    const onResize = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        // For lines, re-split on resize (simple approach: restore text then split)
        if (type === "lines") {
          targets.forEach((t) => {
            const text = t.textContent || "";
            if (!t.dataset.originalText) t.dataset.originalText = text;
            t.textContent = t.dataset.originalText || text;
            delete t.dataset.splitDone;
            splitNode(t, type);
          });
          ScrollTriggerRefresh();
        }
      });
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      window.cancelAnimationFrame(raf);
    };
  }, [root, selector, type]);
}

function ScrollTriggerRefresh() {
  // lazy import avoidance: access global
  try {
    const st = (globalThis as unknown as { ScrollTrigger?: { refresh: () => void } }).ScrollTrigger;
    st?.refresh();
  } catch {}
}
