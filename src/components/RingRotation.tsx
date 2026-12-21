"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { RING_FRAMES } from "@/lib/frames";

/**
 * Luxury jewelry set panel: a static product poster that turns a full 360° on hover (desktop)
 * or while it is in view (touch). Uses a pre-rendered turntable frame sequence drawn on a canvas;
 * on leave it completes the turn and rests on the front view.
 */
export function RingRotation() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const holder = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!RING_FRAMES || !canvas.current || !holder.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = canvas.current;
    const ctx = cv.getContext("2d")!;
    const { count, path, width, height } = RING_FRAMES;
    const imgs: HTMLImageElement[] = [];
    let loaded = 0;
    let current = 0;
    let raf = 0;
    cv.width = width;
    cv.height = height;

    const draw = (i: number) => {
      const im = imgs[i];
      if (im?.complete && im.naturalWidth) ctx.drawImage(im, 0, 0, width, height);
    };
    // Full 360° turntable at ~24 fps (5 s per turn). While active it keeps spinning;
    // on release it finishes the turn and settles on the front view (frame 0).
    let spinning = false;
    let last = 0;
    const tick = (now: number) => {
      if (!spinning && current === 0) {
        raf = 0;
        return;
      }
      if (now - last >= 41) {
        last = now;
        current = (current + 1) % count;
        draw(current);
      }
      raf = requestAnimationFrame(tick);
    };
    const go = (on: boolean) => {
      spinning = on;
      if (loaded < count) return;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const startLoading = () => {
      for (let i = 0; i < count; i++) {
        const im = new window.Image();
        im.decoding = "async";
        im.src = path(i);
        im.onload = () => {
          loaded++;
          if (i === 0) draw(0);
          if (loaded === count) {
            holder.current?.classList.add("is-ready");
            if (spinning) go(true);
          }
        };
        imgs[i] = im;
      }
    };

    const panel = holder.current.closest("[data-panel]") as HTMLElement | null;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const enter = () => go(true);
    const leave = () => go(false);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !imgs.length) startLoading();
        if (!fine) go(e.intersectionRatio > 0.6);
      },
      { rootMargin: "400px 0px", threshold: [0, 0.6] },
    );
    io.observe(holder.current);
    if (fine && panel) {
      panel.addEventListener("pointerenter", enter);
      panel.addEventListener("pointerleave", leave);
      panel.addEventListener("focusin", enter);
      panel.addEventListener("focusout", leave);
    }
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      panel?.removeEventListener("pointerenter", enter);
      panel?.removeEventListener("pointerleave", leave);
      panel?.removeEventListener("focusin", enter);
      panel?.removeEventListener("focusout", leave);
    };
  }, []);

  return (
    <div className="ring-rot" ref={holder}>
      <div className="ring-rot__poster">
        <Image
          src="/images/products/halo-twist-ring.jpg"
          alt="Rose gold twist ring with a round diamond halo"
          fill
          sizes="(min-width:1024px) 58vw, 100vw"
          className="panel__img panel__img--ring"
        />
      </div>
      {RING_FRAMES && <canvas ref={canvas} className="ring-rot__canvas panel__img--ring" aria-hidden="true" />}
    </div>
  );
}
