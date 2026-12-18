"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import styles from "./about.module.css";

export function SystemDiagram() {
  const svgRef = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (reduceMotion || !finePointer) return;

    const parallax = svg.querySelector<SVGGElement>(
      "[data-instrument-parallax]",
    );
    const nodes = Array.from(
      svg.querySelectorAll<SVGGElement>("[data-instrument-node]"),
    );
    const annotations = Array.from(
      svg.querySelectorAll<SVGGElement>("[data-instrument-annotation]"),
    );
    if (!parallax || nodes.length !== annotations.length) return;

    gsap.set(annotations, {
      opacity: 0,
      scale: 0.98,
      transformOrigin: "center center",
    });

    const xTo = gsap.quickTo(parallax, "x", {
      duration: 0.6,
      ease: "power3.out",
    });
    const yTo = gsap.quickTo(parallax, "y", {
      duration: 0.6,
      ease: "power3.out",
    });
    const opacityTos = annotations.map((annotation) =>
      gsap.quickTo(annotation, "opacity", {
        duration: 0.28,
        ease: "power2.out",
      }),
    );
    const scaleTos = annotations.map((annotation) =>
      gsap.quickTo(annotation, "scale", {
        duration: 0.35,
        ease: "power2.out",
      }),
    );

    const reset = () => {
      xTo(0);
      yTo(0);
      opacityTos.forEach((to) => to(0));
      scaleTos.forEach((to) => to(0.98));
    };

    const onMove = (event: PointerEvent) => {
      const bounds = svg.getBoundingClientRect();
      const offsetX = event.clientX - bounds.left;
      const offsetY = event.clientY - bounds.top;
      xTo((offsetX / bounds.width - 0.5) * 12);
      yTo((offsetY / bounds.height - 0.5) * 9);

      nodes.forEach((node, index) => {
        const nodeBounds = node.getBoundingClientRect();
        const distance = Math.hypot(
          event.clientX - (nodeBounds.left + nodeBounds.width / 2),
          event.clientY - (nodeBounds.top + nodeBounds.height / 2),
        );
        const near = distance < Math.max(72, bounds.width * 0.12);
        opacityTos[index](near ? 1 : 0);
        scaleTos[index](near ? 1 : 0.98);
      });
    };

    svg.addEventListener("pointermove", onMove);
    svg.addEventListener("pointerleave", reset);

    return () => {
      svg.removeEventListener("pointermove", onMove);
      svg.removeEventListener("pointerleave", reset);
      gsap.killTweensOf([parallax, ...annotations]);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className={styles.diagram}
      viewBox="0 0 640 420"
      aria-hidden="true"
      focusable="false"
      data-instrument=""
    >
      <rect className={styles.diagramFrame} x="20" y="20" width="600" height="380" />

      <g data-instrument-parallax="">
        <path
          className={styles.diagramGuide}
          data-instrument-line=""
          d="M190 42V378 M430 42V378 M42 210H598"
        />

        <g data-instrument-node="">
          <text className={styles.diagramLabel} x="44" y="66">
            DATA + CONTEXT
          </text>
          <rect className={styles.diagramBar} x="44" y="96" width="100" height="7" />
          <rect className={styles.diagramBar} x="44" y="122" width="76" height="7" />
          <rect className={styles.diagramBar} x="44" y="148" width="112" height="7" />
          <path
            className={styles.diagramLine}
            data-instrument-line=""
            d="M156 103H174V188H206 M132 129H174 M168 155H174"
          />
        </g>

        <g data-instrument-node="">
          <rect className={styles.diagramBox} x="206" y="132" width="176" height="116" />
          <rect
            className={styles.diagramCore}
            data-instrument-core=""
            x="230"
            y="156"
            width="128"
            height="68"
          />
          <path
            className={styles.diagramLine}
            data-instrument-line=""
            d="M246 176H342 M246 190H342 M246 204H318"
          />
          <text className={styles.diagramLabelAccent} x="230" y="278">
            MODEL
          </text>
          <circle
            className={styles.diagramPulse}
            data-instrument-pulse=""
            cx="382"
            cy="190"
            r="4"
          />
        </g>

        <path
          className={styles.diagramAccent}
          data-instrument-line=""
          d="M382 190H430"
        />
        <rect className={styles.diagramDot} x="424" y="186" width="8" height="8" />

        <g data-instrument-node="">
          <text className={styles.diagramLabel} x="448" y="66">
            SERVICE LAYER
          </text>
          <path
            className={styles.diagramLine}
            data-instrument-line=""
            d="M430 108V284 M430 152H462 M430 190H462 M430 228H462"
          />
          <rect className={styles.diagramBox} x="462" y="182" width="12" height="16" />
          <rect className={styles.diagramBox} x="462" y="220" width="12" height="16" />
        </g>

        <g data-instrument-node="">
          <text className={styles.diagramLabel} x="504" y="112">
            APPLICATION
          </text>
          <rect className={styles.diagramBox} x="504" y="132" width="92" height="112" />
          <path
            className={styles.diagramLine}
            data-instrument-line=""
            d="M524 164H576 M524 188H576 M524 212H556"
          />
        </g>

        <g data-instrument-node="">
          <path
            className={styles.diagramLine}
            data-instrument-line=""
            d="M474 236V330H294V250"
          />
          <path
            className={styles.diagramAccent}
            data-instrument-line=""
            d="M286 258L294 250L302 258"
          />
          <text className={styles.diagramLabelAccent} x="318" y="324">
            FEEDBACK + EVALUATION
          </text>
        </g>

        <g
          className={styles.diagramAnnotation}
          data-instrument-annotation=""
          transform="translate(44 74)"
        >
          <rect x="0" y="0" width="142" height="22" />
          <text x="10" y="15">RETRIEVAL INPUT</text>
        </g>
        <g
          className={styles.diagramAnnotation}
          data-instrument-annotation=""
          transform="translate(218 104)"
        >
          <rect x="0" y="0" width="152" height="22" />
          <text x="10" y="15">MODEL BOUNDARY</text>
        </g>
        <g
          className={styles.diagramAnnotation}
          data-instrument-annotation=""
          transform="translate(430 276)"
        >
          <rect x="0" y="0" width="124" height="22" />
          <text x="10" y="15">API CONTRACT</text>
        </g>
        <g
          className={styles.diagramAnnotation}
          data-instrument-annotation=""
          transform="translate(504 262)"
        >
          <rect x="0" y="0" width="116" height="22" />
          <text x="10" y="15">INTERFACE</text>
        </g>
        <g
          className={styles.diagramAnnotation}
          data-instrument-annotation=""
          transform="translate(294 344)"
        >
          <rect x="0" y="0" width="168" height="22" />
          <text x="10" y="15">EVALUATION SIGNAL</text>
        </g>
      </g>
    </svg>
  );
}
