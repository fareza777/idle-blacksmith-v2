import React, { useMemo } from "react";
import { interpolate } from "remotion";

interface Particle {
  id: number;
  startX: number;
  speedY: number;
  driftX: number;
  size: number;
  color: string;
  seed: number;
  opacity: number;
}

const COLORS = [
  "#ff4500", // bright orange-red
  "#ff8c00", // dark orange
  "#ffd700", // gold
  "#fff275", // bright incandescent yellow
  "#ff3b30", // fiery red
];

export const ParticleEmbers: React.FC<{
  count?: number;
  frame: number;
  speedMultiplier?: number;
}> = ({ count = 45, frame, speedMultiplier = 1 }) => {
  const particles = useMemo<Particle[]>(() => {
    return Array.from({ length: count }, (_, i) => {
      // Deterministic pseudo-randomness based on index
      const seed1 = Math.sin(i * 997.3) * 10000;
      const seed2 = Math.cos(i * 331.7) * 10000;
      const seed3 = Math.sin(i * 547.1) * 10000;
      const seed4 = Math.cos(i * 123.9) * 10000;

      const norm1 = Math.abs(seed1 - Math.floor(seed1));
      const norm2 = Math.abs(seed2 - Math.floor(seed2));
      const norm3 = Math.abs(seed3 - Math.floor(seed3));
      const norm4 = Math.abs(seed4 - Math.floor(seed4));

      return {
        id: i,
        startX: norm1 * 1080,
        speedY: 2.2 + norm2 * 4.5,
        driftX: (norm3 - 0.5) * 80,
        size: 3 + norm4 * 8,
        color: COLORS[i % COLORS.length],
        seed: i,
        opacity: 0.6 + norm2 * 0.4,
      };
    });
  }, [count]);

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      {particles.map((p) => {
        // Compute cyclic vertical position from bottom to top (1920 to -100)
        const totalHeight = 2100;
        const rawY =
          1950 - ((frame * p.speedY * speedMultiplier + p.id * 50) % totalHeight);
        const y = rawY < -100 ? rawY + totalHeight : rawY;

        // Oscillate X with sine wave
        const wave = Math.sin(frame * 0.05 + p.seed);
        const x = p.startX + wave * p.driftX;

        // Fade in near bottom, fade out near top
        const alpha = interpolate(
          y,
          [0, 300, 1600, 1920],
          [0, p.opacity, p.opacity, 0],
          { extrapolateLeft: "clamp", extrapolateRight: "clamp" }
        );

        return (
          <div
            key={p.id}
            style={{
              position: "absolute",
              left: `${x}px`,
              top: `${y}px`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              borderRadius: "50%",
              backgroundColor: p.color,
              opacity: alpha,
              boxShadow: `0 0 ${p.size * 2}px ${p.color}, 0 0 ${
                p.size * 4
              }px #ff5500`,
              transform: `scale(${1 + Math.sin(frame * 0.1 + p.seed) * 0.25})`,
            }}
          />
        );
      })}
    </div>
  );
};
