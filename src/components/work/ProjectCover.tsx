"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "./ProjectCover.module.css";

type ProjectCoverProps = {
  src?: string;
  title: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

export function ProjectCover({ src, title, sizes, priority = false, className = "" }: ProjectCoverProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={styles.cover + " " + className}>
      {src && !failed ? (
        <Image
          src={src}
          alt={title + " project cover"}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
        />
      ) : (
        <div className={styles.placeholder} aria-label={title + " cover placeholder"} role="img">
          <span>{title}</span>
        </div>
      )}
    </div>
  );
}
