"use client";

import { useRef, type CSSProperties, type RefObject } from "react";
import type { Project } from "@/content/projects";
import { ProjectCover } from "./ProjectCover";
import { useWorkPreview } from "@/hooks/useWorkPreview";
import styles from "./WorkPreview.module.css";

type WorkPreviewProps = {
  projects: readonly Project[];
  listRef: RefObject<HTMLUListElement | null>;
};

export function WorkPreview({ projects, listRef }: WorkPreviewProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);

  useWorkPreview(cardRef, stripRef, listRef, projects);

  if (projects.length === 0) return null;

  return (
    <div ref={cardRef} className={styles.preview} aria-hidden="true">
      <div
        ref={stripRef}
        className={styles.strip}
        style={{ "--wp-count": projects.length } as CSSProperties}
      >
        {projects.map((project) => (
          <div
            className={styles.slide}
            style={{ backgroundColor: project.modalColor }}
            key={project.slug}
          >
            <ProjectCover
              src={project.cover}
              title={project.title}
              sizes="(min-width: 1024px) 25vw, 0px"
              className={styles.slideCover}
            />
          </div>
        ))}
      </div>
      <div className={styles.view} data-work-preview-view="">
        View
      </div>
    </div>
  );
}
