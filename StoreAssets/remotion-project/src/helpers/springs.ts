import { spring } from "remotion";

export const bounceSpring = (frame: number, fps: number, delay = 0) => {
  return spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 10,
      mass: 0.8,
      stiffness: 180,
    },
  });
};

export const snappySpring = (frame: number, fps: number, delay = 0) => {
  return spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 14,
      mass: 0.5,
      stiffness: 220,
    },
  });
};

export const heavyImpactSpring = (frame: number, fps: number, delay = 0) => {
  return spring({
    frame: frame - delay,
    fps,
    config: {
      damping: 8,
      mass: 1.2,
      stiffness: 250,
    },
  });
};

export const getScreenShake = (frame: number, hitFrames: number[], intensity = 20) => {
  let shakeX = 0;
  let shakeY = 0;
  let shakeRotate = 0;

  for (const hit of hitFrames) {
    if (frame >= hit && frame < hit + 15) {
      const elapsed = frame - hit;
      const decay = Math.exp(-elapsed * 0.35);
      const angle = elapsed * 1.8;
      shakeX += Math.sin(angle * 7) * intensity * decay;
      shakeY += Math.cos(angle * 6) * intensity * 0.8 * decay;
      shakeRotate += Math.sin(angle * 5) * (intensity * 0.15) * decay;
    }
  }

  return { shakeX, shakeY, shakeRotate };
};
