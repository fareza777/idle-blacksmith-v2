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
  bounceSpring,
  snappySpring,
  heavyImpactSpring,
  getScreenShake,
} from "../helpers/springs";

export const CtaScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const { shakeX, shakeY, shakeRotate } = getScreenShake(frame, [10], 25);

  const iconSpring = heavyImpactSpring(frame, fps, 5);
  const titleSpring = bounceSpring(frame, fps, 12);
  const buttonSpring = snappySpring(frame, fps, 22);

  const pulse = 1 + Math.sin(frame * 0.25) * 0.05;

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
          src={staticFile("feature_graphic_1024x500.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.28) contrast(1.25) blur(4px)",
          }}
        />
      </div>

      {/* Fiery Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 45%, rgba(255, 85, 0, 0.5) 0%, rgba(13, 9, 7, 0.95) 80%)",
        }}
      />

      {/* Speed lines */}
      <SpeedLines frame={frame} opacity={0.45} color="#ffbb44" />

      {/* Floating Embers */}
      <ParticleEmbers frame={frame} count={70} speedMultiplier={2.3} />

      {/* Shockwaves */}
      <Shockwave frame={frame} triggerFrame={10} x={540} y={650} color="#ffdd44" maxRadius={850} />
      <Shockwave frame={frame} triggerFrame={10} x={540} y={650} color="#ff3b30" maxRadius={600} />

      {/* Top Hook Banner */}
      <div
        style={{
          position: "absolute",
          top: 220,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          zIndex: 35,
        }}
      >
        <div
          style={{
            backgroundColor: "#ff3b30",
            color: "#ffffff",
            padding: "12px 44px",
            borderRadius: "30px",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "28px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            boxShadow: "0 0 35px rgba(255, 59, 48, 0.95)",
            border: "2px solid #ffcc00",
          }}
        >
          ⚔️ START YOUR FORGE ODYSSEY! ⚔️
        </div>
      </div>

      {/* Center Game Icon */}
      <div
        style={{
          position: "absolute",
          top: 360,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          transform: `scale(${iconSpring})`,
          zIndex: 32,
        }}
      >
        <div
          style={{
            position: "relative",
            width: 380,
            height: 380,
            borderRadius: "70px",
            boxShadow:
              "0 25px 60px rgba(0,0,0,0.95), 0 0 65px rgba(255,140,0,0.9), inset 0 0 15px rgba(255,255,255,0.4)",
            border: "6px solid #ffd700",
            overflow: "hidden",
          }}
        >
          <Img
            src={staticFile("app_icon_512.png")}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </div>
      </div>

      {/* Game Title */}
      <div
        style={{
          position: "absolute",
          top: 800,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${titleSpring})`,
          zIndex: 35,
        }}
      >
        <h1
          style={{
            fontFamily: "'Impact', sans-serif",
            fontSize: "92px",
            background: "linear-gradient(180deg, #ffffff 0%, #ffd700 50%, #ff5500 100%)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            textAlign: "center",
            lineHeight: 1.05,
            letterSpacing: "2px",
            margin: 0,
            filter: "drop-shadow(0 10px 25px rgba(255, 85, 0, 0.85)) drop-shadow(0 4px 6px #000)",
          }}
        >
          IDLE BLACKSMITH
        </h1>
        <span
          style={{
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "36px",
            color: "#ffc078",
            letterSpacing: "8px",
            textTransform: "uppercase",
            textShadow: "0 4px 12px rgba(0,0,0,0.9)",
            marginTop: "6px",
          }}
        >
          EMBER & OAK
        </span>
        <div
          style={{
            marginTop: "16px",
            color: "#ffffff",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "26px",
            letterSpacing: "2px",
            textTransform: "uppercase",
            opacity: 0.9,
          }}
        >
          HAND-DRAWN &bull; ARTISAN CRAFT &bull; TACTICAL EXPEDITIONS
        </div>
      </div>

      {/* Massive CTA Button */}
      <div
        style={{
          position: "absolute",
          top: 1150,
          left: 0,
          right: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          transform: `scale(${buttonSpring * pulse})`,
          zIndex: 40,
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #ff3b30 0%, #ff9500 50%, #ffd60a 100%)",
            padding: "24px 76px",
            borderRadius: "60px",
            boxShadow:
              "0 20px 55px rgba(255, 59, 48, 0.95), 0 0 40px rgba(255, 214, 10, 0.85)",
            border: "4px solid #ffffff",
            display: "flex",
            alignItems: "center",
            gap: "20px",
            cursor: "pointer",
          }}
        >
          <span style={{ fontSize: "48px" }}>🔥</span>
          <span
            style={{
              fontFamily: "'Impact', sans-serif",
              fontSize: "58px",
              color: "#ffffff",
              letterSpacing: "3px",
              textTransform: "uppercase",
              textShadow: "0 4px 15px rgba(0,0,0,0.7)",
            }}
          >
            PLAY FOR FREE!
          </span>
        </div>

        <div
          style={{
            marginTop: "24px",
            display: "flex",
            alignItems: "center",
            gap: "14px",
            backgroundColor: "rgba(0,0,0,0.85)",
            padding: "10px 34px",
            borderRadius: "30px",
            border: "2px solid #ffd700",
          }}
        >
          <span style={{ fontSize: "28px" }}>🔗</span>
          <span
            style={{
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "24px",
              color: "#ffd700",
              letterSpacing: "1px",
            }}
          >
            LINK IN BIO &bull; START FORGING TODAY!
          </span>
        </div>
      </div>

      {/* Platforms */}
      <div
        style={{
          position: "absolute",
          bottom: 120,
          left: 0,
          right: 0,
          display: "flex",
          justifyContent: "center",
          gap: "24px",
          zIndex: 35,
        }}
      >
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "20px",
            padding: "12px 32px",
            color: "#fff",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "22px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span>💻</span> PC / STEAM
        </div>
        <div
          style={{
            backgroundColor: "rgba(255,255,255,0.12)",
            backdropFilter: "blur(10px)",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "20px",
            padding: "12px 32px",
            color: "#fff",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "22px",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <span>📱</span> ANDROID
        </div>
      </div>
    </div>
  );
};