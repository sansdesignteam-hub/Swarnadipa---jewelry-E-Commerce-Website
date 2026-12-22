// Frame sequence for the ring rotation (Magnific turntable clip: one full 360° turn, every 2nd frame).
export const RING_FRAMES: null | { count: number; width: number; height: number; path: (i: number) => string } = {
  count: 120,
  width: 800,
  height: 800,
  path: (i: number) => `/images/frames/ring/${String(i + 1).padStart(3, "0")}.webp`,
};

// Ring-to-hand transition (Magnific Kling 2.5, start = the turntable's front frame, end = the worn photograph), 16 fps.
export const WEAR_FRAMES = {
  count: 81,
  width: 800,
  height: 800,
  path: (i: number) => `/images/frames/wear/${String(i + 1).padStart(3, "0")}.webp`,
};
