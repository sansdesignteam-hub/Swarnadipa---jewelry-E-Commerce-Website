// Frame sequence for the ring rotation (Magnific turntable clip: one full 360° turn, every 2nd frame).
export const RING_FRAMES: null | { count: number; width: number; height: number; path: (i: number) => string } = {
  count: 120,
  width: 800,
  height: 800,
  path: (i: number) => `/images/frames/ring/${String(i + 1).padStart(3, "0")}.webp`,
};
