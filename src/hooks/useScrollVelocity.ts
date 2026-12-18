"use client";

import { useEffect, useState } from "react";
import { useSmoothScroll } from "@/lib/smoothScroll";

export function useScrollVelocity() {
  const { lenis } = useSmoothScroll();
  const [velocity, setVelocity] = useState(0);

  useEffect(() => {
    if (!lenis) return;

    const onScroll = (instance: { velocity: number }) => {
      setVelocity(instance.velocity);
    };

    lenis.on("scroll", onScroll);
    return () => {
      lenis.off("scroll", onScroll);
    };
  }, [lenis]);

  return velocity;
}
