"use client";

import {
  useCallback,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { usePageReady } from "@/components/transition/TransitionProvider";
import type { StackCategory, StackItem } from "@/content/stack";
import { useDiscPhysics } from "@/hooks/useDiscPhysics";
import styles from "./TechStack.module.css";

gsap.registerPlugin(ScrollTrigger);

function ConceptMark({ id }: { id: string }) {
  return (
    <svg
      className={styles.conceptMark}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {id === "rag" && (
        <>
          <path d="M4.5 3.5h8l4 4v13h-12z" />
          <path d="M12.5 3.5v4h4" />
          <circle cx="9" cy="12" r="1.1" />
          <circle cx="15" cy="10" r="1.1" />
          <circle cx="15" cy="16.5" r="1.1" />
          <path d="m10 11.6 3.8-1.2M10 12.7l3.8 2.6" />
        </>
      )}
      {id === "evals" && (
        <>
          <path d="M4.5 17a8 8 0 1 1 15 0" />
          <path d="M12 12 16 8M7.5 17h9" />
          <path d="m9.5 20 1.5 1.5 3.5-3.5" />
        </>
      )}
      {id === "rest-apis" && (
        <>
          <path d="M7 4H5v16h2M17 4h2v16h-2" />
          <path d="M9 9h6m-2.5-2.5L15 9l-2.5 2.5M15 15H9m2.5-2.5L9 15l2.5 2.5" />
        </>
      )}
      {id === "security" && (
        <>
          <path d="m12 3.5 6.5 2.8v4.6c0 4.2-2.6 7.1-6.5 9.3-3.9-2.2-6.5-5.1-6.5-9.3V6.3z" />
          <path d="m9.2 11.6 2 2 3.9-4" />
        </>
      )}
      {id === "testing" && (
        <>
          <path d="M9.5 3h5M10.5 3v5.2l-4.8 8.6A2 2 0 0 0 7.4 20h9.2a2 2 0 0 0 1.7-3.2L13.5 8.2V3" />
          <path d="M8.2 14h7.6" />
          <path d="m10 18 1.5 1.5L15 16" />
        </>
      )}
    </svg>
  );
}

function monogram(name: string) {
  return name.slice(0, 2);
}

function StackDisc({
  item,
  index,
  hasLogo,
  dimmed,
  highlighted,
  selected,
  onSelect,
}: {
  item: StackItem;
  index: number;
  hasLogo: boolean;
  dimmed: boolean;
  highlighted: boolean;
  selected: boolean;
  onSelect: (event: MouseEvent<HTMLDivElement>) => void;
}) {
  const brandLogo = item.kind === "brand" ? item.logo : undefined;

  return (
    <div
      className={styles.discSlot}
      data-disc
      data-disc-index={index}
      data-item-id={item.id}
      data-category={item.category}
      data-concept={item.kind === "concept" ? "" : undefined}
      data-dimmed={dimmed ? "true" : undefined}
      data-highlight={highlighted ? "true" : undefined}
      data-selected={selected ? "true" : undefined}
      onClick={onSelect}
    >
      <div className={styles.discFace} data-disc-face>
        <span className={styles.discMark}>
          {item.kind === "brand" ? (
            hasLogo && brandLogo ? (
              // brand SVGs keep their official colors; the default white
              // treatment is applied with a filter in CSS.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                className={styles.logo}
                src={brandLogo}
                alt=""
                draggable={false}
              />
            ) : (
              <span className={styles.monogram} aria-hidden="true">
                {monogram(item.name)}
              </span>
            )
          ) : (
            <ConceptMark id={item.id} />
          )}
        </span>
      </div>
      <span className={styles.discLabel} data-disc-label>
        {item.name}
      </span>
    </div>
  );
}

export function TechStackExperience({
  categories,
  logos,
}: {
  categories: StackCategory[];
  logos: Record<string, boolean>;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const motionContextRef = useRef<gsap.Context | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [focusedCategory, setFocusedCategory] = useState<string | null>(null);
  const [lockedCategory, setLockedCategory] = useState<string | null>(null);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);

  const activeCategory =
    hoveredCategory ?? focusedCategory ?? lockedCategory;
  const panelRef = useDiscPhysics(activeCategory);

  const onReady = useCallback((mode: "full" | "quick") => {
    const root = rootRef.current;
    if (!root) return;

    motionContextRef.current?.revert();
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    motionContextRef.current = gsap.context(() => {
      const lines = root.querySelectorAll<HTMLElement>("[data-stack-line]");
      const intro = root.querySelector<HTMLElement>("[data-stack-intro]");
      const columns = root.querySelectorAll<HTMLElement>("[data-stack-column]");
      const rules = root.querySelectorAll<HTMLElement>("[data-stack-rule]");
      const panel = root.querySelector<HTMLElement>("[data-stack-panel]");

      if (reduced) {
        gsap.set([...lines, intro, ...columns, ...rules, panel].filter(Boolean), {
          clearProps: "all",
        });
        return;
      }

      if (mode === "quick") {
        gsap.fromTo(
          [...lines, intro, ...columns, panel].filter(
            (element): element is HTMLElement => Boolean(element),
          ),
          { autoAlpha: 0, y: 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.5,
            stagger: 0.05,
            ease: "power2.out",
            clearProps: "transform,willChange",
          },
        );
        gsap.set(rules, { scaleX: 1, transformOrigin: "left center" });
        return;
      }

      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: "top 78%",
          once: true,
        },
      });

      timeline.fromTo(
        lines,
        { yPercent: 110 },
        {
          yPercent: 0,
          duration: 1,
          ease: "power4.out",
          clearProps: "transform,willChange",
        },
        0,
      );
      timeline.fromTo(
        intro,
        { autoAlpha: 0, y: 14 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,willChange",
        },
        0.15,
      );
      timeline.fromTo(
        columns,
        { autoAlpha: 0, y: 24 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power3.out",
          stagger: 0.08,
          clearProps: "transform,willChange",
        },
        0.25,
      );
      timeline.fromTo(
        rules,
        { scaleX: 0 },
        {
          scaleX: 1,
          duration: 0.9,
          ease: "power3.inOut",
          stagger: 0.08,
          transformOrigin: "left center",
        },
        0.25,
      );
      timeline.fromTo(
        panel,
        { autoAlpha: 0, scale: 0.96 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: 0.8,
          ease: "power3.out",
          clearProps: "transform,willChange",
        },
        0.35,
      );
    }, root);
  }, []);

  usePageReady(onReady);

  useLayoutEffect(
    () => () => {
      motionContextRef.current?.revert();
      motionContextRef.current = null;
    },
    [],
  );

  const discs = categories.flatMap((category) =>
    category.items.map((item) => ({ category, item })),
  );

  const onDiscSelect = (id: string) => (event: MouseEvent<HTMLDivElement>) => {
    event.stopPropagation();
    setSelectedItem((current) => (current === id ? null : id));
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <header className={styles.header}>
        <SectionLabel index="03" className={styles.label}>
          Tech stack
        </SectionLabel>
        <h2 id="stack-title" className={`type-section ${styles.title}`}>
          <span className={styles.lineMask}>
            <span className={styles.line} data-stack-line>
              Tech stack
            </span>
          </span>
        </h2>
        <p className={styles.intro} data-stack-intro>
          The tools behind the systems I build, grouped by what they do.
        </p>
      </header>

      <div className={styles.stage} data-stack-panel>
        <div
          ref={panelRef}
          className={styles.pit}
          data-layout="static"
          aria-hidden="true"
        >
          {discs.map(({ item }, index) => (
            <StackDisc
              key={item.id}
              item={item}
              index={index}
              hasLogo={Boolean(logos[item.id])}
              dimmed={Boolean(
                activeCategory && activeCategory !== item.category,
              )}
              highlighted={hoveredItem === item.id}
              selected={selectedItem === item.id}
              onSelect={onDiscSelect(item.id)}
            />
          ))}
        </div>
      </div>

      <div className={styles.legend} data-stack-legend>
        {categories.map((category) => (
          <div
            className={styles.category}
            key={category.id}
            data-stack-column
            data-category-active={
              activeCategory === category.id ? "true" : undefined
            }
            data-category-dimmed={
              activeCategory && activeCategory !== category.id
                ? "true"
                : undefined
            }
            onPointerEnter={() => setHoveredCategory(category.id)}
            onPointerLeave={() =>
              setHoveredCategory((current) =>
                current === category.id ? null : current,
              )
            }
          >
            <span className={styles.categoryRule} data-stack-rule aria-hidden="true" />
            <h3 className={styles.categoryTitle}>
              <button
                type="button"
                aria-pressed={lockedCategory === category.id}
                onPointerDown={() => setFocusedCategory(null)}
                onFocus={(event) => {
                  if (event.currentTarget.matches(":focus-visible")) {
                    setFocusedCategory(category.id);
                  }
                }}
                onBlur={() =>
                  setFocusedCategory((current) =>
                    current === category.id ? null : current,
                  )
                }
                onClick={() =>
                  setLockedCategory((current) =>
                    current === category.id ? null : category.id,
                  )
                }
              >
                {category.name}
              </button>
            </h3>
            <ul className={styles.categoryItems}>
              {category.items.map((item) => (
                <li
                  key={item.id}
                  onPointerEnter={() => setHoveredItem(item.id)}
                  onPointerLeave={() =>
                    setHoveredItem((current) =>
                      current === item.id ? null : current,
                    )
                  }
                >
                  <span>{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
