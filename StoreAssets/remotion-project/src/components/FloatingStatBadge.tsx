import React from "react";
import { interpolate } from "remotion";
import { bounceSpring } from "../helpers/springs";

interface StatBadgeProps {
  frame: number;
  fps: number;
  delay: number;
  text: string;
  subtext?: string;
  x: number;
  y: number;
  variant?: "damage" | "critical" | "masterwork" | "buff" | "gold";
  scale?: number;
}

export const FloatingStatBadge: React.FC<StatBadgeProps> = ({
  frame,
  fps,
  delay,
  text,
  subtext,
  x,
  y,
  variant = "critical",
  scale = 1,
}) => {
  if (frame < delay) return null;

  const sp = bounceSpring(frame, fps, delay);
  const elapsed = frame - delay;

  // Float upward as time passes
  const floatY = interpolate(elapsed, [0, 60], [0, -70], {
    extrapolateRight: "clamp",
  });
  // Fade out towards the end of lifespan
  const opacity = interpolate(elapsed, [0, 45, 65], [1, 1, 0], {
    extrapolateRight: "clamp",
  });

  const getStyle = () => {
    switch (variant) {
      case "critical":
        return {
          bg: "linear-gradient(135deg, #ff3b30 0%, #ff9500 100%)",
          border: "#ffd60a",
          glow: "0 0 25px rgba(255, 149, 0, 0.8)",
          textColor: "#ffffff",
        };
      case "masterwork":
        return {
          bg: "linear-gradient(135deg, #8a2be2 0%, #ff007f 100%)",
          border: "#ffdd00",
          glow: "0 0 35px rgba(255, 0, 128, 0.9)",
          textColor: "#ffffff",
        };
      case "buff":
        return {
          bg: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
          border: "#6ee7b7",
          glow: "0 0 25px rgba(16, 185, 129, 0.8)",
          textColor: "#ffffff",
        };
      case "gold":
        return {
          bg: "linear-gradient(135deg, #b45309 0%, #f59e0b 50%, #fbbf24 100%)",
          border: "#fef08a",
          glow: "0 0 30px rgba(245, 158, 11, 0.85)",
          textColor: "#1c1917",
        };
      case "damage":
      default:
        return {
          bg: "linear-gradient(135deg, #991b1b 0%, #dc2626 100%)",
          border: "#f87171",
          glow: "0 0 20px rgba(220, 38, 38, 0.8)",
          textColor: "#ffffff",
        };
    }
  };

  const style = getStyle();

  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y + floatY,
        transform: `translate(-50%, -50%) scale(${sp * scale}) rotate(${
          Math.sin(delay) * 6
        }deg)`,
        opacity,
        zIndex: 40,
        pointerEvents: "none",
        background: style.bg,
        border: `3px solid ${style.border}`,
        borderRadius: "18px",
        padding: "10px 22px",
        boxShadow: style.glow,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        filter: "drop-shadow(0 10px 15px rgba(0,0,0,0.6))",
      }}
    >
      <span
        style={{
          fontFamily: "'Impact', 'Montserrat', sans-serif",
          fontSize: "36px",
          fontWeight: 900,
          color: style.textColor,
          letterSpacing: "1px",
          textShadow: "0 2px 8px rgba(0,0,0,0.8)",
          whiteSpace: "nowrap",
        }}
      >
        {text}
      </span>
      {subtext && (
        <span
          style={{
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "18px",
            color: "#fff",
            textTransform: "uppercase",
            letterSpacing: "2px",
            opacity: 0.9,
          }}
        >
          {subtext}
        </span>
      )}
    </div>
  );
};
