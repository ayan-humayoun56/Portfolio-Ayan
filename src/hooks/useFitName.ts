"use client";

import { useLayoutEffect, type RefObject } from "react";
export const NAME_SKEW_Y = -10;

export function useFitName(
  boxRef: RefObject<HTMLDivElement | null>,
  nameRef: RefObject<HTMLElement | null>,
  fontFamily: string,
) {
  useLayoutEffect(() => {
    const box = boxRef.current;
    const name = nameRef.current;
    if (!box || !name) return;

    const fit = () => {
      const context = document.createElement("canvas").getContext("2d");
      if (!context) return;

      context.font = `900 200px ${fontFamily}`;
      context.direction = "rtl";
      const metrics = context.measureText(name.textContent || "");
      const w0 = Math.max(
        1,
        (metrics.actualBoundingBoxLeft || 0) + (metrics.actualBoundingBoxRight || 0),
      );
      const h0 = Math.max(
        1,
        (metrics.actualBoundingBoxAscent || 0) + (metrics.actualBoundingBoxDescent || 0),
      );
      const theta = Math.abs(NAME_SKEW_Y * Math.PI / 180);
      const styles = getComputedStyle(box);
      const availableHeight = box.clientHeight
        - (parseFloat(styles.getPropertyValue("--name-reserve") || "0") * 2);
      const scale = Math.min(
        box.clientWidth / w0,
        Math.max(1, availableHeight) / (h0 + w0 * Math.tan(theta)),
      );
      name.style.setProperty("--name-scale", String(scale));
      name.style.setProperty("--name-size", `${200 * scale}px`);

      if (window.matchMedia("(max-width: 767px)").matches) {
        const reserve = parseFloat(styles.getPropertyValue("--name-reserve-px") || "52");
        box.style.height = `${scale * (h0 + w0 * Math.tan(theta)) + reserve * 2}px`;
      }
    };

    void document.fonts.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [boxRef, fontFamily, nameRef]);
}
