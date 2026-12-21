"use client";

import Image from "next/image";
import { CinemaMedia } from "./CinemaMedia";
import { useStage } from "./StageContext";
import { VIDEOS } from "@/lib/videos";
import { getProduct } from "@/lib/products";
import { MotionToggle } from "./MotionToggle";

export function Wordmark() {
  return (
    <div className="wordmark" data-wordmark>
      <h1 className="wordmark__inner">
        <span className="wordmark__name" data-split="chars">Swarnadipa</span>
        <span className="wordmark__tag" data-tagline>TIMELESS JEWELRY</span>
      </h1>
    </div>
  );
}

function FloatCard({ id, side }: { id: string; side: "left" | "right" }) {
  const { openProduct } = useStage();
  const p = getProduct(id);
  return (
    <button
      className={`float-card float-card--${side}`}
      data-float-card={side}
      data-cursor="View Product"
      onClick={(e) => openProduct(id, { scroll: true, returnFocus: e.currentTarget })}
      aria-label={`${p.name}, ${p.price}. View product`}
    >
      <span className="float-card__img">
        <Image src={p.images[0].src} alt="" fill sizes="(min-width:1024px) 16vw, 40vw" />
      </span>
      <span className="float-card__name">{p.name}</span>
      <span className="float-card__price">{p.price}</span>
    </button>
  );
}

export function Hero() {
  return (
    <section className="hero" id="discount" aria-label="Special New Year offer" data-hero>
      <div className="hero__media" data-hero-media>
        <CinemaMedia
          src="/images/campaigns/hero-rings.jpg"
          alt="Stacked rose gold rings with a diamond halo on white"
          sizes="100vw"
          eager
          video={VIDEOS.hero}
          imgClassName="hero__img"
        />
      </div>
      <div className="hero__copy">
        <p className="hero__kicker" data-hero-kicker>Special New Year</p>
        <h2 className="hero__title" data-split="chars" data-split-delay="0.5">GET 50% OFF</h2>
      </div>
      <FloatCard id="zatine-ring-series" side="right" />
      <FloatCard id="zatine-earrings" side="left" />
      {VIDEOS.hero && <MotionToggle className="hero__toggle" />}
    </section>
  );
}
