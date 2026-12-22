"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RING_FRAMES, WEAR_FRAMES } from "@/lib/frames";
import { useStage } from "./StageContext";

/*
 * Scroll story for the Luxury ring series (after the reference "stone to signature" sites):
 * the section holds a sticky stage while the page scrolls through it.
 *   step 1  the ring turns a full 360° with the scroll (turntable frame sequence on a canvas)
 *   step 2  it rests on the front view and two callout lines draw to the halo and the band
 *   step 3  a filmed transition (Magnific) plays with the scroll: the ring lifts, turns upright and a hand
 *           slides into it, ending on the worn photograph while the stage grows to fill the panel
 * The headline rolls between steps and the dots track the step.
 * Copy uses only claims already on the site (handcrafted by artisans, certified diamonds, 18K solid gold).
 * Without JavaScript or with reduced motion the three steps are simply stacked, all visible.
 */

const STEPS = [
  { no: "01", title: "Handcrafted by artisans.", text: "Every curve of the twist band is shaped by hand, blending elegance with sophistication." },
  { no: "02", title: "Set in 18K solid gold.", text: "A halo of certified diamonds, held in 18K solid rose gold." },
  { no: "03", title: "Made to wear.", text: "The Luxury ring series, €224,10." },
];

export function RingStory() {
  const { openProduct } = useStage();
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sec = root.current;
    const cv = canvas.current;
    if (!sec || !cv || !RING_FRAMES) return;
    const params = new URLSearchParams(window.location.search);
    if (params.has("static") || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);

    const { count, width, height, path } = RING_FRAMES;
    const ctx2d = cv.getContext("2d")!;
    cv.width = width;
    cv.height = height;
    const turn: HTMLImageElement[] = [];
    const wear: HTMLImageElement[] = [];
    let shown = "";
    // phase 0: turntable frames, phase 1: ring-to-hand frames
    const state = { frame: 0, wear: 0, phase: 0 };
    const draw = () => {
      const set = state.phase ? wear : turn;
      const n = state.phase ? WEAR_FRAMES.count : count;
      const f = state.phase ? Math.min(n - 1, Math.max(0, Math.round(state.wear))) : ((Math.round(state.frame) % n) + n) % n;
      const key = `${state.phase}:${f}`;
      if (key === shown) return;
      const im = set[f];
      if (im?.complete && im.naturalWidth) {
        ctx2d.drawImage(im, 0, 0, width, height);
        shown = key;
      }
    };
    const fill = (list: HTMLImageElement[], n: number, src: (i: number) => string, phase: number) => {
      for (let i = 0; i < n; i++) {
        const im = new window.Image();
        im.decoding = "async";
        im.src = src(i);
        im.onload = () => {
          if (state.phase === phase) {
            shown = "";
            draw();
          }
          if (phase === 0 && i === 0) sec.classList.add("is-ready");
        };
        list[i] = im;
      }
    };
    const load = () => {
      if (turn.length) return;
      fill(turn, count, path, 0);
      fill(wear, WEAR_FRAMES.count, WEAR_FRAMES.path, 1);
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: "800px 0px" });
    io.observe(sec);

    sec.classList.add("rstory--live");
    const steps = [...sec.querySelectorAll<HTMLElement>("[data-step]")];
    const dots = [...sec.querySelectorAll<HTMLElement>("[data-dot]")];
    const lines = [...sec.querySelectorAll<SVGPathElement>("[data-callout-line]")];
    const notes = [...sec.querySelectorAll<HTMLElement>("[data-callout]")];
    const marks = [...sec.querySelectorAll<SVGGElement>("[data-callout-dot]")];
    const ring = sec.querySelector<HTMLElement>("[data-rstory-ring]");
    const visual = sec.querySelector<HTMLElement>(".rstory__visual");
    const cleanups: (() => void)[] = [];
    let active = -1;
    const setStep = (n: number) => {
      if (n === active) return;
      active = n;
      dots.forEach((d, i) => d.classList.toggle("is-on", i === n));
      steps.forEach((s, i) => s.classList.toggle("is-on", i === n));
    };

    const gctx = gsap.context(() => {
      lines.forEach((l) => {
        const len = l.getTotalLength();
        gsap.set(l, { strokeDasharray: len, strokeDashoffset: len, opacity: 0 });
      });
      gsap.set(steps.slice(1).map((s) => s.querySelectorAll("[data-roll]")), { yPercent: 110 });
      gsap.set(steps.slice(1).map((s) => s.querySelector("p")), { opacity: 0 });
      gsap.set(notes, { opacity: 0, y: 8 });
      gsap.set(marks, { opacity: 0, scale: 0.4, transformOrigin: "50% 50%" });

      const roll = (from: HTMLElement, to: HTMLElement, at: number, tl: gsap.core.Timeline) => {
        tl.to(from.querySelectorAll("[data-roll]"), { yPercent: -110, duration: 0.05, ease: "power2.in" }, at)
          .to(from.querySelector("p"), { opacity: 0, duration: 0.04 }, at)
          .to(to.querySelectorAll("[data-roll]"), { yPercent: 0, duration: 0.06, ease: "power3.out" }, at + 0.04)
          .to(to.querySelector("p"), { opacity: 1, duration: 0.05 }, at + 0.06);
      };

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: sec,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.5,
          onUpdate: (self) => setStep(self.progress < 0.33 ? 0 : self.progress < 0.64 ? 1 : 2),
        },
      });
      // 1 — full turn, ending exactly on the front view
      tl.to(state, { frame: count, duration: 0.32, ease: "power1.inOut", onUpdate: draw }, 0);
      roll(steps[0], steps[1], 0.3, tl);
      // 2 — callouts draw to the halo and the band
      tl.set(lines, { opacity: 1 }, 0.379)
        .to(marks, { opacity: 1, scale: 1, duration: 0.04, stagger: 0.04, ease: "back.out(2)" }, 0.37)
        .to(lines, { strokeDashoffset: 0, duration: 0.1, stagger: 0.04, ease: "power2.out" }, 0.38)
        .to(notes, { opacity: 1, y: 0, duration: 0.06, stagger: 0.04 }, 0.44)
        .to(notes, { opacity: 0, duration: 0.04 }, 0.6)
        .to(marks, { opacity: 0, scale: 0.4, duration: 0.04 }, 0.61)
        .to(lines, { strokeDashoffset: (i, el: SVGPathElement) => -el.getTotalLength(), duration: 0.06 }, 0.6);
      roll(steps[1], steps[2], 0.61, tl);
      // 3 — the filmed ring-to-hand transition scrubs with the scroll; the stage grows from the ring square
      //     to fill the whole panel and its soft edge opens out, so it ends on the full worn photograph.
      const cover = () => {
        const vis = (visual as HTMLElement).getBoundingClientRect();
        const rb = (ring as HTMLElement).getBoundingClientRect();
        const side = rb.width / ((gsap.getProperty(ring, "scale") as number) || 1);
        return (Math.max(vis.width, vis.height) / side) * 1.01;
      };
      const mask = { v: 100 };
      tl.set(lines, { opacity: 0 }, 0.635)
        .set(notes, { opacity: 0 }, 0.635)
        .set(marks, { opacity: 0 }, 0.635)
        .set(state, { phase: 1, onComplete: draw }, 0.645)
        .to(state, { wear: WEAR_FRAMES.count - 1, duration: 0.29, ease: "none", onUpdate: draw }, 0.645)
        .to(ring, { scale: cover, duration: 0.2, ease: "power2.inOut" }, 0.7)
        .fromTo(mask, { v: 100 }, { v: 340, duration: 0.16, ease: "power2.in", onUpdate: () => (ring as HTMLElement).style.setProperty("--rs-mask", `${mask.v}%`) }, 0.72)
        .to({}, { duration: 0.06 }); // short hold on the final frame before the stage releases
      // phase flips back when scrubbing up past the start of step 3
      ScrollTrigger.create({
        trigger: sec, start: "top top", end: "bottom bottom",
        onUpdate: (self) => {
          const ph = self.progress >= 0.645 ? 1 : 0;
          if (ph !== state.phase) { state.phase = ph; draw(); }
        },
      });
    }, sec);
    setStep(0);

    // keyboard: focusing the step-3 link brings the story to its final state (A2)
    const cta = sec.querySelector<HTMLElement>("[data-rstory-cta]");
    const onFocus = () => {
      const y = sec.getBoundingClientRect().bottom + window.scrollY - window.innerHeight;
      const lenis = (window as unknown as { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
      if (lenis) lenis.scrollTo(y, { immediate: true });
      else window.scrollTo(0, y);
    };
    cta?.addEventListener("focus", onFocus);

    return () => {
      io.disconnect();
      cta?.removeEventListener("focus", onFocus);
      cleanups.forEach((f) => f());
      gctx.revert();
      sec.classList.remove("rstory--live", "is-ready");
    };
  }, []);

  return (
    <section className="rstory" ref={root} aria-labelledby="rstory-title" data-section>
      <h2 id="rstory-title" className="sr-only">The Luxury ring series, from craft to wear</h2>
      <div className="rstory__stage">
        <ol className="rstory__steps">
          {STEPS.map((s, i) => (
            <li key={s.no} className="rstory__step" data-step>
              <span className="rstory__no">{s.no} / 03</span>
              <h3 className="rstory__title">
                <span className="rstory__mask"><span data-roll>{s.title}</span></span>
              </h3>
              <p className="body-lg rstory__text">{s.text}</p>
              {i === 2 && (
                <button
                  type="button"
                  className="btn btn--dark rstory__cta"
                  data-rstory-cta
                  data-magnetic
                  onClick={(e) => openProduct("luxury-ring-series", { scroll: true, returnFocus: e.currentTarget })}
                >
                  <span className="roll" data-text="View the ring"><span>View the ring</span></span>
                </button>
              )}
            </li>
          ))}
        </ol>


        <div className="rstory__visual">
          <div className="rstory__dots" aria-hidden="true">
            {STEPS.map((s) => (
              <span key={s.no} className="rstory__dot" data-dot />
            ))}
          </div>
          <div className="rstory__ringbox" data-rstory-ring>
            <div className="rstory__ring">
              <Image src="/images/products/halo-twist-ring.jpg" alt="Rose gold twist ring with a round diamond halo" fill sizes="(min-width:1024px) 50vw, 90vw" className="rstory__poster" />
              {RING_FRAMES && <canvas ref={canvas} className="rstory__canvas" aria-hidden="true" />}
            </div>
            <svg className="rstory__lines" viewBox="0 0 100 100" aria-hidden="true">
              <path data-callout-line d="M40.6 53.4 L34 44 L24 44" />
              <path data-callout-line d="M74 55.5 L78.5 64 L85 64" />
              <g data-callout-dot>
                <circle className="rstory__ring-mark" cx="40.6" cy="53.4" r="1.5" />
                <circle cx="40.6" cy="53.4" r="0.55" />
              </g>
              <g data-callout-dot>
                <circle className="rstory__ring-mark" cx="74" cy="55.5" r="1.5" />
                <circle cx="74" cy="55.5" r="0.55" />
              </g>
            </svg>
            <span className="rstory__note rstory__note--a" data-callout>Certified diamond halo</span>
            <span className="rstory__note rstory__note--b" data-callout>18K solid rose gold</span>
          </div>
          <div className="rstory__photo" data-rstory-photo>
            <Image src="/images/products/halo-twist-worn.jpg" alt="Hand wearing the rose gold twist ring with a diamond halo" fill sizes="(min-width:1024px) 62vw, 100vw" />
          </div>
        </div>
      </div>
    </section>
  );
}
