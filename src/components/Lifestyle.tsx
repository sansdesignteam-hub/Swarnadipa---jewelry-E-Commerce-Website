"use client";

import { CinemaMedia } from "./CinemaMedia";
import { Chevrons } from "./Icons";
import { useStage } from "./StageContext";
import { VIDEOS } from "@/lib/videos";
import { RingRotation } from "./RingRotation";

export function Glint({ x, y }: { x: string; y: string }) {
  // Decorative light glint from the design (non-interactive, hidden from assistive tech)
  return <span className="glint" style={{ left: x, top: y }} aria-hidden="true" />;
}

export function Lifestyle() {
  const { openProduct } = useStage();
  return (
    <section className="lifestyle" aria-label="Featured pieces" data-lifestyle>
      <article className="panel panel--left" data-panel="left">
        <button
          className="panel__hit"
          data-cursor="Explore"
          aria-label="Luxury ring series, €224,10. View product"
          onClick={(e) => openProduct("luxury-ring-series", { scroll: true, returnFocus: e.currentTarget })}
        />
        <div className="panel__media" data-panel-media>
          <CinemaMedia
            src="/images/campaigns/lifestyle-model.jpg"
            alt="Model touching her face, wearing a diamond ring"
            sizes="(min-width:1024px) 50vw, 88vw"
            video={VIDEOS.lifestyle}
            imgClassName="panel__img panel__img--model"
          />
        </div>
        <span className="panel__fade" aria-hidden="true" />
        <Glint x="18.75%" y="62.9%" />
        <div className="panel__label" data-panel-label>
          <span>
            <span className="panel__name">Luxury ring series</span>
            <span className="panel__price">€224,10</span>
          </span>
          <Chevrons size={36} className="panel__arrow" />
        </div>
      </article>

      <article className="panel panel--right" data-panel="right">
        <button
          className="panel__hit"
          data-cursor="Explore"
          aria-label="Luxury jewelry set, €224,10. View product"
          onClick={(e) => openProduct("luxury-jewelry-set", { scroll: true, returnFocus: e.currentTarget })}
        />
        <div className="panel__media panel__media--ring" data-panel-media>
          <RingRotation />
        </div>
        <span className="panel__fade" aria-hidden="true" />
        <Glint x="77.9%" y="36.1%" />
        <Glint x="16.1%" y="23.9%" />
        <Glint x="47.5%" y="61.4%" />
        <div className="panel__label" data-panel-label>
          <span>
            <span className="panel__name">Luxury jewelry set</span>
            <span className="panel__price">€224,10</span>
          </span>
          <Chevrons size={36} className="panel__arrow" />
        </div>
      </article>
    </section>
  );
}
