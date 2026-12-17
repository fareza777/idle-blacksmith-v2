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
import { SpeedLines } from "../components/SpeedLines";
import {
  snappySpring,
  bounceSpring,
  heavyImpactSpring,
  getScreenShake,
} from "../helpers/springs";

export const HookScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Screen shake on warning entry (frame 0) and anvil smash (frame 36)
  const { shakeX, shakeY, shakeRotate } = getScreenShake(
    frame,
    [0, 36],
    30
  );

  const warningSpring = snappySpring(frame, fps, 3);
  const mainTitleSpring = heavyImpactSpring(frame, fps, 36);
  const anvilSpring = bounceSpring(frame, fps, 38);

  const bgZoom = interpolate(frame, [0, 90], [1.05, 1.25], {
    extrapolateRight: "clamp",
  });

  // White flash on impact
  const flashOpacity = interpolate(frame, [36, 42], [0.9, 0], {
    extrapolateLeft: "clamp",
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
      {/* Background Artwork */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${bgZoom})`,
          transformOrigin: "center center",
        }}
      >
        <Img
          src={staticFile("workshop-0.8.0.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.35) contrast(1.3) blur(2px)",
          }}
        />
      </div>

      {/* Radial Forge Fire Ambient Glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 60%, rgba(255, 85, 0, 0.5) 0%, rgba(13, 9, 7, 0.88) 75%)",
          pointerEvents: "none",
        }}
      />

      {/* Speed Lines on the strike */}
      {frame >= 34 && frame <= 65 && (
        <SpeedLines frame={frame} opacity={0.7} color="#ffaa33" />
      )}

      {/* Floating Fiery Embers */}
      <ParticleEmbers frame={frame} count={60} speedMultiplier={1.8} />

      {/* Shockwaves */}
      <Shockwave
        frame={frame}
        triggerFrame={36}
        x={540}
        y={1050}
        color="#ffcc00"
        maxRadius={950}
      />
      <Shockwave
        frame={frame}
        triggerFrame={36}
        x={540}
        y={1050}
        color="#ff2200"
        maxRadius={650}
      />

      {/* Impact Flash */}
      {frame >= 36 && frame <= 44 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#ffffff",
            opacity: flashOpacity,
            pointerEvents: "none",
            zIndex: 50,
          }}
        />
      )}

      {/* Phase 1: Warning Hook (Frame 0 - 35) */}
      {frame < 42 && (
        <div
          style={{
            position: "absolute",
            top: 360,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `scale(${warningSpring})`,
            zIndex: 30,
          }}
        >
          <div
            style={{
              backgroundColor: "#ff3b30",
              color: "#ffffff",
              padding: "14px 44px",
              borderRadius: "40px",
              fontSize: "36px",
              fontFamily: "'Impact', sans-serif",
              letterSpacing: "4px",
              boxShadow: "0 0 40px rgba(255, 59, 48, 0.95)",
              border: "3px solid #ffcc00",
              marginBottom: "24px",
            }}
          >
            ⚠️ WARNING: EXTREMELY ADDICTIVE ⚠️
          </div>
          <h1
            style={{
              fontFamily: "'Impact', sans-serif",
              fontSize: "82px",
              color: "#ffffff",
              textAlign: "center",
              lineHeight: 1.1,
              textTransform: "uppercase",
              textShadow:
                "0 0 25px #000, 0 10px 35px rgba(0,0,0,0.95), 0 0 15px #ff3b30",
              margin: "0 40px",
            }}
          >
            DO NOT PLAY
            <br />
            <span style={{ color: "#ffd700" }}>THIS GAME...</span>
          </h1>
        </div>
      )}

      {/* Phase 2: Anvil Smash Reveal (Frame 36 - 90) */}
      {frame >= 36 && (
        <div
          style={{
            position: "absolute",
            top: 210,
            left: 0,
            right: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            zIndex: 35,
          }}
        >
          <div
            style={{
              transform: `scale(${mainTitleSpring})`,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <span
              style={{
                fontFamily: "'Arial Black', sans-serif",
                fontSize: "36px",
                color: "#ffaa00",
                letterSpacing: "5px",
                textTransform: "uppercase",
                textShadow: "0 4px 15px #000",
                marginBottom: "4px",
              }}
            >
              ...UNLESS YOU ARE READY TO
            </span>
            <h1
              style={{
                fontFamily: "'Impact', sans-serif",
                fontSize: "92px",
                background:
                  "linear-gradient(180deg, #ffffff 0%, #ffdd44 40%, #ff5500 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                textAlign: "center",
                lineHeight: 1.05,
                textTransform: "uppercase",
                filter:
                  "drop-shadow(0 10px 25px rgba(255, 85, 0, 0.95)) drop-shadow(0 4px 8px #000)",
                margin: 0,
              }}
            >
              FORGE GOD-TIER
              <br />
              <span
                style={{
                  fontSize: "108px",
                  background:
                    "linear-gradient(180deg, #fff7ad 0%, #ffa500 50%, #d90429 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                WEAPONS!
              </span>
            </h1>
          </div>
        </div>
      )}

      {/* Central Forged Weapon Showcase Card */}
      <div
        style={{
          position: "absolute",
          top: 740,
          left: 80,
          width: 920,
          height: 860,
          borderRadius: "36px",
          border: "4px solid rgba(255, 215, 0, 0.8)",
          overflow: "hidden",
          boxShadow:
            "0 30px 70px rgba(0, 0, 0, 0.95), 0 0 60px rgba(255, 140, 0, 0.6)",
          transform: `scale(${anvilSpring}) perspective(900px) rotateX(${
            Math.sin(frame * 0.05) * 4
          }deg) rotateY(${Math.cos(frame * 0.05) * 4}deg)`,
          zIndex: 28,
        }}
      >
        <Img
          src={staticFile("forge-0.8.0.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "contrast(1.15) brightness(1.08)",
          }}
        />

        {/* Card Overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(180deg, transparent 40%, rgba(13, 9, 7, 0.92) 100%)",
          }}
        />

        {/* Live Badges on Card */}
        <div
          style={{
            position: "absolute",
            bottom: 30,
            left: 30,
            right: 30,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div
            style={{
              background: "rgba(0, 0, 0, 0.85)",
              border: "2px solid #ffd700",
              borderRadius: "18px",
              padding: "12px 26px",
              color: "#ffd700",
              fontFamily: "'Impact', sans-serif",
              fontSize: "32px",
              letterSpacing: "2px",
            }}
          >
            🔥 ARTISAN FORGE SYSTEM
          </div>
          <div
            style={{
              background: "#ff3b30",
              borderRadius: "18px",
              padding: "12px 24px",
              color: "#fff",
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "24px",
              letterSpacing: "1px",
              boxShadow: "0 0 20px #ff3b30",
            }}
          >
            PERFECT TIMING BONUS
          </div>
        </div>
      </div>

      {/* Bottom Sub-Hook */}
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
            backgroundColor: "rgba(20, 15, 12, 0.95)",
            border: "2px solid rgba(255, 170, 0, 0.7)",
            borderRadius: "50px",
            padding: "16px 48px",
            display: "flex",
            alignItems: "center",
            gap: "18px",
            boxShadow: "0 10px 35px rgba(0,0,0,0.85)",
          }}
        >
          <span style={{ fontSize: "34px" }}>⚒️</span>
          <span
            style={{
              color: "#fff",
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "26px",
              letterSpacing: "1px",
            }}
          >
            SMELT INGOTS &rarr; FORGE GEAR &rarr; CONQUER REALMS
          </span>
        </div>
      </div>
    </div>
  );
};