"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger, SplitText);

/* Motion tokens (storyboard): durations in s, eases from the brief */
const T = { fast: 0.5, base: 0.9, slow: 1.2, text: 1.1, char: 0.035, stagger: 0.08 };
const E = { out: "power3.out", strong: "expo.out", soft: "power4.out", inout: "sine.inOut" };

type Entry = { els: Element[]; anim: gsap.core.Animation };

/**
 * One motion layer for the whole page. Content is fully visible without JS (M4): every hidden
 * start state is set by GSAP at runtime with opacity / transform / clip-path only, and any
 * element that receives keyboard focus before its reveal jumps to its final state (A2).
 */
export function Motion() {
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("static")) return; // design-diff mode: no motion at all

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const registry: Entry[] = [];
    const reg = (els: Element | Element[] | NodeListOf<Element>, anim: gsap.core.Animation) => {
      registry.push({ els: Array.from(els instanceof Element ? [els] : els), anim });
      return anim;
    };

    // ── smooth scroll (Lenis ↔ ScrollTrigger on one ticker)
    let lenis: Lenis | null = null;
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.1, smoothWheel: true, anchors: false });
      (window as unknown as { __lenis?: Lenis }).__lenis = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis!.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    const onFocus = (e: FocusEvent) => {
      const t = e.target as Element;
      for (const r of registry) if (r.anim.progress() < 1 && r.els.some((el) => el.contains(t))) r.anim.progress(1);
    };
    document.addEventListener("focusin", onFocus);

    const splits: SplitText[] = [];
    const mm = gsap.matchMedia();

    mm.add(
      { desktop: "(min-width: 1024px)", mobile: "(max-width: 1023px)", reduce: "(prefers-reduced-motion: reduce)" },
      (ctx) => {
        const { desktop, reduce: rm } = ctx.conditions as { desktop: boolean; mobile: boolean; reduce: boolean };
        if (rm) return; // reduced motion: static layout, videos paused, no pinning

        const st = (trigger: Element, start = "top 82%") => ({ trigger, start, once: true });

        // ── 01 Opening: wordmark chars rise through a mask, tagline breathes in, nav arrives
        const wm = document.querySelector("[data-wordmark] .wordmark__name");
        const opening = gsap.timeline({ defaults: { ease: E.strong } });
        if (wm) {
          const s = SplitText.create(wm, { type: "chars", mask: "chars", aria: "hidden" });
          splits.push(s);
          opening.from(s.chars, { yPercent: 110, duration: T.slow, stagger: 0.045 }, 0.1);
        }
        opening
          .from("[data-tagline]", { opacity: 0, letterSpacing: "0.32em", duration: 1.4, ease: E.out }, 0.55)
          .from("[data-nav-item]", { y: -12, opacity: 0, duration: 0.8, stagger: 0.06, ease: E.out }, 0.4);

        // ── 02 Hero: curtain expands from the centre, copy and cards settle in
        const heroMedia = document.querySelector("[data-hero-media]");
        if (heroMedia) {
          // A5: on phones the hero image (the LCP) is never clipped, so the intro can't delay it
          if (desktop) opening.from(heroMedia, { clipPath: "inset(0% 38% 0% 38%)", duration: 1.5, ease: "expo.inOut", clearProps: "clipPath" }, 0.15);
          if (desktop) opening.from(heroMedia.querySelectorAll("img, video"), { scale: 1.18, duration: 2.2, ease: E.out, clearProps: "scale" }, 0.15);
          opening
            .from("[data-hero-kicker]", { opacity: 0, y: 12, duration: 0.9, ease: E.out }, 0.95);
          const title = document.querySelector(".hero__title");
          if (title) {
            const s = SplitText.create(title, { type: "chars", mask: "chars", aria: "hidden" });
            splits.push(s);
            opening.from(s.chars, { yPercent: 105, duration: 1, stagger: 0.04 }, 1.1);
          }
          opening
            .from("[data-float-card=left]", { x: -70, y: 70, opacity: 0, duration: 1.3, ease: E.soft }, 1.2)
            .from("[data-float-card=right]", { x: 70, y: -70, opacity: 0, duration: 1.3, ease: E.soft }, 1.3);
        }
        reg([document.querySelector(".site-header")!, document.querySelector(".hero")!].filter(Boolean), opening);

        // wordmark drifts up and softens as the campaign takes over
        gsap.to("[data-wordmark] .wordmark__inner", {
          yPercent: -18,
          scale: 0.94,
          opacity: 0.35,
          ease: "none",
          scrollTrigger: { trigger: "[data-wordmark]", start: "top top+=80", end: "bottom top", scrub: true },
        });
        // hero exit: slow push-in, cards drift to the edges
        if (desktop) {
          gsap.to("[data-hero-media]", { scale: 1.06, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
          gsap.to("[data-float-card=left]", { y: 40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
          gsap.to("[data-float-card=right]", { y: -20, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

          // mouse parallax on floating cards, two depths
          const hero = document.querySelector<HTMLElement>(".hero");
          const cards = [
            { el: document.querySelector("[data-float-card=left]"), d: 14 },
            { el: document.querySelector("[data-float-card=right]"), d: 8 },
          ].filter((c) => c.el) as { el: Element; d: number }[];
          const tos = cards.map((c) => ({
            x: gsap.quickTo(c.el, "xPercent", { duration: 1, ease: E.out }),
            y: gsap.quickTo(c.el, "yPercent", { duration: 1, ease: E.out }),
            d: c.d,
          }));
          const onMove = (e: PointerEvent) => {
            const r = hero!.getBoundingClientRect();
            const nx = (e.clientX - r.left) / r.width - 0.5;
            const ny = (e.clientY - r.top) / r.height - 0.5;
            tos.forEach((t) => {
              t.x(nx * t.d * 0.5);
              t.y(ny * t.d * 0.5);
            });
          };
          hero?.addEventListener("pointermove", onMove);
          ctx.add(() => () => hero?.removeEventListener("pointermove", onMove));
        }

        // ── 03 Lifestyle: magazine opens from the spine
        const panels = document.querySelectorAll("[data-panel]");
        if (panels.length) {
          const tl = gsap.timeline({ scrollTrigger: st(document.querySelector(".lifestyle")!, "top 80%"), defaults: { ease: E.strong } });
          panels.forEach((p) => {
            const left = p.getAttribute("data-panel") === "left";
            tl.from(p.querySelector("[data-panel-media]"), { clipPath: left ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)", duration: 1.3, clearProps: "clipPath" }, 0);
            tl.from(p.querySelectorAll("[data-panel-media] img"), { scale: 1.15, duration: 1.8, ease: E.out, clearProps: "scale" }, 0);
          });
          tl.from("[data-panel-label]", { y: 18, opacity: 0, duration: 0.8, stagger: 0.1, ease: E.out }, 0.8);
          reg(panels, tl);
        }

        // ── headings: chars / words that meet / lines, all through masks
        document.querySelectorAll<HTMLElement>("[data-split]").forEach((el) => {
          if (el.closest("[data-wordmark]") || el.classList.contains("hero__title")) return;
          const mode = el.dataset.split;
          if (mode === "chars") {
            const s = SplitText.create(el, { type: "chars,words", mask: "chars", aria: "hidden" });
            splits.push(s);
            reg(el, gsap.from(s.chars, { yPercent: 108, duration: T.text, stagger: T.char, ease: E.strong, scrollTrigger: st(el) }));
          } else if (mode === "words") {
            const s = SplitText.create(el, { type: "words", mask: "words", aria: "hidden" });
            splits.push(s);
            const half = Math.ceil(s.words.length / 2);
            const tl = gsap.timeline({ scrollTrigger: st(el), defaults: { duration: 1.3, ease: E.strong } });
            tl.from(s.words.slice(0, half), { xPercent: -60, opacity: 0, stagger: 0.06 }, 0);
            tl.from(s.words.slice(half), { xPercent: 60, opacity: 0, stagger: 0.06 }, 0.08);
            reg(el, tl);
          } else if (mode === "lines") {
            const s = SplitText.create(el, { type: "lines", mask: "lines", aria: "hidden" });
            splits.push(s);
            reg(el, gsap.from(s.lines, { yPercent: 105, duration: T.base, stagger: 0.12, ease: E.out, scrollTrigger: st(el, "top 88%") }));
          }
        });

        document.querySelectorAll<HTMLElement>("[data-reveal=mask-up]").forEach((el) => {
          if (el.tagName === "P") {
            const s = SplitText.create(el, { type: "lines", mask: "lines", aria: "hidden" });
            splits.push(s);
            reg(el, gsap.from(s.lines, { yPercent: 100, duration: T.base, stagger: T.stagger, ease: E.out, delay: 0.25, scrollTrigger: st(el, "top 90%") }));
          } else {
            reg(el, gsap.from(el, { clipPath: "inset(100% 0% 0% 0%)", duration: T.slow, ease: E.strong, clearProps: "clipPath", scrollTrigger: st(el, "top 85%") }));
          }
        });
        document.querySelectorAll<HTMLElement>("[data-reveal=fade]").forEach((el) => {
          reg(el, gsap.fromTo(el, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: T.base, ease: E.out, delay: 0.45, scrollTrigger: st(el, "top 92%") }));
        });
        document.querySelectorAll<HTMLElement>("[data-reveal-stagger]").forEach((el) => {
          const kids = Array.from(el.children).flatMap((c) => (c.tagName === "UL" ? Array.from(c.children) : [c]));
          reg(el, gsap.fromTo(kids, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: T.base, stagger: T.stagger, ease: E.out, delay: 0.2, scrollTrigger: st(el, "top 90%") }));
        });

        // ── 04 product cards enter with staggered masks
        const grid = document.querySelector(".special__cards");
        if (grid) {
          const cards = grid.querySelectorAll("[data-pcard]");
          reg(cards, gsap.from(cards, { clipPath: "inset(100% 0% 0% 0%)", duration: T.slow, stagger: 0.09, ease: E.strong, clearProps: "clipPath", scrollTrigger: st(grid, "top 85%") }));
        }

        // ── 05 promo: headline halves slide in from opposite sides
        const promo = document.querySelector("[data-promo-title]");
        if (promo) {
          const tl = gsap.timeline({ scrollTrigger: st(promo, "top 85%"), defaults: { duration: 1.2, ease: E.strong } });
          tl.from("[data-promo-line=left]", { x: -80, opacity: 0 }, 0.2).from("[data-promo-line=right]", { x: 80, opacity: 0 }, 0.3).from(".stage-campaign__label", { y: 16, opacity: 0, duration: 0.8, ease: E.out }, 0.6);
          reg(promo.closest(".special__stage")!, tl);
        }

        // ── 06 floating editorial gallery
        //    The crops of each product photo first read as one whole picture, then the picture breaks into
        //    its tiles as the gallery scrolls in (desktop: the whole photo behind the tiles fades and shrinks
        //    away; small screens: the cuts between the strip's tiles open up). Then layered parallax.
        const tiles = gsap.utils.toArray<HTMLElement>("[data-gtile]");
        const gallery = document.querySelector<HTMLElement>("[data-gallery]");
        if (tiles.length && gallery) {
          const order = [...tiles].sort((a, b) => a.offsetTop - b.offsetTop || a.offsetLeft - b.offsetLeft);
          order.forEach((t, i) => {
            const label = t.querySelectorAll(".gtile__label > span > span, .gtile__label svg");
            if (t.querySelector(".gtile__crop")) {
              // photo crops are already "there" in the whole picture: only their labels arrive
              if (label.length) reg(t, gsap.from(label, { yPercent: 60, opacity: 0, duration: T.base, stagger: 0.08, ease: E.out, scrollTrigger: st(t, "top 70%") }));
              return;
            }
            const inner = t.querySelector("[data-gtile-inner]");
            const tl = gsap.timeline({ scrollTrigger: st(t, "top 92%"), delay: (i % 3) * 0.08 });
            tl.from(t, { clipPath: i % 2 ? "inset(0% 0% 100% 0%)" : "inset(100% 0% 0% 0%)", duration: T.slow, ease: E.strong, clearProps: "clipPath" }, 0);
            if (inner) tl.from(inner, { scale: 1.2, duration: 1.6, ease: E.out, clearProps: "scale" }, 0);
            if (label.length) tl.from(label, { yPercent: 60, opacity: 0, duration: T.base, stagger: 0.08, ease: E.out }, 0.5);
            reg(t, tl);
          });
          if (desktop) {
            gallery.querySelectorAll<HTMLElement>("[data-whole]").forEach((w) => {
              gsap.fromTo(w, { "--intro": 1 }, {
                "--intro": 0, ease: "none",
                scrollTrigger: { trigger: w, start: "top 45%", end: "top -20%", scrub: 0.8 },
              });
            });
          } else {
            const gap = getComputedStyle(gallery).getPropertyValue("--gap").trim() || "8px";
            gsap.fromTo(gallery, { "--gap": "0px" }, {
              "--gap": gap, ease: "none",
              scrollTrigger: { trigger: gallery, start: "top 80%", end: "top 25%", scrub: 0.6 },
            });
          }
          const k = desktop ? 1 : 0.35;
          tiles.forEach((t) => {
            const sp = Number(t.dataset.speed || 0) * k;
            const crop = t.querySelector(".gtile__crop img");
            const scroll = { trigger: "[data-gallery]", start: "top bottom", end: "bottom top", scrub: 0.6 };
            if (sp) {
              // centred range: at the middle of the scroll the tile sits exactly at its design position (M5)
              gsap.fromTo(t, { y: -sp / 2 }, { y: sp / 2, ease: "none", scrollTrigger: scroll });
              // the necklace crops are windows onto one photograph: the photo counter-moves so it holds
              // still while the frames drift over it, and the crops always line up into one picture
              if (crop) gsap.fromTo(crop, { y: sp / 2 }, { y: -sp / 2, ease: "none", scrollTrigger: scroll });
            }
          });
        }

        // ── 07 values: quiet line reveals, columns one after another
        const values = gsap.utils.toArray<HTMLElement>("[data-value]");
        values.forEach((v, i) => {
          const kids = v.querySelectorAll("p, a");
          reg(v, gsap.fromTo(kids, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: T.base, stagger: 0.12, delay: 0.25 + i * 0.12, ease: E.out, scrollTrigger: st(v, "top 88%") }));
        });

        // ── 08 seasonal: stage opens from the centre, then a short pinned push-in on the jewelry
        const stage = document.querySelector("[data-seasonal-stage]");
        if (stage) {
          gsap.fromTo(
            stage,
            { clipPath: desktop ? "inset(14% 22% 14% 22%)" : "inset(6% 6% 6% 6%)" },
            { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { trigger: stage, start: "top 95%", end: desktop ? "top 25%" : "top 45%", scrub: 0.6 } },
          );
          const cards = stage.querySelectorAll("[data-seasonal-cards] li");
          reg(stage, gsap.fromTo(cards, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 1, stagger: 0.12, ease: E.soft, scrollTrigger: st(stage, "top 55%") }));
          if (desktop) {
            const zoom = stage.querySelectorAll("[data-seasonal-zoom]");
            gsap
              .timeline({
                scrollTrigger: { trigger: "[data-seasonal-pin]", start: () => `top ${Math.round((72 * Math.min(innerWidth, 1920)) / 1440)}px` /* below the compact header */, end: "+=70%", pin: true, scrub: 0.8, anticipatePin: 1 },
              })
              .fromTo(zoom, { scale: 1 }, { scale: 1.16, transformOrigin: "42% 30%", ease: "sine.inOut" })
              .to(zoom, { scale: 1, ease: "sine.inOut" }, ">-0.05");
          }
        }

        // ── 09 footer: closing scene
        const footer = document.querySelector("[data-footer]");
        if (footer) {
          const tl = gsap.timeline({ scrollTrigger: st(footer, "top 75%"), defaults: { ease: E.strong } });
          tl.from("[data-footer-media]", { clipPath: "inset(0% 0% 0% 100%)", duration: 1.4, clearProps: "clipPath" }, 0)
            .from("[data-footer-media] img", { scale: 1.15, duration: 1.8, ease: E.out, clearProps: "scale" }, 0)
            .from("[data-footer-links] > *", { x: -30, opacity: 0, duration: 1, stagger: 0.1, ease: E.out }, 0.2)
            .from(".footer__text, .newsletter, .footer__contact", { opacity: 0, y: 14, duration: 0.9, stagger: 0.1, ease: E.out }, 0.6);
          reg(footer, tl);
        }

        // magnetic primary CTAs (max 8px)
        if (desktop && window.matchMedia("(pointer: fine)").matches) {
          document.querySelectorAll<HTMLElement>("[data-magnetic]").forEach((b) => {
            const x = gsap.quickTo(b, "x", { duration: 0.6, ease: E.out });
            const y = gsap.quickTo(b, "y", { duration: 0.6, ease: E.out });
            const move = (e: PointerEvent) => {
              const r = b.getBoundingClientRect();
              x(gsap.utils.clamp(-8, 8, (e.clientX - (r.left + r.width / 2)) * 0.25));
              y(gsap.utils.clamp(-8, 8, (e.clientY - (r.top + r.height / 2)) * 0.35));
            };
            const out = () => {
              x(0);
              y(0);
            };
            b.addEventListener("pointermove", move);
            b.addEventListener("pointerleave", out);
            ctx.add(() => () => {
              b.removeEventListener("pointermove", move);
              b.removeEventListener("pointerleave", out);
            });
          });
        }

        return () => {
          splits.splice(0).forEach((s) => s.revert());
        };
      },
    );

    const refresh = () => ScrollTrigger.refresh();
    document.fonts?.ready.then(refresh);
    window.addEventListener("load", refresh);

    return () => {
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("load", refresh);
      mm.revert();
      lenis?.destroy();
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);

  return null;
}
