"use client";

import React, { useEffect, useRef } from "react";

interface DotFieldProps {
  className?: string;
  dotSize?: number;
  gap?: number;
  hoverRadius?: number;
  repelStrength?: number;
  maxScale?: number;
  glow?: boolean;
  baseColor?: string;
  accentColors?: string[];
  ambientWave?: boolean;
}

interface Dot {
  originX: number;
  originY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  targetScale: number;
  targetColor: string;
  colorAlpha: number;
}

const DEFAULT_ACCENT_COLORS = ["#63A4D9", "#7F5EA9", "#F4B344", "#ADD24B"];

export default function DotField({
  className = "",
  dotSize = 2,
  gap = 26,
  hoverRadius = 140,
  repelStrength = 22,
  maxScale = 2.4,
  glow = true,
  baseColor = "rgba(203, 213, 225, 0.55)",
  accentColors = DEFAULT_ACCENT_COLORS,
  ambientWave = true,
}: DotFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef<{ x: number | null; y: number | null }>({
    x: null,
    y: null,
  });
  const dotsRef = useRef<Dot[]>([]);
  const animFrameIdRef = useRef<number | null>(null);

  // Serialize accentColors so inline array literals from parent renders
  // never tear down and rebuild the canvas.
  const accentKey = accentColors.join(",");

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = accentKey ? accentKey.split(",") : DEFAULT_ACCENT_COLORS;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let isVisible = true;
    let cachedRect: DOMRect | null = null;

    const initDots = () => {
      const dots: Dot[] = [];
      const cols = Math.ceil(width / gap) + 1;
      const rows = Math.ceil(height / gap) + 1;
      const offsetX = (width - (cols - 1) * gap) / 2;
      const offsetY = (height - (rows - 1) * gap) / 2;

      for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
          const originX = offsetX + i * gap;
          const originY = offsetY + j * gap;
          const accentColor = palette[(i + j) % palette.length];

          dots.push({
            originX,
            originY,
            x: originX,
            y: originY,
            vx: 0,
            vy: 0,
            scale: 1,
            targetScale: 1,
            targetColor: accentColor,
            colorAlpha: 0,
          });
        }
      }
      dotsRef.current = dots;
    };

    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      const r = Math.max(0.5, dotSize / 2);
      const dots = dotsRef.current;
      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];
        ctx.moveTo(dot.originX + r, dot.originY);
        ctx.arc(dot.originX, dot.originY, r, 0, Math.PI * 2);
      }
      ctx.fill();
    };

    const handleResize = () => {
      if (!canvas || !container) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = container.clientWidth;
      height = container.clientHeight;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.resetTransform?.();
      ctx.scale(dpr, dpr);
      cachedRect = canvas.getBoundingClientRect();

      initDots();
      if (prefersReducedMotion) {
        drawStaticFrame();
      }
    };

    handleResize();

    if (prefersReducedMotion) {
      window.addEventListener("resize", handleResize);
      return () => {
        window.removeEventListener("resize", handleResize);
      };
    }

    const handleScroll = () => {
      cachedRect = null;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isVisible) return;
      const rect = cachedRect ?? (cachedRect = canvas.getBoundingClientRect());
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (x >= -50 && x <= rect.width + 50 && y >= -50 && y <= rect.height + 50) {
        mouseRef.current = { x, y };
      } else {
        mouseRef.current = { x: null, y: null };
      }
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: null, y: null };
    };

    let time = 0;
    const spring = 0.08;
    const friction = 0.82;
    const hoverRadiusSq = hoverRadius * hoverRadius;

    const render = () => {
      if (!isVisible) {
        animFrameIdRef.current = null;
        return;
      }

      time += 0.02;
      ctx.clearRect(0, 0, width, height);

      const mouse = mouseRef.current;
      const hasMouse = mouse.x !== null && mouse.y !== null;
      const mx = mouse.x ?? 0;
      const my = mouse.y ?? 0;
      const dots = dotsRef.current;

      // Batch all inactive dots into a single canvas path/fill call
      ctx.fillStyle = baseColor;
      ctx.beginPath();

      const activeDots: { dot: Dot; radius: number; proximity: number }[] = [];

      for (let i = 0; i < dots.length; i++) {
        const dot = dots[i];

        let ambientX = 0;
        let ambientY = 0;
        if (ambientWave) {
          ambientX = Math.sin(time + dot.originX * 0.015 + dot.originY * 0.02) * 1.5;
          ambientY = Math.cos(time + dot.originX * 0.02 - dot.originY * 0.015) * 1.5;
        }

        let repelX = 0;
        let repelY = 0;
        let proximityFactor = 0;

        if (hasMouse) {
          const dx = dot.x - mx;
          const dy = dot.y - my;
          const distSq = dx * dx + dy * dy;

          if (distSq < hoverRadiusSq && distSq > 0) {
            const dist = Math.sqrt(distSq);
            proximityFactor = 1 - dist / hoverRadius;
            const force = proximityFactor * repelStrength;
            repelX = (dx / dist) * force;
            repelY = (dy / dist) * force;

            dot.targetScale = 1 + proximityFactor * (maxScale - 1);
            dot.colorAlpha = proximityFactor;
          } else {
            dot.targetScale = 1;
            dot.colorAlpha *= 0.92;
          }
        } else {
          dot.targetScale = 1;
          dot.colorAlpha *= 0.92;
        }

        const desiredX = dot.originX + ambientX + repelX;
        const desiredY = dot.originY + ambientY + repelY;

        dot.vx = (dot.vx + (desiredX - dot.x) * spring) * friction;
        dot.vy = (dot.vy + (desiredY - dot.y) * spring) * friction;

        dot.x += dot.vx;
        dot.y += dot.vy;
        dot.scale += (dot.targetScale - dot.scale) * 0.12;

        const currentRadius = Math.max(0.5, (dotSize * dot.scale) / 2);

        if (dot.colorAlpha > 0.02) {
          activeDots.push({ dot, radius: currentRadius, proximity: proximityFactor });
        } else {
          ctx.moveTo(dot.x + currentRadius, dot.y);
          ctx.arc(dot.x, dot.y, currentRadius, 0, Math.PI * 2);
        }
      }

      ctx.fill();

      // Draw only the small subset of hover-activated dots individually
      for (let i = 0; i < activeDots.length; i++) {
        const { dot, radius, proximity } = activeDots[i];
        ctx.save();
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
        if (glow && proximity > 0.1) {
          ctx.shadowColor = dot.targetColor;
          ctx.shadowBlur = proximity * 10;
        }
        ctx.fillStyle = dot.targetColor;
        ctx.globalAlpha = Math.min(1, 0.45 + dot.colorAlpha * 0.55);
        ctx.fill();
        ctx.restore();
      }

      animFrameIdRef.current = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (animFrameIdRef.current === null && isVisible) {
        animFrameIdRef.current = requestAnimationFrame(render);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
        if (isVisible) {
          cachedRect = null;
          startLoop();
        } else if (animFrameIdRef.current !== null) {
          cancelAnimationFrame(animFrameIdRef.current);
          animFrameIdRef.current = null;
        }
      },
      { threshold: 0 }
    );
    observer.observe(container);

    window.addEventListener("resize", handleResize);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave);

    startLoop();

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      if (animFrameIdRef.current !== null) {
        cancelAnimationFrame(animFrameIdRef.current);
        animFrameIdRef.current = null;
      }
    };
  }, [
    dotSize,
    gap,
    hoverRadius,
    repelStrength,
    maxScale,
    glow,
    baseColor,
    accentKey,
    ambientWave,
  ]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
