// Frame sequence for the ring rotation (Magnific clip, first 1.6 s: front view to three-quarter view).
export const RING_FRAMES: null | { count: number; width: number; height: number; path: (i: number) => string } = {
  count: 39,
  width: 900,
  height: 900,
  path: (i: number) => `/images/frames/ring/${String(i + 1).padStart(3, "0")}.webp`,
};
