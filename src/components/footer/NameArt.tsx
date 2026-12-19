"use client";

import { useRef } from "react";
import { Noto_Kufi_Arabic } from "next/font/google";
import { useFitName } from "@/hooks/useFitName";
import { site } from "@/content/site";
import styles from "./Footer.module.css";


const notoKufiArabic = Noto_Kufi_Arabic({
  subsets: ["arabic"],
  weight: ["500", "900"],
  variable: "--font-noto-kufi-arabic",
  display: "swap",
  preload: false,
});

const DIAMONDS = [
  { x: 14, y: 3, size: 1.0, depth: 0.5, duration: 6 },
  { x: 71, y: 6, size: 0.7, depth: 1.4, duration: 7.5 },
  { x: 52, y: 96, size: 0.9, depth: 0.9, duration: 9 },
  { x: 33, y: 98, size: 0.6, depth: 0.6, duration: 6.8 },
  { x: 38, y: 94, size: 0.8, depth: 1.1, duration: 8.2 },
] as const;

export function NameArt() {
  const boxRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLHeadingElement>(null);
  useFitName(boxRef, nameRef, notoKufiArabic.style.fontFamily);

  return (
    <div ref={boxRef} className={styles.nameBox} aria-label="Ayan Humayoun">
      <h2
        ref={nameRef}
        className={`${styles.nameArt} ${notoKufiArabic.className}`}
        lang="ur"
        dir="rtl"
        aria-label="Ayan Humayoun"
      >
        {site.footer.nameUrdu}
      </h2>
      {DIAMONDS.map((diamond) => (
        <span
          className={styles.diamondPosition}
          style={{ left: `${diamond.x}%`, top: `${diamond.y}%`, "--diamond-size": diamond.size } as React.CSSProperties}
          data-diamond-depth={diamond.depth}
          aria-hidden="true"
          key={diamond.x + "-" + diamond.y}
        >
          <span
            className={styles.diamondSpin}
            style={{ "--diamond-duration": `${diamond.duration}s` } as React.CSSProperties}
          >
            <span className={styles.diamondShape} />
          </span>
        </span>
      ))}
    </div>
  );
}
