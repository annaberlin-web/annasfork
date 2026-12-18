"use client";

import { useEffect, useRef } from "react";

/* ── Konfiguration ──────────────────────────────────────────────
   Drei Ebenen: hinten (klein, blass, langsam) → vorne (groß, weich,
   schnell). `depth` steuert, wie stark eine Ebene auf Maus und
   Scrollen reagiert. Feste Werte statt Math.random(), damit Server-
   und Client-Rendering identisch sind. */

type Cloud = {
  top: string; // vertikale Position innerhalb der Ebene
  width: string; // Breite der Wolke
  duration: number; // Sekunden für eine Durchquerung
  offset: number; // 0–1: Startpunkt im Zyklus
  variant: 0 | 1 | 2;
  opacity: number;
};

type Layer = {
  depth: number;
  blur: number;
  clouds: Cloud[];
};

const LAYERS: Layer[] = [
  {
    depth: 0.2,
    blur: 0,
    clouds: [
      { top: "8%", width: "clamp(110px, 12vw, 220px)", duration: 210, offset: 0.1, variant: 2, opacity: 0.55 },
      { top: "22%", width: "clamp(90px, 9vw, 170px)", duration: 240, offset: 0.45, variant: 0, opacity: 0.45 },
      { top: "14%", width: "clamp(120px, 13vw, 240px)", duration: 190, offset: 0.75, variant: 1, opacity: 0.5 },
      { top: "34%", width: "clamp(80px, 8vw, 150px)", duration: 260, offset: 0.92, variant: 2, opacity: 0.4 },
    ],
  },
  {
    depth: 0.55,
    blur: 0,
    clouds: [
      { top: "18%", width: "clamp(170px, 20vw, 360px)", duration: 130, offset: 0.05, variant: 0, opacity: 0.85 },
      { top: "48%", width: "clamp(150px, 17vw, 320px)", duration: 150, offset: 0.38, variant: 1, opacity: 0.8 },
      { top: "30%", width: "clamp(160px, 18vw, 340px)", duration: 140, offset: 0.68, variant: 2, opacity: 0.75 },
    ],
  },
  {
    depth: 1,
    blur: 2,
    clouds: [
      { top: "74%", width: "clamp(280px, 38vw, 680px)", duration: 85, offset: 0.15, variant: 1, opacity: 0.95 },
      { top: "82%", width: "clamp(260px, 34vw, 620px)", duration: 95, offset: 0.6, variant: 0, opacity: 0.9 },
      { top: "4%", width: "clamp(220px, 28vw, 520px)", duration: 105, offset: 0.85, variant: 2, opacity: 0.6 },
    ],
  },
];

/* Wolkenformen aus überlappenden Kreisen + flacher Unterseite */
const SHAPES: [number, number, number][][] = [
  [[40, 62, 24], [72, 48, 30], [112, 40, 36], [150, 54, 28], [178, 66, 18]],
  [[50, 64, 22], [85, 42, 34], [126, 48, 30], [158, 64, 20]],
  [[30, 68, 16], [60, 58, 22], [96, 52, 27], [132, 56, 23], [166, 62, 18], [192, 70, 12]],
];

function CloudShape({ variant }: { variant: 0 | 1 | 2 }) {
  return (
    <svg viewBox="0 0 220 100" className="block w-full h-auto overflow-visible" aria-hidden="true">
      <g fill="url(#cloud-fill)" filter="url(#cloud-soft)">
        {SHAPES[variant].map(([cx, cy, r], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} />
        ))}
        <rect x="22" y="60" width="172" height="24" rx="12" />
      </g>
    </svg>
  );
}

export default function CloudParallax() {
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;

    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let frame = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX / window.innerWidth - 0.5;
      targetY = e.clientY / window.innerHeight - 0.5;
    };

    const tick = () => {
      // weiches Nachziehen statt harter Sprünge
      x += (targetX - x) * 0.05;
      y += (targetY - y) * 0.05;
      const scroll = window.scrollY;

      layerRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = LAYERS[i].depth;
        const dx = -x * d * 70;
        const dy = -y * d * 35 - scroll * d * 0.45;
        el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      });

      frame = requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    frame = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="cloud-sky" aria-hidden="true">
      {/* gemeinsame SVG-Definitionen für alle Wolken */}
      <svg width="0" height="0" className="absolute">
        <defs>
          <linearGradient id="cloud-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="55%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#dce6f2" />
          </linearGradient>
          <filter id="cloud-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.6" />
          </filter>
        </defs>
      </svg>

      <div className="cloud-sun" />

      {LAYERS.map((layer, i) => (
        <div
          key={i}
          ref={(el) => {
            layerRefs.current[i] = el;
          }}
          className="cloud-layer"
          style={{ filter: layer.blur ? `blur(${layer.blur}px)` : undefined }}
        >
          {layer.clouds.map((cloud, j) => (
            <div
              key={j}
              className="cloud"
              style={{
                ["--cloud-rest" as string]: `${(cloud.offset * 90).toFixed(0)}vw`,
                top: cloud.top,
                width: cloud.width,
                opacity: cloud.opacity,
                animationDuration: `${cloud.duration}s`,
                animationDelay: `${-cloud.duration * cloud.offset}s`,
              }}
            >
              <CloudShape variant={cloud.variant} />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
