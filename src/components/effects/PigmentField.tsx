"use client";

import { useEffect, useRef } from "react";

type PigmentFieldProps = {
  enabled?: boolean;
  intensity?: number;
  quality?: "low" | "medium" | "high";
  reducedMotion?: boolean;
  className?: string;
};

type PigmentPoint = {
  x: number;
  y: number;
  radius: number;
  seed: number;
  alpha: number;
};

const QUALITY_SCALE = {
  low: 0.72,
  medium: 1,
  high: 1.2,
} as const;

const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function drawPigmentShape(
  context: CanvasRenderingContext2D,
  point: PigmentPoint,
  time: number,
  color: string,
  opacity: number,
  detail = 12,
) {
  const { x, y, radius, seed } = point;
  const wobble = radius * 0.16;

  context.beginPath();

  for (let index = 0; index <= detail; index += 1) {
    const angle = (Math.PI * 2 * index) / detail;
    const wave =
      Math.sin(angle * 2 + seed * 1.7 + time * 0.00024) * wobble * 0.55 +
      Math.sin(angle * 3 - seed + time * 0.00017) * wobble * 0.32 +
      Math.cos(angle * 5 + seed * 0.4) * wobble * 0.18;
    const distance = radius + wave;
    const shapeX = x + Math.cos(angle) * distance;
    const shapeY = y + Math.sin(angle) * distance * 0.76;

    if (index === 0) context.moveTo(shapeX, shapeY);
    else context.lineTo(shapeX, shapeY);
  }

  context.closePath();
  context.fillStyle = color;
  context.globalAlpha = opacity;
  context.fill();
}

function drawTexture(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  staticPoints: PigmentPoint[],
  time: number,
  intensity: number,
) {
  context.clearRect(0, 0, width, height);
  context.fillStyle = "#111110";
  context.globalAlpha = 1;
  context.fillRect(0, 0, width, height);

  context.save();
  context.filter = "blur(16px)";
  staticPoints.forEach((point, index) => {
    drawPigmentShape(
      context,
      point,
      time,
      index % 2 === 0 ? "#b65b38" : "#242321",
      point.alpha * intensity,
      16,
    );
  });
  context.restore();

  context.save();
  staticPoints.forEach((point, index) => {
    drawPigmentShape(
      context,
      {
        ...point,
        x: point.x + Math.sin(time * 0.00014 + point.seed) * 8,
        y: point.y + Math.cos(time * 0.00012 + point.seed) * 6,
        radius: point.radius * 0.72,
      },
      time,
      index % 2 === 0 ? "#b65b38" : "#c9c4b9",
      point.alpha * intensity * 0.005,
      11,
    );
  });
  context.restore();
  context.globalAlpha = 1;
}

export function PigmentField({
  enabled = true,
  intensity = 1,
  quality = "medium",
  reducedMotion = false,
  className,
}: PigmentFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const context = canvas.getContext("2d", { alpha: false });
    if (!context) return;

    let frame = 0;
    let width = 0;
    let height = 0;
    let isVisible = !document.hidden;
    const isTouch = window.matchMedia("(pointer: coarse)").matches;
    const motionReduced = reducedMotion || prefersReducedMotion();
    const shouldAnimate = !motionReduced && !isTouch;
    const scale =
      QUALITY_SCALE[quality] * (window.devicePixelRatio > 1.5 ? 0.85 : 1);
    const pointer = {
      currentX: 0.55,
      currentY: 0.44,
      targetX: 0.55,
      targetY: 0.44,
      velocityX: 0,
      velocityY: 0,
      active: false,
    };
    const trail: PigmentPoint[] = [];
    let staticPoints: PigmentPoint[] = [];

    const resize = () => {
      width = Math.max(1, Math.floor(window.innerWidth * scale));
      height = Math.max(1, Math.floor(window.innerHeight * scale));
      canvas.width = width;
      canvas.height = height;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;

      staticPoints = [
        {
          x: width * 0.17,
          y: height * 0.23,
          radius: width * 0.16,
          seed: 1.1,
          alpha: 0.26,
        },
        {
          x: width * 0.8,
          y: height * 0.28,
          radius: width * 0.2,
          seed: 2.9,
          alpha: 0.14,
        },
        {
          x: width * 0.64,
          y: height * 0.72,
          radius: width * 0.25,
          seed: 4.4,
          alpha: 0.22,
        },
        {
          x: width * 0.28,
          y: height * 0.78,
          radius: width * 0.19,
          seed: 5.8,
          alpha: 0.12,
        },
      ];
      trail.length = 0;
    };

    const draw = (time: number) => {
      if (!width || !height) resize();

      drawTexture(context, width, height, staticPoints, time, intensity);
      context.globalCompositeOperation = "screen";

      if (shouldAnimate && pointer.active) {
        pointer.currentX += (pointer.targetX - pointer.currentX) * 0.075;
        pointer.currentY += (pointer.targetY - pointer.currentY) * 0.075;
        pointer.velocityX +=
          ((pointer.targetX - pointer.currentX) * 0.85 - pointer.velocityX) *
          0.14;
        pointer.velocityY +=
          ((pointer.targetY - pointer.currentY) * 0.85 - pointer.velocityY) *
          0.14;

        const speed = Math.min(
          1,
          Math.hypot(pointer.velocityX, pointer.velocityY) * 12,
        );
        const pigment: PigmentPoint = {
          x: pointer.currentX * width,
          y: pointer.currentY * height,
          radius: Math.min(width, height) * (0.035 + speed * 0.045),
          seed: time * 0.0002,
          alpha: 0.1 + speed * 0.15,
        };
        trail.unshift(pigment);
        if (trail.length > 20) trail.pop();

        trail.forEach((point, index) => {
          const age = 1 - index / trail.length;
          drawPigmentShape(
            context,
            { ...point, radius: point.radius * (0.48 + age * 0.58) },
            time - index * 38,
            index % 4 === 0 ? "#c9c4b9" : "#b65b38",
            point.alpha * age * intensity * 0.68,
            14,
          );
        });
      }

      context.globalCompositeOperation = "source-over";
      context.globalAlpha = 1;

      if (shouldAnimate && isVisible) frame = requestAnimationFrame(draw);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointer.targetX = event.clientX / window.innerWidth;
      pointer.targetY = event.clientY / window.innerHeight;
      pointer.active = true;
    };

    const handleVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible && shouldAnimate && !frame) {
        frame = requestAnimationFrame(draw);
      }
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(document.documentElement);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.addEventListener("visibilitychange", handleVisibility);
    resize();
    draw(performance.now());

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      context.clearRect(0, 0, width, height);
    };
  }, [enabled, intensity, quality, reducedMotion]);

  return (
    <div className={className} aria-hidden="true" data-pigment-field>
      <div className="pigment-static">
        <span className="pigment-stain pigment-stain-one" />
        <span className="pigment-stain pigment-stain-two" />
        <span className="pigment-stain pigment-stain-three" />
        <span className="pigment-stain pigment-stain-four" />
      </div>
      <canvas ref={canvasRef} className="pigment-canvas" />
    </div>
  );
}
