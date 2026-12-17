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

export const EmpireScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Screen shake on coin/upgrade surges
  const { shakeX, shakeY, shakeRotate } = getScreenShake(frame, [20, 50, 80], 20);

  const titleSpring = bounceSpring(frame, fps, 0);
  const empireCardSpring = snappySpring(frame, fps, 5);

  const currentGold = Math.floor(
    interpolate(frame, [0, 85], [15000, 3850000], {
      extrapolateRight: "clamp",
    })
  );

  const workshopLevel = Math.floor(
    interpolate(frame, [0, 80], [1, 99], {
      extrapolateRight: "clamp",
    })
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
          src={staticFile("07_restore_the_village.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "brightness(0.35) contrast(1.25) blur(3px)",
          }}
        />
      </div>

      {/* Golden Wealth Ambient Radial */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(245, 158, 11, 0.48) 0%, rgba(13, 9, 7, 0.9) 78%)",
        }}
      />

      {/* Embers / Gold Dust */}
      <ParticleEmbers frame={frame} count={65} speedMultiplier={2.4} />

      {/* Shockwaves */}
      <Shockwave frame={frame} triggerFrame={20} x={300} y={1150} color="#ffd700" maxRadius={500} />
      <Shockwave frame={frame} triggerFrame={50} x={780} y={1100} color="#ffaa00" maxRadius={600} />
      <Shockwave frame={frame} triggerFrame={80} x={540} y={980} color="#fff275" maxRadius={800} />

      {/* Top Banner Header */}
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
            backgroundColor: "#f59e0b",
            color: "#1c1917",
            padding: "8px 36px",
            borderRadius: "30px",
            fontFamily: "'Arial Black', sans-serif",
            fontSize: "26px",
            letterSpacing: "3px",
            textTransform: "uppercase",
            boxShadow: "0 0 25px rgba(245, 158, 11, 0.95)",
            marginBottom: "14px",
            border: "2px solid #fef08a",
          }}
        >
          💰 IDLE AUTOMATION & PROGRESSION
        </div>
        <h2
          style={{
            fontFamily: "'Impact', sans-serif",
            fontSize: "82px",
            color: "#fff",
            textAlign: "center",
            lineHeight: 1.1,
            textTransform: "uppercase",
            margin: 0,
            textShadow: "0 0 25px rgba(245, 158, 11, 0.9), 0 5px 15px #000",
          }}
        >
          BUILD YOUR FORGE <br />
          <span
            style={{
              fontSize: "98px",
              background: "linear-gradient(180deg, #fff 0%, #fbbf24 50%, #ea580c 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            EMPIRE & VILLAGE!
          </span>
        </h2>
      </div>

      {/* Main Village Restoration Showcase Card */}
      <div
        style={{
          position: "absolute",
          top: 600,
          left: 70,
          width: 940,
          height: 840,
          borderRadius: "36px",
          border: "4px solid rgba(245, 158, 11, 0.88)",
          overflow: "hidden",
          boxShadow: "0 30px 75px rgba(0,0,0,0.95), 0 0 55px rgba(245, 158, 11, 0.65)",
          transform: `scale(${empireCardSpring}) perspective(900px) rotateX(${
            Math.sin(frame * 0.05) * 3
          }deg) rotateY(${Math.cos(frame * 0.05) * 3}deg)`,
          zIndex: 30,
        }}
      >
        <Img
          src={staticFile("01_build_your_forge_empire.png")}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
          }}
        />

        {/* Live Rolling Gold & Stats Bar inside Card */}
        <div
          style={{
            position: "absolute",
            bottom: 24,
            left: 24,
            right: 24,
            backgroundColor: "rgba(10, 8, 6, 0.9)",
            padding: "18px 26px",
            borderRadius: "22px",
            border: "2px solid #ffd700",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "'Arial Black', sans-serif",
                fontSize: "18px",
                color: "#fde047",
                textTransform: "uppercase",
                letterSpacing: "1px",
              }}
            >
              🪙 TOTAL GOLD REVENUE
            </div>
            <div
              style={{
                fontFamily: "'Impact', sans-serif",
                fontSize: "44px",
                color: "#ffffff",
                letterSpacing: "1px",
                textShadow: "0 0 15px #f59e0b",
              }}
            >
              {currentGold.toLocaleString()}
            </div>
          </div>

          <div
            style={{
              textAlign: "right",
            }}
          >
            <div
              style={{
                fontFamily: "'Arial Black', sans-serif",
                fontSize: "18px",
                color: "#4ade80",
                textTransform: "uppercase",
                letterSpacing: "1px",
              }}
            >
              ⚡ WORKSHOP LEVEL
            </div>
            <div
              style={{
                fontFamily: "'Impact', sans-serif",
                fontSize: "44px",
                color: "#4ade80",
                letterSpacing: "1px",
              }}
            >
              LV. {workshopLevel} (MAX)
            </div>
          </div>
        </div>
      </div>

      {/* Floating Badges */}
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={21}
        text="💰 +2.5M GOLD/SEC"
        subtext="AUTO SMELTING ACTIVE"
        x={350}
        y={800}
        variant="gold"
        scale={1.25}
      />
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={51}
        text="🏛️ 6 VILLAGES RESTORED!"
        subtext="100% CITIZEN TRUST"
        x={720}
        y={740}
        variant="buff"
        scale={1.3}
      />
      <FloatingStatBadge
        frame={frame}
        fps={fps}
        delay={81}
        text="👑 MASTER GUILD RANK!"
        subtext="LEGENDARY COMMISSIONS"
        x={540}
        y={900}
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
          <span style={{ fontSize: "34px" }}>⚙️</span>
          <span
            style={{
              color: "#fff",
              fontFamily: "'Arial Black', sans-serif",
              fontSize: "28px",
              letterSpacing: "1px",
            }}
          >
            OFFLINE PRODUCTION &bull; CONSTANT EMPIRE PROGRESS
          </span>
        </div>
      </div>
    </div>
  );
};