"use client";

import Image from "next/image";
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

export function NewCollection() {
  const { openProduct } = useStage();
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

      <div className="gallery" data-gallery>
        {TILES.map((t) => (
          <button
            key={t.id}
            className={`gtile gtile--${t.id}`}
            style={{ left: pct(t.x, 1440), top: pct(t.y, 1117), width: pct(t.w, 1440), height: pct(t.h, 1117) }}
            data-speed={t.speed}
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
