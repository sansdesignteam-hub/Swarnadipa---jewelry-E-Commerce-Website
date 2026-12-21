# Swarnadipa — Luxury in Motion

A concept jewelry e-commerce landing page by Sans Brothers, built from the Swarnadipa Figma design (frame `79:965`, 1440 px).

**Preview:** https://swarnadipa-sans-brothers.vercel.app (preview branch; production only changes after merge to `main`).

## Stack
- Next.js (App Router, TypeScript), Tailwind v4 + hand-written CSS tokens (`src/app/globals.css`)
- GSAP (ScrollTrigger, SplitText) + Lenis smooth scroll, one motion layer in `src/components/Motion.tsx`
- Fonts: Marcellus + Open Sans via `next/font/google`

## Run
```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```
Add `?static` to the URL to turn every animation off (used for screenshot diffs against Figma).

## Where things live
| What | Where |
|---|---|
| Product data (names, prices from the design only) | `src/lib/products.ts` |
| Contact email + mailto subjects (`Swarnadipa – <button>`) | `src/lib/products.ts` (`CONTACT_EMAIL`, `mailto`) |
| Cinematic videos (fill in when files exist) | `src/lib/videos.ts`, files in `public/videos/{desktop,mobile}` |
| Ring rotation frame sequence | `src/lib/frames.ts` |
| Images | `public/images/{campaigns,products,posters}` |

## Integrations not configured
- **Newsletter:** no backend. The form opens an email to `hello@sansbrothers.com`; it never shows a fake "subscribed" message. Connect a provider (e.g. a form endpoint) in `src/components/SiteFooter.tsx` to make it real.
- **Cart / account / checkout:** none (concept project). Bag and account icons open an enquiry email.

## Deploy
Vercel project in the Sans Brothers team. Every push to the preview branch redeploys; the stable alias `swarnadipa-sans-brothers.vercel.app` is re-pointed to each new preview deployment.
