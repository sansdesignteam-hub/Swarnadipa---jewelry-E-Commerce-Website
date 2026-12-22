"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RING_FRAMES } from "@/lib/frames";
import { useStage } from "./StageContext";

/*
 * Scroll story for the Luxury ring series (after the reference "stone to signature" sites):
 * the section holds a sticky stage while the page scrolls through it.
 *   step 1  the ring turns a full 360° with the scroll (turntable frame sequence on a canvas)
 *   step 2  it rests on the front view and two callout lines draw to the halo and the band
 *   step 3  the worn photograph opens from the centre over the ring
 * The headline rolls between steps and the dots track the step.
 * Copy uses only claims already on the site (handcrafted by artisans, certified diamonds, 18K solid gold).
 * Without JavaScript or with reduced motion the three steps are simply stacked, all visible.
 */

// Cut-out of the front turntable frame (halo-twist-ring-cut.webp, 378 × 336) inside the 800 px frame,
// and where its halo sits, as fractions. Measured from the images.
const CUT = { x: 234 / 800, y: 220 / 800, w: 378 / 800, ratio: 336 / 378, halo: { x: 126 / 378, y: 260 / 336, d: 120 / 378 } };
// Worn photograph (halo-twist-worn.jpg, 1200 × 1500): halo centre and diameter as fractions of the width/height.
const WORN = { w: 1200, h: 1500, halo: { x: 618 / 1200, y: 762 / 1500, d: 80 / 1200 } };

// Landing pose on the finger: the photographed ring sits a little smaller and turned with the hand.
const LAND = { scale: 0.74, rotate: 16 };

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
    const imgs: HTMLImageElement[] = [];
    let shown = -1;
    const draw = (i: number) => {
      const f = ((Math.round(i) % count) + count) % count;
      if (f === shown) return;
      const im = imgs[f];
      if (im?.complete && im.naturalWidth) {
        ctx2d.drawImage(im, 0, 0, width, height);
        shown = f;
      }
    };
    const state = { frame: 0 };
    const load = () => {
      if (imgs.length) return;
      for (let i = 0; i < count; i++) {
        const im = new window.Image();
        im.decoding = "async";
        im.src = path(i);
        im.onload = () => {
          if (i === Math.round(state.frame) % count) {
            shown = -1;
            draw(state.frame);
          }
          if (i === 0) sec.classList.add("is-ready");
        };
        imgs[i] = im;
      }
    };
    const io = new IntersectionObserver(([e]) => e.isIntersecting && load(), { rootMargin: "800px 0px" });
    io.observe(sec);

    sec.classList.add("rstory--live");
    const steps = [...sec.querySelectorAll<HTMLElement>("[data-step]")];
    const dots = [...sec.querySelectorAll<HTMLElement>("[data-dot]")];
    const lines = [...sec.querySelectorAll<SVGPathElement>("[data-callout-line]")];
    const notes = [...sec.querySelectorAll<HTMLElement>("[data-callout]")];
    const photo = sec.querySelector<HTMLElement>("[data-rstory-photo]");
    const ring = sec.querySelector<HTMLElement>("[data-rstory-ring]");
    const visual = sec.querySelector<HTMLElement>(".rstory__visual");
    const flyer = sec.querySelector<HTMLElement>("[data-rstory-flyer]");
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
      tl.to(state, { frame: count, duration: 0.32, ease: "power1.inOut", onUpdate: () => draw(state.frame) }, 0);
      roll(steps[0], steps[1], 0.3, tl);
      // 2 — callouts draw to the halo and the band
      tl.set(lines, { opacity: 1 }, 0.379)
        .to(lines, { strokeDashoffset: 0, duration: 0.1, stagger: 0.04, ease: "power2.out" }, 0.38)
        .to(notes, { opacity: 1, y: 0, duration: 0.06, stagger: 0.04 }, 0.44)
        .to(notes, { opacity: 0, duration: 0.04 }, 0.6)
        .to(lines, { strokeDashoffset: (i, el: SVGPathElement) => -el.getTotalLength(), duration: 0.06 }, 0.6);
      roll(steps[1], steps[2], 0.61, tl);
      // 3 — the ring lifts off the page, flies in an arc and lands on the finger in the worn photograph,
      //     which opens around the landing point; the flyer then hands over to the photo's own ring.
      const geo = () => {
        const vis = (visual as HTMLElement).getBoundingClientRect();
        const rb = (ring as HTMLElement).getBoundingClientRect();
        // start: the cut-out sits exactly where the ring is drawn in the front frame
        const sx = rb.left - vis.left + rb.width * CUT.x, sy = rb.top - vis.top + rb.height * CUT.y, sw = rb.width * CUT.w;
        // target: the halo on the finger, through object-fit: cover (centred)
        const k = Math.max(vis.width / WORN.w, vis.height / WORN.h);
        const ox = (vis.width - WORN.w * k) / 2, oy = (vis.height - WORN.h * k) / 2;
        const hx = ox + WORN.halo.x * WORN.w * k, hy = oy + WORN.halo.y * WORN.h * k;
        // the cut-out is scaled and turned around its own halo, so only the halo point has to meet
        const tw = ((WORN.halo.d * WORN.w * k) / CUT.halo.d) * LAND.scale;
        const tx = hx - CUT.halo.x * sw, ty = hy - CUT.halo.y * sw * CUT.ratio;
        return { sx, sy, sw, tx, ty, ts: tw / sw, hx: (hx / vis.width) * 100, hy: (hy / vis.height) * 100, vh: vis.height };
      };
      let g = geo();
      const fit = () => {
        g = geo();
        gsap.set(flyer, { width: g.sw });
      };
      fit();
      ScrollTrigger.addEventListener("refreshInit", fit);
      gsap.set(flyer, { x: () => g.sx, y: () => g.sy, opacity: 0, transformOrigin: `${CUT.halo.x * 100}% ${CUT.halo.y * 100}%` });
      tl.set(lines, { opacity: 0 }, 0.635)
        .set(flyer, { opacity: 1 }, 0.64)
        .set(ring, { opacity: 0 }, 0.641)
        .to(flyer, {
          keyframes: [
            { x: () => g.sx + (g.tx - g.sx) * 0.35, y: () => Math.min(g.sy, g.ty) - g.vh * 0.18, rotation: -14, scale: () => 1 + (g.ts - 1) * 0.25, filter: "drop-shadow(0px 26px 22px rgba(0,0,0,0.22))", ease: "sine.out" },
            { x: () => g.tx, y: () => g.ty, rotation: LAND.rotate, scale: () => g.ts * 1.06, filter: "drop-shadow(0px 4px 4px rgba(0,0,0,0.18))", ease: "sine.inOut" },
          ],
          duration: 0.22,
        }, 0.645)
        .fromTo(photo, { clipPath: () => `circle(0% at ${g.hx}% ${g.hy}%)` }, { clipPath: () => `circle(150% at ${g.hx}% ${g.hy}%)`, duration: 0.2, ease: "power2.in" }, 0.69)
        // settle: the band tips over the finger (flattens a little) as it seats
        .to(flyer, { scaleX: () => g.ts, scaleY: () => g.ts * 0.82, duration: 0.03, ease: "power2.out" }, 0.865)
        .to(flyer, { opacity: 0, duration: 0.06, ease: "sine.inOut" }, 0.875)
        .to({}, { duration: 0.08 }); // short hold on the final frame before the stage releases
      cleanups.push(() => ScrollTrigger.removeEventListener("refreshInit", fit));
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

        <div className="rstory__dots" aria-hidden="true">
          {STEPS.map((s) => (
            <span key={s.no} className="rstory__dot" data-dot />
          ))}
        </div>

        <div className="rstory__visual">
          <div className="rstory__ringbox" data-rstory-ring>
            <div className="rstory__ring">
              <Image src="/images/products/halo-twist-ring.jpg" alt="Rose gold twist ring with a round diamond halo" fill sizes="(min-width:1024px) 50vw, 90vw" className="rstory__poster" />
              {RING_FRAMES && <canvas ref={canvas} className="rstory__canvas" aria-hidden="true" />}
            </div>
            <svg className="rstory__lines" viewBox="0 0 100 100" aria-hidden="true">
              <path data-callout-line d="M45 58 L32 36 L16 36" />
              <path data-callout-line d="M73 49 L80 68 L90 68" />
            </svg>
            <span className="rstory__note rstory__note--a" data-callout>Certified diamond halo</span>
            <span className="rstory__note rstory__note--b" data-callout>18K solid rose gold</span>
          </div>
          <div className="rstory__photo" data-rstory-photo>
            <Image src="/images/products/halo-twist-worn.jpg" alt="Hand wearing the rose gold twist ring with a diamond halo" fill sizes="(min-width:1024px) 62vw, 100vw" />
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="rstory__flyer" data-rstory-flyer src="/images/products/halo-twist-ring-cut.webp" alt="" aria-hidden="true" width={378} height={336} />
        </div>
      </div>
    </section>
  );
}
