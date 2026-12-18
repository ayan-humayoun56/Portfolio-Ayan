"use client";

import { useLayoutEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FIXED_STEP = 1 / 120;
const MAX_SUBSTEPS = 3;
const GRAVITY = 1800;
const RESTITUTION = 0.35;
const AIR_DAMPING = 0.996;
const POINTER_RADIUS = 150;
const SLEEP_SPEED = 6;
const SLEEP_IDLE = 1000;
const CAPABILITY =
  "(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

type DiscBody = {
  element: HTMLDivElement;
  face: HTMLDivElement;
  index: number;
  radiusScale: number;
  diameter: number;
  radius: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angularVelocity: number;
  spawnAt: number;
  spawned: boolean;
  entered: boolean;
};

type PointerSample = { x: number; y: number; time: number };

function seeded(index: number, salt: number) {
  let value = (index + 1) * 0x45d9f3b + salt * 0x27d4eb2d;
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/**
 * A tiny, dependency-free rigid-body pit for the tech-stack discs. It only runs
 * on capable desktop pointers; everything else keeps the deterministic grid.
 * All writes go straight to element styles through refs, so the physics loop
 * never triggers React renders.
 */
export function useDiscPhysics(activeCategory: string | null) {
  const panelRef = useRef<HTMLDivElement>(null);
  const activeCategoryRef = useRef(activeCategory);
  const filterRef = useRef<((category: string | null) => void) | null>(null);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const capability = window.matchMedia(CAPABILITY);
    let bodies: DiscBody[] = [];
    let width = 0;
    let height = 0;
    let visible = false;
    let spawned = false;
    let tickerAttached = false;
    let accumulator = 0;
    let spawnElapsed = 0;
    let lastPointerActivity = performance.now();
    let lastPointer: PointerSample | null = null;
    let pointerVelocity = { x: 0, y: 0 };
    let grabbed: DiscBody | null = null;
    let grabTarget = { x: 0, y: 0 };
    let trigger: ScrollTrigger | null = null;
    let viewObserver: IntersectionObserver | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const readBodies = () => {
      const next: DiscBody[] = [];
      panel
        .querySelectorAll<HTMLDivElement>("[data-disc]")
        .forEach((element, index) => {
          const face = element.querySelector<HTMLDivElement>(
            "[data-disc-face]",
          );
          if (!face) return;
          const radiusScale = 0.92 + seeded(index, 1) * 0.16;
          element.style.setProperty("--disc-scale", radiusScale.toFixed(4));
          next.push({
            element,
            face,
            index,
            radiusScale,
            diameter: 84,
            radius: 42,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            angle: 0,
            angularVelocity: 0,
            spawnAt: index * 0.09,
            spawned: false,
            entered: false,
          });
        });
      bodies = next;
    };

    const render = (body: DiscBody) => {
      body.element.style.transform = `translate3d(${(
        body.x - body.radius
      ).toFixed(2)}px, ${(body.y - body.radius).toFixed(2)}px, 0)`;
      body.face.style.transform = `rotate(${body.angle.toFixed(4)}rad)`;
    };

    const measure = () => {
      if (!panel.isConnected) return;
      width = panel.clientWidth;
      height = panel.clientHeight;
      const base = clamp(window.innerWidth * 0.075, 84, 124);
      for (const body of bodies) {
        body.diameter = base * body.radiusScale;
        body.radius = body.diameter / 2;
        if (panel.dataset.layout === "physics") {
          body.element.style.width = `${body.diameter.toFixed(2)}px`;
          body.element.style.height = `${body.diameter.toFixed(2)}px`;
        }
        if (body.spawned) {
          const maxX = Math.max(body.radius, width - body.radius);
          const maxY = Math.max(body.radius, height - body.radius);
          body.x = clamp(body.x, body.radius, maxX);
          body.y = clamp(body.y, body.radius, maxY);
          render(body);
        }
      }
    };

    const canRun = () =>
      capability.matches &&
      visible &&
      spawned &&
      document.visibilityState === "visible";

    function tick(_time: number, deltaMs: number) {
      const frameTime = Math.min(deltaMs / 1000, FIXED_STEP * MAX_SUBSTEPS);
      accumulator += frameTime;
      let steps = 0;
      while (accumulator >= FIXED_STEP && steps < MAX_SUBSTEPS) {
        integrate();
        accumulator -= FIXED_STEP;
        steps += 1;
      }

      const allSpawned = bodies.every((body) => body.spawned);
      const settled = bodies.every(
        (body) => Math.hypot(body.vx, body.vy) < SLEEP_SPEED,
      );
      if (
        allSpawned &&
        settled &&
        !grabbed &&
        performance.now() - lastPointerActivity >= SLEEP_IDLE
      ) {
        pause();
      }
    }

    const wake = () => {
      if (!canRun()) return;
      accumulator = 0;
      if (!tickerAttached) {
        tickerAttached = true;
        gsap.ticker.add(tick);
      }
    };

    const pause = () => {
      if (tickerAttached) {
        gsap.ticker.remove(tick);
        tickerAttached = false;
      }
      accumulator = 0;
    };

    const integrate = () => {
      spawnElapsed += FIXED_STEP;

      for (const body of bodies) {
        if (!body.spawned && spawnElapsed >= body.spawnAt) {
          body.spawned = true;
        }
        if (!body.spawned) continue;

        if (body === grabbed) {
          const spring = 46;
          const damping = 12;
          body.vx +=
            ((grabTarget.x - body.x) * spring - body.vx * damping) * FIXED_STEP;
          body.vy +=
            ((grabTarget.y - body.y) * spring - body.vy * damping) * FIXED_STEP;
        } else {
          body.vy += GRAVITY * FIXED_STEP;
        }

        body.x += body.vx * FIXED_STEP;
        body.y += body.vy * FIXED_STEP;
        body.vx *= AIR_DAMPING;
        body.vy *= AIR_DAMPING;

        if (body.x < body.radius) {
          body.x = body.radius;
          body.vx = Math.abs(body.vx) * RESTITUTION;
        } else if (body.x > width - body.radius) {
          body.x = width - body.radius;
          body.vx = -Math.abs(body.vx) * RESTITUTION;
        }
        if (body.y >= body.radius) body.entered = true;
        if (body.entered && body.y < body.radius) {
          body.y = body.radius;
          body.vy = Math.abs(body.vy) * RESTITUTION;
        } else if (body.y > height - body.radius) {
          body.y = height - body.radius;
          body.vy = -Math.abs(body.vy) * RESTITUTION;
        }

        if (body.entered) {
          const target = body.vx / Math.max(body.radius, 1);
          body.angularVelocity += (target - body.angularVelocity) * 0.12;
        }
        body.angle += body.angularVelocity * FIXED_STEP;
        body.angularVelocity *= AIR_DAMPING;
      }

      for (let iteration = 0; iteration < 4; iteration += 1) {
        for (let first = 0; first < bodies.length; first += 1) {
          const a = bodies[first];
          if (!a.spawned) continue;
          for (let second = first + 1; second < bodies.length; second += 1) {
            const b = bodies[second];
            if (!b.spawned) continue;

            let dx = b.x - a.x;
            let dy = b.y - a.y;
            let distance = Math.hypot(dx, dy);
            const minDistance = a.radius + b.radius;
            if (distance >= minDistance) continue;
            if (distance < 0.001) {
              dx = 0.001;
              dy = 0;
              distance = 0.001;
            }

            const nx = dx / distance;
            const ny = dy / distance;
            const inverseMassA = 1 / (a.radius * a.radius);
            const inverseMassB = 1 / (b.radius * b.radius);
            const inverseMassTotal = inverseMassA + inverseMassB;
            const overlap = minDistance - distance;
            const correction = (overlap * 0.8) / inverseMassTotal;

            a.x -= nx * correction * inverseMassA;
            a.y -= ny * correction * inverseMassA;
            b.x += nx * correction * inverseMassB;
            b.y += ny * correction * inverseMassB;

            const relativeVelocity =
              (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (relativeVelocity < 0) {
              const impulse =
                (-(1 + RESTITUTION) * relativeVelocity) / inverseMassTotal;
              a.vx -= impulse * inverseMassA * nx;
              a.vy -= impulse * inverseMassA * ny;
              b.vx += impulse * inverseMassB * nx;
              b.vy += impulse * inverseMassB * ny;
            }
          }
        }
      }

      for (const body of bodies) {
        if (!body.spawned) continue;
        const maxX = Math.max(body.radius, width - body.radius);
        const maxY = Math.max(body.radius, height - body.radius);
        body.x = clamp(body.x, body.radius, maxX);
        body.y = clamp(body.y, body.radius, maxY);
        render(body);
      }
    };

    const applyFilterImpulse = (category: string | null) => {
      if (!category) return;
      for (const body of bodies) {
        if (body.spawned && body.element.dataset.category === category) {
          body.vy -= 140;
        }
      }
    };

    const setFilter = (category: string | null) => {
      applyFilterImpulse(category);
      lastPointerActivity = performance.now();
      wake();
    };

    const spawn = () => {
      if (spawned) return;
      panel.dataset.layout = "physics";
      measure();
      spawned = true;
      spawnElapsed = 0;
      lastPointerActivity = performance.now();
      for (const body of bodies) {
        const range = Math.max(0, width - body.diameter);
        body.x = body.radius + seeded(body.index, 2) * range;
        body.y = -body.radius * (1.1 + seeded(body.index, 3) * 0.55);
        body.vx = (seeded(body.index, 4) - 0.5) * 60;
        body.vy = 0;
        body.angle = (seeded(body.index, 5) - 0.5) * 0.2;
        body.angularVelocity = (seeded(body.index, 6) - 0.5) * 1.2;
        body.spawned = false;
        body.entered = false;
        render(body);
      }
      applyFilterImpulse(activeCategoryRef.current);
      wake();
    };

    const localPoint = (event: PointerEvent) => {
      const rect = panel.getBoundingClientRect();
      const scaleX = rect.width ? panel.clientWidth / rect.width : 1;
      const scaleY = rect.height ? panel.clientHeight / rect.height : 1;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY,
      };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!spawned) return;
      const point = localPoint(event);
      const now = event.timeStamp;
      if (lastPointer) {
        const elapsed = Math.max((now - lastPointer.time) / 1000, 0.001);
        pointerVelocity = {
          x: clamp((point.x - lastPointer.x) / elapsed, -2000, 2000),
          y: clamp((point.y - lastPointer.y) / elapsed, -2000, 2000),
        };
        const movementX = point.x - lastPointer.x;
        const movementY = point.y - lastPointer.y;
        const movement = Math.hypot(movementX, movementY);
        if (grabbed) {
          grabTarget = point;
        } else if (movement > 0.4 && event.pointerType !== "touch") {
          const impulse = Math.min(520, movement * 9);
          for (const body of bodies) {
            if (!body.spawned) continue;
            const dx = body.x - point.x;
            const dy = body.y - point.y;
            const distance = Math.hypot(dx, dy);
            if (distance === 0 || distance >= POINTER_RADIUS) continue;
            const falloff = 1 - distance / POINTER_RADIUS;
            body.vx += (dx / distance) * impulse * falloff;
            body.vy += (dy / distance) * impulse * falloff;
          }
        }
      }
      lastPointer = { ...point, time: now };
      lastPointerActivity = performance.now();
      wake();
    };

    const releaseGrab = (event: PointerEvent) => {
      if (!grabbed) return;
      const body = grabbed;
      body.vx = pointerVelocity.x;
      body.vy = pointerVelocity.y;
      body.angularVelocity += pointerVelocity.x * 0.002;
      body.entered = true;
      grabbed = null;
      panel.removeAttribute("data-dragging");
      if (panel.hasPointerCapture(event.pointerId)) {
        panel.releasePointerCapture(event.pointerId);
      }
      lastPointerActivity = performance.now();
      wake();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || event.pointerType === "touch" || !spawned) {
        return;
      }
      const element = (event.target as HTMLElement).closest<HTMLElement>(
        "[data-disc]",
      );
      const body = bodies.find((disc) => disc.element === element);
      if (!body?.spawned) return;
      event.preventDefault();
      grabbed = body;
      grabTarget = localPoint(event);
      pointerVelocity = { x: 0, y: 0 };
      lastPointer = { ...grabTarget, time: event.timeStamp };
      panel.setPointerCapture(event.pointerId);
      panel.dataset.dragging = "true";
      lastPointerActivity = performance.now();
      wake();
    };

    const onPointerLeave = () => {
      lastPointer = null;
      pointerVelocity = { x: 0, y: 0 };
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") pause();
      else wake();
    };

    const onResize = () => {
      if (!capability.matches) return;
      measure();
      if (spawned) wake();
    };

    const attach = () => {
      readBodies();
      measure();

      viewObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) visible = entry.isIntersecting;
        if (visible && spawned) wake();
        else if (!visible) pause();
      });
      viewObserver.observe(panel);

      trigger = ScrollTrigger.create({
        trigger: panel,
        start: "top 70%",
        once: true,
        onEnter: spawn,
      });

      // If the section is already in view when the hook attaches (deep link,
      // history restore, or a very tall viewport), start immediately.
      if (panel.getBoundingClientRect().top <= window.innerHeight * 0.7) {
        spawn();
      }

      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(panel);

      panel.addEventListener("pointermove", onPointerMove, { passive: true });
      panel.addEventListener("pointerdown", onPointerDown);
      panel.addEventListener("pointerup", releaseGrab);
      panel.addEventListener("pointercancel", releaseGrab);
      panel.addEventListener("lostpointercapture", releaseGrab);
      panel.addEventListener("pointerleave", onPointerLeave);
      document.addEventListener("visibilitychange", onVisibilityChange);
      filterRef.current = setFilter;
    };

    const detach = () => {
      pause();
      trigger?.kill();
      trigger = null;
      viewObserver?.disconnect();
      viewObserver = null;
      resizeObserver?.disconnect();
      resizeObserver = null;
      panel.removeEventListener("pointermove", onPointerMove);
      panel.removeEventListener("pointerdown", onPointerDown);
      panel.removeEventListener("pointerup", releaseGrab);
      panel.removeEventListener("pointercancel", releaseGrab);
      panel.removeEventListener("lostpointercapture", releaseGrab);
      panel.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      filterRef.current = null;
      grabbed = null;
      spawned = false;
      visible = false;
      panel.dataset.layout = "static";
      panel.removeAttribute("data-dragging");
      for (const body of bodies) {
        body.spawned = false;
        body.entered = false;
        body.element.style.transform = "";
        body.element.style.width = "";
        body.element.style.height = "";
        body.face.style.transform = "";
      }
      bodies = [];
    };

    if (capability.matches) attach();

    const onCapabilityChange = () => {
      if (capability.matches && !viewObserver) attach();
      else if (!capability.matches) detach();
    };
    capability.addEventListener("change", onCapabilityChange);

    return () => {
      capability.removeEventListener("change", onCapabilityChange);
      detach();
    };
  }, []);

  useLayoutEffect(() => {
    activeCategoryRef.current = activeCategory;
    filterRef.current?.(activeCategory);
  }, [activeCategory]);

  return panelRef;
}
