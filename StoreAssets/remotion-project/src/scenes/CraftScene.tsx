import React from "react";
import {
  interpolate,
  staticFile,
  Img,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { ParticleEmbers } from "../components/ParticleEmbers";
import { Shockwave } from "../components/Shockwave";
import { FloatingStatBadge } from "../components/FloatingStatBadge";
import {
  bounceSpring,
  snappySpring,
  getScreenShake,
} from "../helpers/springs";

export const CraftScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Hammer strikes at frame 25, 55, 85
  const hitFrames = [25, 55, 85];
  const { shakeX, shakeY, shakeRotate } = getScreenShake(frame, hitFrames, 26);

  const cardSpring = snappySpring(frame, fps, 0);
  const titleSpring = bounceSpring(frame, fps, 5);

  const heatPercent = interpolate(frame, [0, 85], [30, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        backgroundColor: "#0d0907",
        overflow: "hidden",
        transform: `translate(${shakeX}px, ${shakeY}px) rotate(${shakeRotate}deg)`,
      }}
    >
      {/* Background Graphic */}
      <div
        style={{
          position: "absolute",
          inset: 0,
        }}
      >
        <Img
          src={staticFile("01_build_your_forge_empire.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.3) contrast(1.25) blur(3px)",
          }}
        />
      </div>

      {/* Radial Forge Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(circle at 50% 50%, rgba(255, ${
            100 + Math.sin(frame * 0.2) * 40
          }, 0, 0.48) 0%, rgba(13, 9, 7, 0.9) 78%)`,
        }}
      />

      {/* Embers */}
      <ParticleEmbers frame={frame} count={60} speedMultiplier={2.2} />

      {/* Shockwaves on strikes */}
      <Shockwave frame={frame} triggerFrame={25} x={540} y={1050} color="#ff9900" maxRadius={550} />
      <Shockwave frame={frame} triggerFrame={55} x={540} y={1050} color="#ffcc00" maxRadius={700} />
      <Shockwave frame={frame} triggerFrame={85} x={540} y={1050} color="#ff0055" maxRadius={900} />

      {/* Top Banner & Header */}
      <div
        style={{
          position: "absolute",
          top: 170,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${titleSpring})`,
          zIndex: 35,
        }}
      >
        <div
          style={{
            backgroundColor: "#ffd700",
            color: "#1c1917",
            padding: "8px 34px",
            borderRadius: "30px",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "26px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            boxShadow: "0 0 25px rgba(255, 215, 0, 0.85)",
            marginBottom: "16px",
          }}
        >
          108 RECIPES & EQUIPMENT PATTERNS
        </div>
        <h2
          style={{
            fontFamily: "'Impact', sans-serif",
            fontSize: "82px",
            color: "#fff",
            textTransform: "uppercase",
            textAlign: "center",
            lineHeight: 1.1,
            margin: 0,
            textShadow: "0 0 25px rgba(255, 120, 0, 0.85), 0 6px 15px #000",
          }}
        >
          FORGE MASTERWORK <br />
          <span
            style={{
              fontSize: "98px",
              background: "linear-gradient(180deg, #fff 0%, #ffd700 50%, #ff5500 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            GOD-TIER GEAR!
          </span>
        </h2>
      </div>

      {/* Main Crafting Showcase Card */}
      <div
        style={{
          position: "absolute",
          top: 610,
          left: 70,
          width: 940,
          height: 840,
          borderRadius: "36px",
          border: "4px solid rgba(255, 200, 50, 0.85)",
          overflow: "hidden",
          boxShadow: "0 30px 75px rgba(0,0,0,0.95), 0 0 65px rgba(255,100,0,0.65)",
          transform: `scale(${cardSpring}) perspective(1000px) rotateX(${
            Math.sin(frame * 0.04) * 3
          }deg) rotateY(${Math.cos(frame * 0.04) * 3}deg)`,
          zIndex: 30,
        }}
      >
        <Img
          src={staticFile("creation-0.8.0.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Dynamic Anvil Heat Gauge */}
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 24,
            right: 24,
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            padding: "16px 22px",
            borderRadius: "22px",
            border: "2px solid #ff7700",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "20px",
              color: "#ffdd44",
            }}
          >
            <span>🔥 FORGE HEAT LEVEL</span>
            <span style={{ color: heatPercent > 80 ? "#ff3b30" : "#ffdd44" }}>
              {Math.floor(heatPercent)}% {heatPercent > 80 ? "(OVERHEAT BONUS!)" : ""}
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: "22px",
              backgroundColor: "#222",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #444",
            }}
          >
            <div
              style={{
                width: `${heatPercent}%`,
                height: "100%",
                background:
                  "linear-gradient(90deg, #ff9900 0%, #ff3300 70%, #ffffff 100%)",
                boxShadow: "0 0 20px #ff3300",
                transition: "width 0.1s ease",
              }}
            />
          </div>
        </div>
      </div>

      {/* Floating RPG Stat Badges on Strikes */}
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={26}
        text="+450 ATK [Runic Edge]"
        subtext="SHAPING ACCURACY"
        x={330}
        y={740}
        variant="buff"
        scale={1.15}
      />
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={56}
        text="+1,200 FLAME BURST"
        subtext="QUENCH INFUSION"
        x={750}
        y={690}
        variant="critical"
        scale={1.25}
      />
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={86}
        text="👑 MASTERWORK TIER!"
        subtext="+2,850 ATK | 100% CRIT CHANCE"
        x={540}
        y={880}
        variant="masterwork"
        scale={1.4}
      />

      {/* Bottom Sub-info */}
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 35,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(15, 10, 8, 0.95)",
            border: "2px solid #ffd700",
            borderRadius: "40px",
            padding: "16px 48px",
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <span style={{ fontSize: "36px" }}>⚒️</span>
          <span
            style={{
              color: "#fff",
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "28px",
              letterSpacing: "1px",
            }}
          >
            ALLOY &bull; SHAPING &bull; QUENCH &bull; RUNIC AFFINITY
          </span>
        </div>
      </div>
    </div>
  );
};