import React from "react";
import { Sequence, Audio, staticFile } from "remotion";
import { HookScene } from "./scenes/HookScene";
import { CraftScene } from "./scenes/CraftScene";
import { BattleScene } from "./scenes/BattleScene";
import { EmpireScene } from "./scenes/EmpireScene";
import { CtaScene } from "./scenes/CtaScene";

export const MainVideo: React.FC = () => {
  return (
    <div
      style={{
        position: "relative",
        width: 1080,
        height: 1920,
        backgroundColor: "#0d0907",
      }}
    >
      {/* =========================================================================
          BACKGROUND SOUNDTRACK (Epic High-Energy Boss Music, Normalized & Boosted)
         ========================================================================= */}
      <Audio
        src={staticFile("audio/boss-boosted.wav")}
        volume={0.85}
        startFrom={0}
      />

      {/* =========================================================================
          MASTER SOUND EFFECTS TIMELINE (Guaranteed Playback via Static Sequences)
         ========================================================================= */}
      {/* 1. Hook Entrance Anvil Smash (Frame 36) */}
      <Sequence from={36} durationInFrames={30}>
        <Audio src={staticFile("audio/forge_boosted.wav")} volume={1.3} />
      </Sequence>
      <Sequence from={36} durationInFrames={30}>
        <Audio src={staticFile("audio/impact_iron0_boosted.wav")} volume={1.2} />
      </Sequence>

      {/* 2. Crafting Hammer Strikes (Frames 115, 145, 175) */}
      <Sequence from={115} durationInFrames={25}>
        <Audio src={staticFile("audio/forge_boosted.wav")} volume={1.3} />
      </Sequence>
      <Sequence from={145} durationInFrames={25}>
        <Audio src={staticFile("audio/forge_boosted.wav")} volume={1.4} />
      </Sequence>
      <Sequence from={175} durationInFrames={30}>
        <Audio src={staticFile("audio/forge_boosted.wav")} volume={1.5} />
      </Sequence>
      <Sequence from={175} durationInFrames={30}>
        <Audio src={staticFile("audio/impact_iron0_boosted.wav")} volume={1.3} />
      </Sequence>

      {/* 3. Battle Combat Strikes (Frames 230, 260, 290) */}
      <Sequence from={230} durationInFrames={30}>
        <Audio src={staticFile("audio/impact_iron1_boosted.wav")} volume={1.4} />
      </Sequence>
      <Sequence from={260} durationInFrames={30}>
        <Audio src={staticFile("audio/impact_stone1_boosted.wav")} volume={1.4} />
      </Sequence>
      <Sequence from={290} durationInFrames={30}>
        <Audio src={staticFile("audio/impact_crystal0_boosted.wav")} volume={1.5} />
      </Sequence>

      {/* 4. Idle Gold Rush Coin Surges (Frames 330, 350, 370, 390) */}
      <Sequence from={330} durationInFrames={20}>
        <Audio src={staticFile("audio/coin_boosted.wav")} volume={1.4} />
      </Sequence>
      <Sequence from={350} durationInFrames={20}>
        <Audio src={staticFile("audio/coin_boosted.wav")} volume={1.4} />
      </Sequence>
      <Sequence from={370} durationInFrames={20}>
        <Audio src={staticFile("audio/coin_boosted.wav")} volume={1.5} />
      </Sequence>
      <Sequence from={390} durationInFrames={20}>
        <Audio src={staticFile("audio/coin_boosted.wav")} volume={1.6} />
      </Sequence>

      {/* 5. CTA Final Slam (Frames 420, 432) */}
      <Sequence from={420} durationInFrames={30}>
        <Audio src={staticFile("audio/forge_boosted.wav")} volume={1.5} />
      </Sequence>
      <Sequence from={432} durationInFrames={30}>
        <Audio src={staticFile("audio/coin_boosted.wav")} volume={1.4} />
      </Sequence>

      {/* =========================================================================
          SCENE VISUALS
         ========================================================================= */}
      {/* Scene 1: The Irresistible Hook (0 - 90 frames / 3.0s) */}
      <Sequence from={0} durationInFrames={90} name="Hook">
        <HookScene />
      </Sequence>

      {/* Scene 2: Artisan Forge & Masterwork Crafting (90 - 200 frames / 3.67s) */}
      <Sequence from={90} durationInFrames={110} name="ArtisanCraft">
        <CraftScene />
      </Sequence>

      {/* Scene 3: Party Combat & 12 Guardians Boss Battle (200 - 310 frames / 3.67s) */}
      <Sequence from={200} durationInFrames={110} name="TacticalBattle">
        <BattleScene />
      </Sequence>

      {/* Scene 4: Village Restoration & Idle Empire (310 - 410 frames / 3.33s) */}
      <Sequence from={310} durationInFrames={100} name="IdleEmpire">
        <EmpireScene />
      </Sequence>

      {/* Scene 5: Climax & High-Energy Call to Action (410 - 510 frames / 3.33s) */}
      <Sequence from={410} durationInFrames={100} name="CallToAction">
        <CtaScene />
      </Sequence>
    </div>
  );
};