"use client";

import { useEffect, useRef } from "react";

export default function Globe({ size = 78 }: { size?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const R = size * 0.31; // globe radius
    const c = size / 2;
    const TILT = -0.38; // about -22deg axis tilt, like Dennis's
    const cosT = Math.cos(TILT);
    const sinT = Math.sin(TILT);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const D = Math.PI / 180;

    // lat/lon (radians) -> screen x, y and depth z
    const project = (lat: number, lon: number, rot: number) => {
      const l = lon + rot;
      const x = Math.cos(lat) * Math.sin(l);
      const y = Math.sin(lat);
      const z = Math.cos(lat) * Math.cos(l);
      const y2 = y * cosT - z * sinT;
      const z2 = y * sinT + z * cosT;
      return { x: c + R * x, y: c - R * y2, z: z2 };
    };

    const draw = (rot: number) => {
      ctx.clearRect(0, 0, size, size);
      ctx.lineWidth = 1.4;
      ctx.lineCap = "round";

      const front = new Path2D();
      const back = new Path2D();

      const line = (pts: { x: number; y: number; z: number }[]) => {
        for (let i = 1; i < pts.length; i++) {
          const a = pts[i - 1];
          const b = pts[i];
          const target = (a.z + b.z) / 2 >= 0 ? front : back;
          target.moveTo(a.x, a.y);
          target.lineTo(b.x, b.y);
        }
      };

      // meridians: every 30deg, full great circles
      for (let lon = 0; lon < 180; lon += 30) {
        const pts = [];
        for (let lat = -180; lat <= 180; lat += 6) {
          pts.push(project(lat * D, lon * D, rot));
        }
        line(pts);
      }

      // parallels
      for (const lat of [-60, -30, 0, 30, 60]) {
        const pts = [];
        for (let lon = 0; lon <= 360; lon += 6) {
          pts.push(project(lat * D, lon * D, rot));
        }
        line(pts);
      }

      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.stroke(back);
      ctx.strokeStyle = "#fff";
      ctx.stroke(front);

      // outer silhouette
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      ctx.strokeStyle = "#fff";
      ctx.stroke();
    };

    let raf = 0;
    let rot = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      rot += dt * 0.7; // about 9s per full turn
      draw(rot);
      raf = requestAnimationFrame(tick);
    };

    if (reduce) {
      draw(0.6);
    } else {
      raf = requestAnimationFrame(tick);
    }

    return () => cancelAnimationFrame(raf);
  }, [size]);

  return (
    <canvas
      ref={ref}
      style={{ width: size, height: size, display: "block" }}
      aria-hidden="true"
    />
  );
}
