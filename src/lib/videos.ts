import type { VideoSrc } from "@/components/CinemaMedia";

// Cinematic clips generated in Magnific (Kling 2.5) from the original design photos.
// A clip is listed here only once its file exists in /public/videos.
// Each poster image in the components is the clip's first frame, so the fade-in never jumps.
// mobile: false → the clip plays on desktop only (its crop can't match the mobile poster)
const clip = (name: string, mobile = true): VideoSrc => ({
  mp4: `/videos/desktop/${name}.mp4`,
  webm: `/videos/desktop/${name}.webm`,
  ...(mobile ? { mobileMp4: `/videos/mobile/${name}.mp4` } : {}),
});

export const VIDEOS: Partial<
  Record<"hero" | "lifestyle" | "ring" | "earrings" | "seasonalMain" | "seasonalSilver" | "seasonalDiamond" | "footerHand", VideoSrc>
> = {
  hero: clip("hero", false),
  earrings: clip("earrings"),
  seasonalMain: clip("seasonal-main"),
  seasonalSilver: clip("seasonal-silver"),
  seasonalDiamond: clip("seasonal-diamond"),
};
