import React from "react";

export const SpeedLines: React.FC<{
  frame: number;
  opacity?: number;
  color?: string;
}> = ({ frame, opacity = 0.35, color = "#ffeedd" }) => {
  const lineCount = 36;
  const lines = Array.from({ length: lineCount }, (_, i) => {
    const angle = (i * 360) / lineCount + ((frame * 3) % 15);
    const rad = (angle * Math.PI) / 180;
    const length = 400 + Math.sin(frame * 0.4 + i) * 150;
    const startDist = 550;
    const x1 = 540 + Math.cos(rad) * startDist;
    const y1 = 960 + Math.sin(rad) * startDist;
    const x2 = 540 + Math.cos(rad) * (startDist + length);
    const y2 = 960 + Math.sin(rad) * (startDist + length);
    return { x1, y1, x2, y2, id: i };
  });

  return (
    <svg
      style={{
        position: "absolute",
        inset: 0,
        width: 1080,
        height: 1920,
        pointerEvents: "none",
        zIndex: 15,
        opacity,
      }}
    >
      {lines.map((l) => (
        <line
          key={l.id}
          x1={l.x1}
          y1={l.y1}
          x2={l.x2}
          y2={l.y2}
          stroke={color}
          strokeWidth={4 + (l.id % 4) * 2}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};
