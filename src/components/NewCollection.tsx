"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { Chevrons } from "./Icons";
import { useStage } from "./StageContext";
import { scrollToId } from "@/lib/scroll";
import { mailto } from "@/lib/products";

/*
 * Floating editorial gallery. Geometry in design px (1440 frame, gallery box 1440 × 1117).
 * Tiles A–F crop one necklace photograph (Figma mask groups 79:1107 and 79:1127; the second
 * group is mirrored), tile C is the Vounde earrings photo.
 */
const IMG_W = 1160;
const IMG_H = 1739.1; // necklace photo at its natural aspect, 1160 wide (the Figma fill squashes it ~20%; V4)
const G1 = { x: 333.5, y: -357, flip: false }; // pendant kept where the design places it
const G2 = { x: -54.5, y: 212, flip: true };

type Tile = { id: string; x: number; y: number; w: number; h: number; g?: typeof G1; speed: number; product?: string; label?: { name: string; price: string } };

const TILES: Tile[] = [
  { id: "a", x: 340.5, y: 0, w: 371, h: 361, g: G1, speed: -40, product: "leaf-necklace", label: { name: "Leaf Necklace", price: "€ 300" } },
  { id: "b", x: 728.5, y: 186, w: 371, h: 362, g: G1, speed: -90, product: "leaf-necklace" },
  { id: "c", x: 1116.5, y: 361, w: 356, h: 361, speed: 30, product: "vounde-earrings", label: { name: "Vounde earings", price: "€ 275" } },
  { id: "d", x: -47.5, y: 575, w: 371, h: 361, g: G2, speed: -140, product: "leaf-necklace" },
  { id: "e", x: 340.5, y: 755, w: 371, h: 362, g: G2, speed: -15, product: "leaf-necklace" },
  { id: "f", x: 728.5, y: 569, w: 371, h: 361, g: G2, speed: -70, product: "leaf-necklace" },
];

const pct = (v: number, of: number) => `${(v / of) * 100}%`;

/*
 * Desktop pointer layer (fine pointer, motion allowed):
 *  - tiles drift against the cursor by depth (their scroll speed), so the layers read as one space;
 *  - the hovered tile's photo pans toward the cursor, like leaning in to inspect the piece;
 *  - every crop of the same product stays lit while the rest of the gallery dims.
 *  - necklace crops counter their frame's drift so the shared photograph stays whole behind them;
 * Uses the CSS `translate` property so it never fights GSAP's scroll transform on the same element.
 */
function useGalleryPointer(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const g = ref.current;
    if (!g) return;
    const ok = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 1024px)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tiles = [...g.querySelectorAll<HTMLElement>("[data-gtile]")].map((el) => ({
      el,
      inner: el.querySelector<HTMLElement>("[data-gtile-inner]"),
      photo: el.querySelector<HTMLElement>(".gtile__crop img"),
      depth: 0.35 + (Math.min(Math.abs(Number(el.dataset.speed || 0)), 140) / 140) * 0.65,
      x: 0, y: 0, px: 0, py: 0, tpx: 0, tpy: 0,
    }));
    let mx = 0, my = 0, tmx = 0, tmy = 0, raf = 0, active: (typeof tiles)[number] | null = null;
    const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

    const tick = () => {
      mx = lerp(mx, tmx, 0.08);
      my = lerp(my, tmy, 0.08);
      const amp = (22 * Math.min(window.innerWidth, 1920)) / 1440;
      let moving = Math.abs(mx - tmx) + Math.abs(my - tmy) > 0.001;
      for (const t of tiles) {
        const dx = -mx * amp * t.depth, dy = -my * amp * t.depth;
        t.el.style.translate = `${dx.toFixed(2)}px ${dy.toFixed(2)}px`;
        // crops of the shared photograph cancel their frame's drift, so the picture stays whole (window effect)
        if (t.photo) t.photo.style.translate = `${(-dx).toFixed(2)}px ${(-dy).toFixed(2)}px`;
        const goX = t === active ? t.tpx : 0, goY = t === active ? t.tpy : 0;
        t.px = lerp(t.px, goX, 0.1);
        t.py = lerp(t.py, goY, 0.1);
        if (Math.abs(t.px - goX) + Math.abs(t.py - goY) > 0.002) moving = true;
        if (t.inner) t.inner.style.translate = `${(-t.px * 2.4).toFixed(3)}% ${(-t.py * 2.4).toFixed(3)}%`;
      }
      if (moving) {
        raf = requestAnimationFrame(tick);
        return;
      }
      raf = 0;
      // settled: land exactly on the target so the layout ends at the design position at rest (M5)
      if (!tmx && !tmy && !active) {
        mx = my = 0;
        for (const t of tiles) {
          t.px = t.py = 0;
          t.el.style.translate = "";
          if (t.photo) t.photo.style.translate = "";
          if (t.inner) t.inner.style.translate = "";
        }
      }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };

    const onMove = (e: PointerEvent) => {
      const r = g.getBoundingClientRect();
      tmx = ((e.clientX - r.left) / r.width) * 2 - 1;
      tmy = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (active) {
        const b = active.el.getBoundingClientRect();
        active.tpx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
        active.tpy = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1));
      }
      kick();
    };
    const setActive = (t: (typeof tiles)[number] | null) => {
      active = t;
      const product = t?.el.dataset.product;
      g.classList.toggle("has-hover", !!t);
      for (const o of tiles) o.el.classList.toggle("is-related", !!product && o.el.dataset.product === product);
      kick();
    };
    const offs = tiles.flatMap((t) => {
      const enter = () => setActive(t);
      const leave = () => { if (active === t) setActive(null); };
      t.el.addEventListener("pointerenter", enter);
      t.el.addEventListener("pointerleave", leave);
      return [() => t.el.removeEventListener("pointerenter", enter), () => t.el.removeEventListener("pointerleave", leave)];
    });
    const onLeave = () => { tmx = 0; tmy = 0; setActive(null); };

    const on = () => ok.matches && !reduce.matches;
    if (on()) {
      g.addEventListener("pointermove", onMove);
      g.addEventListener("pointerleave", onLeave);
    }
    return () => {
      cancelAnimationFrame(raf);
      g.removeEventListener("pointermove", onMove);
      g.removeEventListener("pointerleave", onLeave);
      offs.forEach((f) => f());
      g.classList.remove("has-hover");
      for (const t of tiles) {
        t.el.style.translate = "";
        t.el.classList.remove("is-related");
        if (t.photo) t.photo.style.translate = "";
        if (t.inner) t.inner.style.translate = "";
      }
    };
  }, [ref]);
}

export function NewCollection() {
  const { openProduct } = useStage();
  const galleryRef = useRef<HTMLDivElement>(null);
  useGalleryPointer(galleryRef);
  return (
    <section className="newcol" aria-labelledby="newcol-title" data-section>
      <div className="newcol__head">
        <h2 id="newcol-title" className="display-xl" data-split="words" data-split-mode="meet">
          NEW COLLECTION
        </h2>
        <p className="body-lg newcol__text" data-reveal="mask-up">
          Introducing our new jewelry collection, where elegance meets innovation. Each piece is expertly designed with exquisite materials, perfect for making a statement.
        </p>
        <a
          className="btn btn--dark"
          href="#products"
          onClick={(e) => { e.preventDefault(); scrollToId("products"); }}
          data-magnetic
          data-reveal="fade"
        >
          <span className="roll" data-text="Explore All Product"><span>Explore All Product</span></span>
        </a>
      </div>

      <div className="gallery" data-gallery ref={galleryRef}>
        {TILES.map((t) => (
          <button
            key={t.id}
            className={`gtile gtile--${t.id}`}
            style={{ left: pct(t.x, 1440), top: pct(t.y, 1117), width: pct(t.w, 1440), height: pct(t.h, 1117) }}
            data-speed={t.speed}
            data-product={t.product}
            data-gtile
            data-cursor="View Product"
            aria-label={t.label ? `${t.label.name}, ${t.label.price}. View product` : undefined}
            // detail crops repeat tile A's product: one keyboard stop per product (A2)
            tabIndex={t.label ? undefined : -1}
            aria-hidden={t.label ? undefined : true}
            onClick={(e) => openProduct(t.product!, { scroll: true, returnFocus: e.currentTarget })}
          >
            <span className="gtile__inner" data-gtile-inner>
              {t.g ? (
                <span
                  className="gtile__crop"
                  style={{
                    left: pct(t.g.x - t.x, t.w),
                    top: pct(t.g.y - t.y, t.h),
                    width: pct(IMG_W, t.w),
                    height: pct(IMG_H, t.h),
                    transform: t.g.flip ? "scaleX(-1)" : undefined,
                  }}
                >
                  <Image src="/images/campaigns/leaf-necklace.jpg" alt="" fill sizes="(min-width:1024px) 82vw, 200vw" />
                </span>
              ) : (
                <Image src="/images/products/vounde-earrings.jpg" alt="" fill sizes="(min-width:1024px) 26vw, 60vw" className="gtile__img" />
              )}
            </span>
            {t.label && (
              <>
                {t.id === "c" && <span className="panel__fade panel__fade--tile" aria-hidden="true" />}
                <span className="gtile__label">
                  <span>
                    <span className="gtile__name">{t.label.name}</span>
                    <span className="gtile__price">{t.label.price}</span>
                  </span>
                  <Chevrons size={24} />
                </span>
              </>
            )}
          </button>
        ))}
      </div>

      <div className="values" id="values" data-values>
        {[
          {
            title: "Exclusive Artistry in Each Piece",
            text: "Our new collection features handcrafted pieces by artisans, blending elegance with sophistication.",
          },
          {
            title: "Rare & Precious Materials",
            text: "Featuring certified diamonds, rare gemstones, and 18K solid gold, ensuring unmatched quality and luxury.",
          },
          {
            title: "Limited Edition Designs",
            text: "Our latest collection is available in exclusive, limited quantities, making every jewelry piece a true statement of prestige.",
          },
        ].map((v) => (
          <article className="value" key={v.title} data-value>
            <h3 className="display-md" data-split="lines">{v.title}</h3>
            <p className="body-lg">{v.text}</p>
            <a className="btn btn--outline" href={mailto(`Learn More: ${v.title}`)}>
              <span className="btn__underline">Learn More</span>
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}
