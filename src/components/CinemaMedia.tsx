"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type VideoSrc = { mp4: string; webm?: string; mobileMp4?: string };

type Props = {
  src: string;
  alt: string;
  sizes: string;
  video?: VideoSrc;
  /** above the fold: load the poster eagerly with high priority */
  eager?: boolean;
  className?: string;
  imgClassName?: string;
  style?: React.CSSProperties;
  /** when false the video stays paused (e.g. inactive product in a selector) */
  active?: boolean;
  loop?: boolean;
};

/**
 * Poster image first (LCP-safe), then a muted inline video that only loads near the viewport,
 * plays while visible, pauses when hidden, and fades in once frames are ready (no black frame).
 * Respects prefers-reduced-motion and the global pause toggle (html.motion-paused).
 */
export function CinemaMedia({ src, alt, sizes, video, eager, className, imgClassName, style, active = true, loop = true }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!video || !wrap.current) return;
    const el = wrap.current;
    const io = new IntersectionObserver(
      ([e]) => {
        // reduced motion: never download the clips, the poster stays
        if (e.isIntersecting && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) setLoad(true);
        const v = vid.current;
        if (!v) return;
        const paused = document.documentElement.classList.contains("motion-paused");
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (e.isIntersecting && active && !paused && !reduce) v.play().catch(() => {});
        else v.pause();
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    const onToggle = () => {
      const v = vid.current;
      if (!v) return;
      if (document.documentElement.classList.contains("motion-paused") || !active) v.pause();
      else if (el.getBoundingClientRect().top < window.innerHeight && el.getBoundingClientRect().bottom > 0) v.play().catch(() => {});
    };
    window.addEventListener("motion-toggle", onToggle);
    return () => {
      io.disconnect();
      window.removeEventListener("motion-toggle", onToggle);
    };
  }, [video, active]);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (!active) v.pause();
  }, [active]);

  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 1023px)").matches;

  return (
    <div ref={wrap} className={`cinema ${className ?? ""}`} style={style}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className={imgClassName}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        preload={eager}
        quality={85}
      />
      {video && load && !(isMobile && !video.mobileMp4) && (
        <video
          ref={vid}
          className={`cinema__video ${imgClassName ?? ""}${ready ? " is-ready" : ""}`}
          muted
          playsInline
          loop={loop}
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          onPlaying={() => setReady(true)}
          onCanPlay={(e) => {
            const v = e.currentTarget;
            const paused = document.documentElement.classList.contains("motion-paused");
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (active && !paused && !reduce) v.play().catch(() => {});
          }}
        >
          {video.webm && !isMobile && <source src={video.webm} type="video/webm" />}
          <source src={isMobile && video.mobileMp4 ? video.mobileMp4 : video.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
