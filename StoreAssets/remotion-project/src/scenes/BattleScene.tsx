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
import { FloatingStatBadge } from "../components/FloatingStatBadge";
import {
  bounceSpring,
  snappySpring,
  getScreenShake,
} from "../helpers/springs";

export const BattleScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Attack impacts at frame 30, 60, 90
  const hitFrames = [30, 60, 90];
  const { shakeX, shakeY, shakeRotate } = getScreenShake(frame, hitFrames, 28);

  const titleSpring = bounceSpring(frame, fps, 0);
  const battleCardSpring = snappySpring(frame, fps, 5);

  const bossHp = interpolate(
    frame,
    [0, 30, 35, 60, 65, 90, 95],
    [100, 100, 72, 72, 42, 42, 10],
    { extrapolateRight: "clamp" }
  );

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
          src={staticFile("08_twelve_legendary_guardians.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.35) contrast(1.25) blur(3px)",
          }}
        />
      </div>

      {/* Crimson Boss Ambient Radial */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(220, 38, 38, 0.48) 0%, rgba(13, 9, 7, 0.92) 80%)",
        }}
      />

      {/* Speed lines during heavy guard break */}
      {frame >= 58 && frame <= 88 && (
        <SpeedLines frame={frame} opacity={0.65} color="#ff3366" />
      )}

      {/* Embers */}
      <ParticleEmbers frame={frame} count={55} speedMultiplier={2.0} />

      {/* Shockwaves */}
      <Shockwave frame={frame} triggerFrame={30} x={420} y={980} color="#ffaa00" maxRadius={650} />
      <Shockwave frame={frame} triggerFrame={60} x={660} y={920} color="#ff0044" maxRadius={800} />
      <Shockwave frame={frame} triggerFrame={90} x={540} y={950} color="#00ffff" maxRadius={950} />

      {/* Top Title Banner */}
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
            backgroundColor: "#dc2626",
            color: "#fff",
            padding: "8px 34px",
            borderRadius: "30px",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "26px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            boxShadow: "0 0 25px rgba(220, 38, 38, 0.95)",
            marginBottom: "14px",
            border: "2px solid #ff7777",
          }}
        >
          ⚔️ TACTICAL PARTY EXPEDITIONS
        </div>
        <h2
          style={{
            fontFamily: "'Impact', sans-serif",
            fontSize: "80px",
            color: "#fff",
            textAlign: "center",
            lineHeight: 1.1,
            textTransform: "uppercase",
            margin: 0,
            textShadow: "0 0 25px rgba(220, 38, 38, 0.9), 0 5px 15px #000",
          }}
        >
          CONQUER 6 REALMS & <br />
          <span
            style={{
              fontSize: "96px",
              background: "linear-gradient(180deg, #ffdd55 0%, #ff4400 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            12 GUARDIANS!
          </span>
        </h2>
      </div>

      {/* Main Battle Showcase Card */}
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 70,
          width: 940,
          height: 840,
          borderRadius: "36px",
          border: "4px solid rgba(220, 38, 38, 0.85)",
          overflow: "hidden",
          boxShadow: "0 30px 75px rgba(0,0,0,0.95), 0 0 55px rgba(220, 38, 38, 0.6)",
          transform: `scale(${battleCardSpring}) perspective(900px) rotateX(${
            Math.sin(frame * 0.05) * 3
          }deg) rotateY(${Math.cos(frame * 0.05) * 3}deg)`,
          zIndex: 30,
        }}
      >
        <Img
          src={staticFile("battle-0.8.0.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Dynamic Boss HP Bar */}
        <div
          style={{
            position: "absolute",
            top: 24,
            left: 24,
            right: 24,
            backgroundColor: "rgba(0, 0, 0, 0.88)",
            padding: "16px 22px",
            borderRadius: "22px",
            border: "2px solid #ef4444",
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
              fontSize: "22px",
              color: "#fff",
            }}
          >
            <span style={{ color: "#f87171" }}>👹 ANCIENT GUARDIAN BOSS</span>
            <span style={{ color: bossHp < 30 ? "#ef4444" : "#fca5a5" }}>
              HP: {Math.floor(bossHp)}% {bossHp < 30 ? "⚠️ DANGER!" : ""}
            </span>
          </div>
          <div
            style={{
              width: "100%",
              height: "24px",
              backgroundColor: "#262626",
              borderRadius: "12px",
              overflow: "hidden",
              border: "1px solid #555",
            }}
          >
            <div
              style={{
                width: `${bossHp}%`,
                height: "100%",
                background:
                  "linear-gradient(90deg, #b91c1c 0%, #ef4444 60%, #ffffff 100%)",
                boxShadow: "0 0 20px #ef4444",
                transition: "width 0.15s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
          </div>
        </div>

        {/* Card bottom info */}
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 24,
            right: 24,
            backgroundColor: "rgba(0,0,0,0.8)",
            borderRadius: "18px",
            padding: "12px 22px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            border: "1px solid rgba(255,255,255,0.25)",
          }}
        >
          <span
            style={{
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "20px",
              color: "#ffd700",
            }}
          >
            ⚔️ 6 HERO CLASSES &bull; 8 WEAPON FAMILIES
          </span>
          <span
            style={{
              backgroundColor: "#16a34a",
              color: "#fff",
              padding: "4px 14px",
              borderRadius: "10px",
              fontSize: "18px",
              fontWeight: 900,
            }}
          >
            GUARD BREAK!
          </span>
        </div>
      </div>

      {/* Floating Combat Popups */}
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={31}
        text="💥 -3,850 CRITICAL!"
        subtext="TARGET VULNERABILITY"
        x={360}
        y={820}
        variant="critical"
        scale={1.25}
      />
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={61}
        text="⚡ GUARD BREAK!"
        subtext="+35% BONUS DAMAGE"
        x={720}
        y={760}
        variant="damage"
        scale={1.3}
      />
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={91}
        text="🔥 -14,500 COMBO!"
        subtext="FROST & LIGHTNING BURST"
        x={540}
        y={920}
        variant="masterwork"
        scale={1.45}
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
            border: "2px solid #ef4444",
            borderRadius: "40px",
            padding: "16px 48px",
            display: "flex",
            alignItems: "center",
            gap: "18px",
          }}
        >
          <span style={{ fontSize: "34px" }}>🛡️</span>
          <span
            style={{
              color: "#fff",
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "28px",
              letterSpacing: "1px",
            }}
          >
            STRATEGIC FORMATIONS & COUNTER TELEGRAPHS
          </span>
        </div>
      </div>
    </div>
  );
};