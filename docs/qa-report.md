# Swarnadipa — build, video and QA report (2026-12-21)

**Where to see it:** not deployed yet. The preview link will be `swarnadipa-sans-brothers.vercel.app` once the GitHub repo exists. Production only changes after a merge to `main`.
**Source:** Figma `Rukq0pEivq01e49ecGapSU`, frame `79:965` (one 1440 px desktop frame).
**Profile:** SB concept project (G1) assumed. The decision card is still open.

## T4 — Stack decision
| | |
|---|---|
| Stack | Next.js 16 (App Router, TS) + Tailwind v4 + hand-written CSS tokens, GSAP 3.15 (ScrollTrigger, SplitText) + Lenis |
| Why | Heavy scroll storytelling, pinning and video. This is pre-decided for G1. |
| Content editing | By a developer. Product data lives in `src/lib/products.ts`. No CMS. |
| Hosting | Vercel, Sans Brothers team. The preview alias is `swarnadipa-sans-brothers.vercel.app`. |
| Repo | Private `swarnadipa`. **Blocked:** GitHub refused creation from the session, so Sans needs to create it. |
| Integrations | None. Newsletter, cart and account all open a pre-filled email (G1). |

## B1 — Gap list (proposed solutions, built this way)
| # | Gap | Built as |
|---|---|---|
| 1 | No mobile frames | Each section has its own mobile composition. Hero is 4:5 with the cards side by side. Lifestyle is a snap carousel with a peek. Gallery is a staggered 2/3-column grid. Seasonal cards sit under the image. The footer is stacked. |
| 2 | Only "Rings" has products | Other tabs use products that appear elsewhere in the design. **Bracelet has none**, so it shows an empty state with new copy: "Bracelets are being crafted." |
| 3 | Seasonal main product has no name or price | Labelled "Seasonal Collection" with no price. |
| 4 | Fake phone "+62 778 9901 2345" | Replaced with hello@sansbrothers.com (F6). |
| 5 | Social Media column and Terms link have no destinations | Removed (V7). The SB credit block carries the real social links. |
| 6 | Quick-view modal in the brief vs G1's no-modal rule | Built as an inline product stage inside the grid: gallery, thumbs, Esc to close, Enquire mailto. The close button and thumbs are new UI. |
| 7 | Hotspot dots in the design | Decorative pulsing glints. They aren't clickable because nothing is behind them. |
| 8 | Leaf necklace photo is 683×1024 and squashed ~20% in Figma | Kept at its natural aspect, with the crop recomputed to hold the pendant. A Magnific upscale is still recommended. |
| 9 | Wordmark outline vectors | Dropped. They don't render in the Figma export. |
| 10 | Seasonal progress bar | Added from the brief. |

## Cinematic video report (Magnific, Kling 2.5, 1080p, 24 fps)
| ID | Clip | Result | Delivery |
|---|---|---|---|
| SW-V01 | Hero rings, 10 s → 20 s loop | v1 (light sweep only) was too still. v2 push-in with starburst flares: Sans found the light too strong. Orbit take rejected (the bands rearranged); two subtle push-ins rejected as zoom-only. **Live: v3 slider take**, a low-angle lateral glide with rack focus and natural sparkle, looped by playing forward then reversed. | Desktop only. On phones the 16:9 clip can't match the 4:5 poster, and dropping it keeps the hero (LCP) fast. |
| SW-V02 | Lifestyle model | **Not made.** Face and hands carry the highest AI risk, so this waits for your call. | Still image |
| SW-V03 | Ring rotation | 5 s clip. The first 1.6 s run front view → clean three-quarter view, exported as 39 WebP frames (628 KB). | Canvas: plays forward on hover/focus and back on leave; scroll-triggered on touch |
| SW-V04 | Earrings campaign, 5 s | Natural sway, hoops unchanged, loop. | Desktop + mobile. The poster is the clip's 9:16 crop, so the earrings stage is framed a bit tighter than Figma. |
| SW-V05 | Seasonal main, 10 s | Full slow orbit of the cluster ring. The back view is reconstructed by the model and is consistent with the visible inner cutouts. **Flag for review.** | Desktop + mobile |
| SW-V06 | Silver chic series, 5 s | Image first outpainted to 16:9 (the source was 1000²), then a light sweep. Stable. | Desktop + mobile |
| SW-V07 | Glorious diamond ring, 5 s | Same approach. The source shows a loose emerald-cut stone, not a ring. Stable. | Desktop + mobile |
| SW-V08 | Footer hand | **Not made**, same reason as V02. | Still image |

Credits used: about 4,800 (incl. 1,300 for the hero v2 takes) (7 clips at 325–650, 2 outpaints at 130). About 4,900 are left.
Encoding: H.264 MP4 (≤4 Mbps, faststart) + VP9 WebM at ≤1600 px, mobile MP4 ≤1.8 Mbps, no audio. Videos load within 300 px of the viewport, pause off-screen, never download under reduced motion, and fade in over the poster, which is the clip's own first frame. The pause/play control appears wherever a clip loops.

## T8 — Audit report
Scope: one page. Widths 320, 375, 390, 430, 600, 768, 844×390 landscape, 900, 1000, 1024, 1280, 1440, 1920 (headless Chrome; phone/tablet runs use touch emulation at DPR 2). Desktop and mobile Lighthouse were run locally.
Passes run: 1 Visual, 2 Motion, 3 Interaction (keyboard, selector, tabs), 4 Consistency, 5 Mobile (emulated only).
Summary: Critical 1 fixed · Major 9 fixed · Minor 4 fixed, 2 open.

| # | Sev | Section | Width | Rule | Finding | Status |
|---|---|---|---|---|---|---|
| 1 | Critical | Special Product tabs | all | M4/F1 | Category tabs stayed at opacity 0 after the reveal (a CSS opacity transition raced the GSAP `from`) | Fixed: explicit `fromTo` end values on every reveal |
| 2 | Major | Hero | mobile | A5 | Intro clip/scale on the hero image delayed LCP | Fixed: phones get no clip or scale on the hero image |
| 3 | Major | Seasonal | desktop | R2 | The pinned stage sat under the compact header | Fixed: pins below the 72u header |
| 4 | Major | Seasonal | desktop | F4/V1 | Pause button overlapped the "Glorious diamond ring" card | Fixed: moved bottom-right |
| 5 | Major | Seasonal | 390 | R5 | Selector cards covered the product on mobile | Fixed: cards sit under the image in a row |
| 6 | Major | Promo title | all | A1 | White "BUY RINGS FREE EARINGS" on light skin was low contrast | Fixed: soft warm text shade, no box |
| 7 | Major | Split headings | all | A3 | `aria-label` on `<p>`/`<span>` (prohibited) | Fixed: SplitText `aria: hidden` + screen-reader copy |
| 8 | Minor | Cursor | desktop | F2 | "Play" label lingered after scrolling away | Fixed: re-checked on scroll |
| 9 | Minor | Seasonal | desktop ≤900 px tall | R2 | Pinned stage (874u) + header is taller than a 900 px viewport, so the bottom 46 px sits below the fold while pinned | Open: accepted, design height kept |
| 10 | Minor | Mobile perf | mobile | A5 | Lighthouse mobile LCP 2.2–3.0 s (simulated slow 4G, 4× CPU). Render delay comes from hydration. | Open: re-measure on Vercel |
| 11 | Major | Mobile menu | all touch | F1 | Menu links and category buttons stopped a full screen short (the scroll offset was measured from the open, full-height menu) and could be dropped while scrolling was still locked | Fixed: offset from the header bar, scroll unlocked before scrolling. Lands 64 px under the bar at 390, 768 and 844×390 |
| 12 | Major | Whole page | 640–1023 | R1/R5 | Tablets got the stretched phone layout (one giant hero, single-column carousel, 2×2 product grid) | Fixed: tablet tier. 3:2 hero with cards below, 2-column lifestyle, 4-up product row over a 16:10 stage, 16:9 footer |
| 13 | Major | Footer | ≤1023 | V6 | Hard edge where the footer photo met the subscribe block | Fixed: photo fades into the night background, subscribe block overlaps the fade |
| 14 | Minor | Gallery | 375 | R2 | "€ 300" labels clipped at the tile edge | Fixed: labels anchored to the tile bottom on mobile |
| 15 | Minor | Special Product aside | ≤639 | R5 | Three aside links wrapped onto ragged lines | Fixed: one 3-column row |
| 16 | Minor | Phone landscape | 844×390 | R6 | Hero, panels and footer image were taller than the screen | Fixed: wider landscape ratios |
| 17 | Minor | Credit block | ≤1023 | A4 | Enquiry email tap target 21 px tall | Fixed: 45 px tap area. The inline "Sans Brothers" link inside a sentence is exempt |
| 18 | Major | Hero float cards | desktop | V2/M5 | Scroll parallax pushed the cards ±60 px sideways onto the viewport edge ("mepet") | Fixed: vertical-only parallax; cards keep the Figma 48 px inset |
| 19 | Major | Quick View cursor | desktop | F2 | Cursor disc rendered at 40% size (GSAP folded the CSS scale into its transform) and vanished on white photos | Fixed: scale on an inner disc; solid dark disc |
| 20 | Major | Product cards | all | F2 | Active-card outline selector broke after the Viewing pill was removed | Fixed |
| 21 | Major | Footer contact | ≤1023 | R2 | Contact block kept its desktop 620 px width and clipped "Contra" | Fixed: auto width on mobile |

### Audit 2 — overall visual and motion (after hero v3, cursor, worn images, ring 360, footer redesign)
Scope: widths 390, 768, 1024, 1100, 1440, 1920 viewport walk (screens every 85% of the viewport, settle-state opacity check), 390 with reduced motion. Passes run: 1–5 (5 emulated only).
Summary: Critical 0 · Major 1 fixed · Minor 1 fixed, 3 open.

| # | Sev | Section | Width | Rule | Finding | Status |
|---|---|---|---|---|---|---|
| 22 | Major | Product stage (quick view) | all | A1 | White product name/price over light product shots measured 2.6:1 | Fixed: bottom scrim behind the label, now 4.7:1 at the top of the name, 8.7:1 at the price |
| 23 | Minor | New Collection gallery | all | A2 | Four necklace detail crops were four extra Tab stops with the same name, all opening Leaf Necklace | Fixed: one Tab stop per product; the crops stay clickable by mouse and touch |
| 24 | Minor | Bracelet tab | all | V2 | Empty state ("Bracelets are being crafted") centres in a 2-row block, so its text starts below the fold at 900 px tall | Open: keeps the grid height stable when switching tabs (M6) |
| 25 | Minor | Copy | all | F4 | "EARINGS" / "Simplicity earings" spelling | Open: locked Figma copy; fix only if Sans approves |
| 27 | — | New Collection gallery | desktop / touch | M1 | Interaction upgrade (Sans): tiles drift against the cursor by depth, the hovered photo pans toward the cursor at 1.09×, all crops of the hovered product stay lit while other products dim, necklace photos drift inside their frames on scroll, touch tiles press in on tap. Settles to the design position on leave; off under reduced motion and on touch | Done: no overflow, no errors, 88 Tab stops |
| 28 | — | Ring story (new, after Special Product) | all | M1/M3/M4 | Scroll-told Luxury ring series after Sans's Pinterest references: sticky stage, 360° turn scrubbed by scroll, headline roll 01→03 with progress dots, two callout lines to the halo and band (copy limited to claims already on the site), worn photo opens from the centre. Static stacked layout without JS or with reduced motion; focusing "View the ring" jumps to the final state | Done: no overflow at 390/768/1280–1920, no errors, keyboard reaches the CTA |
| 29 | — | Ring story, step 3 | all | M1/M5 | Sans: the ring should fly onto the model's finger. The front-view ring lifts off as a cut-out, arcs across the stage with a growing shadow, and lands on the halo of a new worn photograph of the same ring (generated with the ring as reference); the photo opens from the landing point and the flyer cross-fades into the photographed ring. Geometry recomputed on resize | Done at 1440 and 390 |
| 30 | — | Assets | all | V7 | Redundant assets replaced (Sans): Lifestyle "Luxury jewelry set" panel had the same ring photo as the Luxury ring series card and the ring story, so it now has its own set photo (and the hover 360 moved into the story); Wildflower rings no longer reuses the hero photo; the Luxury ring series second image is now the matching worn ring instead of the lifestyle model. Leaf Necklace crops stay (design) | Done: 4 new Magnific images, 540 credits |
| 26 | Minor | Mobile perf | mobile | A5 | Lighthouse mobile performance 86 (LCP 3.1 s, TBT 340 ms simulated) | Open: same as #10 |

Motion checks in audit 2: hero intro frames 150 ms → 2.2 s (no blank hero after 1 s, CLS 0.003); category switch masks out and in with a fixed grid height; quick view swap has no stacking and returns on Esc; fast scroll down and back leaves no half-revealed text; anchor load (#seasonal) lands in final state; ring panel turns 360° on hover and settles on frame 0; videos pause off-screen; reduced motion keeps all content. No console errors and zero horizontal overflow at every width.

Lighthouse (local production build, re-run in audit 2): **desktop 100 / 100 / 100 / 100** (LCP 0.6 s, CLS 0.003, TBT 50 ms). **Mobile: performance 86–90, accessibility 100, best practices 100, SEO 100** (CLS 0, TBT ~320 ms).

Keyboard: an 88-stop Tab pass (after #23) from page load, before any scroll. Every stop was visible and in view on focus. Panels and search close with Esc and return focus.
Touch pass (390, 768, 844×390): mobile menu opens, fits the screen, locks page scroll, closes on Esc and on link tap, and lands on the section; search returns results with a 16 px input; category tabs scroll sideways and the active tab stays in view; product stage opens inline with focus on Close and closes on tap; Seasonal selector switches the playing clip; lifestyle carousel snaps; newsletter field is type=email, autocomplete=email, 16 px. No horizontal overflow at any of the 13 widths.
Reduced motion: no Lenis, no pin, no reveals, videos never load, all content visible.

## T6 — QA note
- **Where to see it:** https://swarnadipa-sans-brothers.vercel.app (branch `preview`; Vercel Authentication must be turned off by Sans before it opens publicly). The same link is used for every update. Note: `preview` is currently the repo's only branch, so Vercel builds it as the production deployment; a separate `main` production branch is not set up yet.
- **Verified:** full-page renders at 13 widths incl. tablet and phone landscape, a touch-function pass, with no horizontal overflow and no console errors. A Figma diff at 1440 was run per section (wordmark, hero, special, gallery, seasonal, footer). Motion was checked frame by frame: pin start, mid and release, selector switching, and video play/pause states. Also checked: reduced motion, keyboard, Lighthouse.
- **Fixed:** see T8.
- **Deviations:** the gap list above, the tighter earrings crop (V04 poster), and the hero clip being desktop only.
- **Not verified / open:** real iOS Safari and Android Chrome (required before handoff), public access to the preview link, the G1 vs client decision, V02/V08 videos, the leaf necklace upscale, and the newsletter backend (it currently opens an email and never shows a fake success).
| 31 | Major | Ring story step 3 | all | M1 | Sans: cut-out flight read as ambiguous. Replaced with a Magnific (Kling 2.5) ring-to-hand transition, 81 frames scrubbed by scroll; stage grows to fill the panel and ends on the worn photo. Checked 1440/768/390 + reduced motion, no errors, no overflow. | ring-to-hand-desktop.mp4, ring-to-hand-mobile.mp4 | Fixed |
| 32 | Minor | Ring story step 2 | all | V2/V5 | Callouts tidied: anchor marks on halo and band, caption labels centred on the leg, kept inside the panel; step dots replaced by hairline indicator inside the panel. | ring-callouts-polish.jpg | Fixed |
| 33 | Major | New Collection | all | V1/V7/R5 | Crops of one photo read as repeated images. Now two photo groups (Leaf necklace, Wildflower rings), photo held still behind drifting frames, whole photo fills in on hover/focus; mobile/tablet show each group as one continuous strip. Checked 1440, 768, 390; kbd 88 stops, overflow 0. | new-collection-desktop.mp4, new-collection-mobile-tablet.jpg | Fixed |
| 34 | Minor | New Collection | all | M1 | Scroll intro: each product photo reads whole, then breaks into its tiles (desktop: backdrop fades/shrinks; mobile: strip cuts open). Crop tiles no longer clip in; labels rise in; chevron nudges on hover. | new-collection-scroll-*.mp4 | Fixed |
