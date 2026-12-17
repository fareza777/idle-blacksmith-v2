import React from "react";
import { interpolate } from "remotion";

interface ShockwaveProps {
  frame: number;
  triggerFrame: number;
  x?: number;
  y?: number;
  color?: string;
  maxRadius?: number;
}

export const Shockwave: React.FC<ShockwaveProps> = ({
  frame,
  triggerFrame,
  x = 540,
  y = 960,
  color = "#ffdd44",
  maxRadius = 600,
}) => {
  const elapsed = frame - triggerFrame;
  if (elapsed < 0 || elapsed > 25) return null;

  const progress = elapsed / 25;
  const radius = interpolate(progress, [0, 1], [10, maxRadius], {
    extrapolateRight: "clamp",
  });
  const opacity = interpolate(progress, [0, 0.2, 1], [0.9, 0.8, 0], {
    extrapolateRight: "clamp",
  });
  const borderWidth = interpolate(progress, [0, 1], [18, 2], {
    extrapolateRight: "clamp",
  });

  // Spark rays radiating out
  const sparkCount = 12;
  const sparks = Array.from({ length: sparkCount }, (_, i) => {
    const angle = (i * 2 * Math.PI) / sparkCount;
    const dist = progress * (maxRadius * 0.85);
    const sparkX = Math.cos(angle) * dist;
    const sparkY = Math.sin(angle) * dist;
    return { angle, sparkX, sparkY, key: i };
  });

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%, -50%)",
        pointerEvents: "none",
        zIndex: 25,
      }}
    >
      {/* Outer Shock Ring */}
      <div
        style={{
          width: radius * 2,
          height: radius * 2,
          borderRadius: "50%",
          border: `${borderWidth}px solid ${color}`,
          opacity,
          boxShadow: `0 0 40px ${color}, inset 0 0 30px #ff3300`,
          position: "absolute",
          left: -radius,
          top: -radius,
        }}
      />
      {/* Inner Flash Core */}
      {elapsed < 6 && (
        <div
          style={{
            position: "absolute",
            left: -80,
            top: -80,
            width: 160,
            height: 160,
            borderRadius: "50%",
            background: "radial-gradient(circle, #ffffff 10%, #ffaa00 70%, transparent 100%)",
            opacity: 1 - elapsed / 6,
            filter: "blur(4px)",
          }}
        />
      )}
      {/* Flying Spark Rays */}
      {sparks.map((s) => (
        <div
          key={s.key}
          style={{
            position: "absolute",
            left: s.sparkX,
            top: s.sparkY,
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: "#fff",
            boxShadow: "0 0 12px #ffdd00, 0 0 24px #ff3b00",
            opacity,
            transform: `scale(${1 - progress * 0.5})`,
          }}
        />
      ))}
    </div>
  );
};
