"use client";

import Image from "next/image";
import { useState } from "react";
import { CinemaMedia } from "./CinemaMedia";
import { VIDEOS } from "@/lib/videos";
import { Glint } from "./Lifestyle";
import { MotionToggle } from "./MotionToggle";

type Look = {
  id: "main" | "silver" | "diamond";
  name: string;
  price?: string;
  src: string;
  thumb: string;
  alt: string;
  video?: (typeof VIDEOS)["seasonalMain"];
};

const LOOKS: Look[] = [
  {
    id: "main",
    name: "Seasonal Collection",
    src: "/images/campaigns/seasonal-main-wide.jpg",
    thumb: "/images/campaigns/seasonal-main.jpg",
    alt: "Yellow gold cluster ring with baguette and round diamonds on dark stones",
    video: VIDEOS.seasonalMain,
  },
  {
    id: "silver",
    name: "Silver chic series",
    price: "€224,10",
    src: "/images/campaigns/seasonal-silver.jpg",
    thumb: "/images/products/silver-chic-series.jpg",
    alt: "Pavé diamond signet ring on dark stones",
    video: VIDEOS.seasonalSilver,
  },
  {
    id: "diamond",
    name: "Glorious diamond ring",
    price: "€224,10",
    src: "/images/campaigns/seasonal-diamond.jpg",
    thumb: "/images/products/glorious-diamond-ring.jpg",
    alt: "Emerald-cut diamond resting on dark twisted cords",
    video: VIDEOS.seasonalDiamond,
  },
];

export function Seasonal() {
  // The two selector cards always show the looks that are not on the main stage,
  // so the previously active look stays one click away (and clicking it returns to it).
  const [active, setActive] = useState<Look["id"]>("main");
  const others = LOOKS.filter((l) => l.id !== active);
  const current = LOOKS.find((l) => l.id === active)!;

  return (
    <section className="seasonal" id="seasonal" aria-labelledby="seasonal-title" data-section>
      <div className="seasonal__head">
        <h2 id="seasonal-title" className="display-xl" data-split="chars">
          Seasonal Collection
        </h2>
        <p className="body-lg seasonal__text" data-reveal="mask-up">
          Discover our seasonal jewelry collection, blending elegance with modern style. Each piece is crafted from 18K gold and set with sparkling diamonds, capturing the season&apos;s essence.
        </p>
      </div>

      <div className="seasonal__pin" data-seasonal-pin>
        <div className="seasonal__stage" data-seasonal-stage>
          {LOOKS.map((l) => (
            <div key={l.id} className={`seasonal__look${l.id === active ? " is-active" : ""}`} aria-hidden={l.id !== active} data-look={l.id}>
              <div className="seasonal__zoom" data-seasonal-zoom>
                <CinemaMedia
                  src={l.src}
                  alt={l.alt}
                  sizes="100vw"
                  video={l.video}
                  active={l.id === active}
                  imgClassName={`seasonal__img seasonal__img--${l.id}`}
                />
              </div>
            </div>
          ))}
          {active === "main" && <Glint x="57.4%" y="33%" />}
          <p className="sr-only" aria-live="polite">Now showing: {current.name}</p>

          <div className="seasonal__progress" aria-hidden="true">
            {LOOKS.map((l) => (
              <span key={l.id} className={l.id === active ? "is-on" : ""} />
            ))}
          </div>

          <ul className="seasonal__cards" data-seasonal-cards>
            {others.map((l) => (
              <li key={l.id}>
                <button
                  className="scard"
                  onClick={() => setActive(l.id)}
                  aria-label={`Show ${l.name}${l.price ? `, ${l.price}` : ""}`}
                  data-cursor="Play"
                >
                  <span className="scard__img">
                    <Image src={l.thumb} alt="" fill sizes="(min-width:1024px) 13vw, 30vw" />
                  </span>
                  <span className="scard__text">
                    <span className="scard__name">{l.name}</span>
                    {l.price && <span className="scard__price">{l.price}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {(VIDEOS.seasonalMain || VIDEOS.seasonalSilver) && <MotionToggle className="seasonal__toggle" dark />}
        </div>
      </div>
    </section>
  );
}
