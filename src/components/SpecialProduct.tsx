"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRightLg, Chevrons } from "./Icons";
import { useStage } from "./StageContext";
import { CATEGORIES, getProduct, mailto, productsIn, type Product } from "@/lib/products";
import { CinemaMedia } from "./CinemaMedia";
import { VIDEOS } from "@/lib/videos";
import { Glint } from "./Lifestyle";
import { scrollToId } from "@/lib/scroll";

const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function ProductCard({ p, index, active }: { p: Product; index: number; active: boolean }) {
  const { openProduct } = useStage();
  const img = p.images[0];
  return (
    <li className={`pcard pcard--n${index}`} data-pcard>
      <button
        className={`pcard__btn${active ? " is-active" : ""}`}
        aria-pressed={active}
        data-cursor={active ? "Viewing" : "Quick View"}
        onClick={(e) => openProduct(p.id, { returnFocus: e.currentTarget })}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
          e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
        }}
      >
        <span className="pcard__media" data-pcard-media>
          <Image
            src={img.src}
            alt={img.alt}
            fill
            sizes="(min-width:1024px) 22vw, 46vw"
            style={{ objectPosition: img.position }}
            className={p.id === "luxury-ring-series" ? "pcard__img pcard__img--wide" : "pcard__img"}
          />
          {p.images[1] && (
            <Image src={p.images[1].src} alt="" fill sizes="(min-width:1024px) 22vw, 46vw" className="pcard__img pcard__img--alt" style={{ objectPosition: p.images[1].position }} />
          )}
        </span>
        <span className="pcard__spot" aria-hidden="true" />
        <span className="pcard__label" data-pcard-label>
          <span>
            <span className="pcard__name">{p.name}</span>
            <span className="pcard__price">{p.price}</span>
          </span>
          <span className="pcard__arrow" aria-hidden="true">
            <Chevrons size={20} />
          </span>
        </span>
        <span className="pcard__view" aria-hidden="true">{active ? "Viewing" : "Quick View"}</span>
      </button>
    </li>
  );
}

function StageDetail({ p }: { p: Product }) {
  const { closeProduct, returnFocus } = useStage();
  const [img, setImg] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setImg(0), [p.id]);
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, [p.id]);
  const close = () => {
    closeProduct();
    returnFocus?.focus({ preventScroll: true });
  };
  return (
    <div
      className="stage-detail"
      role="region"
      aria-label={`${p.name} details`}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
        if (p.images.length > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
          setImg((i) => (i + (e.key === "ArrowRight" ? 1 : p.images.length - 1)) % p.images.length);
        }
      }}
    >
      {p.images.map((im, i) => (
        <div key={im.src + i} className={`stage-detail__img${i === img ? " is-on" : ""}`} aria-hidden={i !== img}>
          <Image src={im.src} alt={im.alt} fill sizes="(min-width:1024px) 50vw, 100vw" style={{ objectPosition: im.position }} />
        </div>
      ))}
      <span className="panel__fade panel__fade--dark" aria-hidden="true" />
      <button ref={closeRef} className="stage-detail__close" onClick={close} aria-label={`Close ${p.name} and return to the campaign`}>
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.5" /></svg>
      </button>
      {p.images.length > 1 && (
        <div className="stage-detail__thumbs" role="group" aria-label="Product images">
          {p.images.map((im, i) => (
            <button key={im.src} aria-label={`Image ${i + 1} of ${p.images.length}`} aria-pressed={i === img} onClick={() => setImg(i)} className={i === img ? "is-on" : ""}>
              <Image src={im.src} alt="" fill sizes="64px" style={{ objectPosition: im.position }} />
            </button>
          ))}
        </div>
      )}
      <div className="stage-detail__info">
        <span>
          <span className="stage-detail__name">{p.name}</span>
          <span className="stage-detail__price">{p.price}</span>
        </span>
        <a className="btn btn--light" href={mailto(`Enquire: ${p.name}`)} data-magnetic>
          <span className="roll" data-text="Enquire"><span>Enquire</span></span>
        </a>
      </div>
    </div>
  );
}

export function SpecialProduct() {
  const { category, setCategory, activeId, openProduct } = useStage();
  const items = productsIn(category).slice(0, 4);
  const [shown, setShown] = useState({ category, items });
  const grid = useRef<HTMLUListElement>(null);
  const tabs = useRef<HTMLDivElement>(null);
  const underline = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  // sliding underline (M2: transform only)
  useIso(() => {
    const t = tabs.current?.querySelector<HTMLElement>(`[data-cat="${category}"]`);
    const u = underline.current;
    if (!t || !u) return;
    const set = () => {
      u.style.transform = `translateX(${t.offsetLeft}px) scaleX(${t.offsetWidth / 100})`;
    };
    set();
    window.addEventListener("resize", set);
    return () => window.removeEventListener("resize", set);
  }, [category]);

  // category switch: cards mask out, new cards mask in; grid size never changes (M6)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (shown.category === category) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = { category, items: productsIn(category).slice(0, 4) };
    if (reduce || !grid.current) {
      setShown(next);
      return;
    }
    const cards = grid.current.querySelectorAll("[data-pcard]");
    gsap.to(cards, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.45,
      ease: "power3.in",
      stagger: 0.06,
      onComplete: () => setShown(next),
    });
  }, [category, shown.category]);

  useIso(() => {
    if (!grid.current || first.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = grid.current.querySelectorAll("[data-pcard]");
    if (reduce) return;
    gsap.fromTo(
      cards,
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 0.9, ease: "expo.out", stagger: 0.08, clearProps: "clipPath" },
    );
    gsap.fromTo(
      grid.current.querySelectorAll("[data-pcard-media] img"),
      { scale: 1.12 },
      { scale: 1, duration: 1.2, ease: "power3.out", stagger: 0.08, clearProps: "scale" },
    );
    gsap.fromTo(
      grid.current.querySelectorAll("[data-pcard-label]"),
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", stagger: 0.08, delay: 0.35, clearProps: "all" },
    );
  }, [shown]);

  // stage crossfade between campaign and product detail
  useIso(() => {
    if (!stage.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layer = stage.current.querySelector(activeId ? ".stage-detail" : ".stage-campaign");
    if (!layer || reduce) return;
    gsap.fromTo(layer, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.8, ease: "expo.out", clearProps: "clipPath" });
    gsap.fromTo(layer.querySelectorAll("img"), { scale: 1.08 }, { scale: 1, duration: 1.1, ease: "power3.out", clearProps: "scale" });
  }, [activeId]);

  const nextCategory = () => {
    const i = CATEGORIES.findIndex((c) => c.id === category);
    setCategory(CATEGORIES[(i + 1) % CATEGORIES.length].id);
  };

  const active = activeId ? getProduct(activeId) : null;
  const n = shown.items.length;

  return (
    <section className="special" id="products" aria-labelledby="special-title" data-section>
      <div className="special__head">
        <div className="special__intro">
          <h2 id="special-title" className="display-xl" data-split="words" data-split-mode="meet">
            Our Special Product
          </h2>
          <p className="body-lg" data-reveal="mask-up">
            Radiate Beauty with Swarnadipa. Exquisite jewelry collection inspired by tradition and crafted for modern elegance.
          </p>
        </div>
        <div className="special__aside" data-reveal-stagger>
          <ul className="special__links">
            {[
              { label: "Limited Edition", to: "values" },
              { label: "Special Occasion", to: "seasonal" },
              { label: "Discount", to: "discount" },
            ].map((l) => (
              <li key={l.label}>
                <a href={`#${l.to}`} className="aside-link" onClick={(e) => { e.preventDefault(); scrollToId(l.to); }}>
                  <span className="roll" data-text={l.label}><span>{l.label}</span></span>
                  <ArrowUpRightLg size={28} className="aside-link__icon" />
                </a>
              </li>
            ))}
          </ul>
          <a className="btn btn--dark" href={mailto("Explore All Product")} data-magnetic>
            <span className="roll" data-text="Explore All Product"><span>Explore All Product</span></span>
          </a>
        </div>
      </div>

      <div className="special__tabs-row">
        <div className="special__tabs" role="tablist" aria-label="Jewelry category" ref={tabs} data-reveal-stagger>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              role="tab"
              data-cat={c.id}
              aria-selected={category === c.id}
              aria-controls="products-stage"
              className={`tab${category === c.id ? " is-active" : ""}`}
              onClick={() => setCategory(c.id)}
              onKeyDown={(e) => {
                if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                const i = CATEGORIES.findIndex((x) => x.id === c.id);
                const nx = CATEGORIES[(i + (e.key === "ArrowRight" ? 1 : CATEGORIES.length - 1)) % CATEGORIES.length];
                setCategory(nx.id);
                tabs.current?.querySelector<HTMLElement>(`[data-cat="${nx.id}"]`)?.focus();
              }}
              tabIndex={category === c.id ? 0 : -1}
            >
              {c.label}
            </button>
          ))}
          <span className="special__underline" ref={underline} aria-hidden="true" />
        </div>
        <button className="icon-btn icon-btn--lg" onClick={nextCategory} aria-label="Next category">
          <Chevrons size={36} />
        </button>
      </div>

      <div className="special__grid" id="products-stage" role="tabpanel" aria-label={`${CATEGORIES.find((c) => c.id === shown.category)?.label} pieces`}>
        <ul className={`special__cards special__cards--${n}`} ref={grid}>
          {n === 0 && (
            <li className="special__empty">
              <p className="display-sm">Bracelets are being crafted.</p>
              <p className="body-md">This collection has no bracelet pieces yet.</p>
            </li>
          )}
          {shown.items.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} active={activeId === p.id} />
          ))}
        </ul>

        <div className="special__stage" ref={stage} data-reveal="mask-up" aria-live="polite">
          {active ? (
            <StageDetail p={active} />
          ) : (
            <div className="stage-campaign" data-cursor="Explore">
              <CinemaMedia
                src={VIDEOS.earrings ? "/images/campaigns/simplicity-earrings-tall.jpg" : "/images/campaigns/simplicity-earrings.jpg"}
                alt="Close-up of rose gold hoop earrings on an ear"
                sizes="(min-width:1024px) 50vw, 100vw"
                video={VIDEOS.earrings}
                imgClassName="stage-campaign__img"
              />
              <span className="panel__fade panel__fade--warm" aria-hidden="true" />
              <Glint x="45%" y="68.2%" />
              <p className="stage-campaign__title" data-promo-title>
                <span data-promo-line="left">BUY RINGS</span>{" "}
                <span data-promo-line="right">FREE EARINGS</span>
              </p>
              <div className="stage-campaign__label">
                <span>
                  <span className="stage-campaign__name">Simplicity earings</span>
                  <span className="stage-campaign__price">€224,10</span>
                </span>
                <button className="icon-btn icon-btn--light" onClick={(e) => openProduct("simplicity-earrings", { returnFocus: e.currentTarget })} aria-label="Simplicity earings, view product">
                  <Chevrons size={36} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

