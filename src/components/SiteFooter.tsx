"use client";

import { useState } from "react";
import { CinemaMedia } from "./CinemaMedia";
import { VIDEOS } from "@/lib/videos";
import { CONTACT_EMAIL, mailto } from "@/lib/products";
import { scrollToId } from "@/lib/scroll";
import { ArrowUpRight } from "./Icons";

function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

const SB_LINKS = [
  { label: "Dribbble", href: "https://dribbble.com/sansbrothers" },
  { label: "Behance", href: "https://www.behance.net/sansbrothers" },
  { label: "Instagram", href: "https://www.instagram.com/hellosansbrothers/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/hello-sans-brothers/" },
  { label: "Contra", href: "https://contra.com/sansbrothers/work" },
];

function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "opening" | "sent">("idle");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
  return (
    <form
      className={`newsletter newsletter--${state}`}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) {
          setState("error");
          return;
        }
        // No newsletter backend for this concept project: the request is sent by email, never faked.
        setState("opening");
        window.location.href = mailto("Subscribe", `Please add ${email.trim()} to the Swarnadipa newsletter.`);
        window.setTimeout(() => setState("sent"), 900);
      }}
    >
      <label htmlFor="nl-email" className="newsletter__label">Your email</label>
      <div className="newsletter__field">
        <input
          id="nl-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          aria-invalid={state === "error"}
          aria-describedby="nl-msg"
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder=" "
        />
        <button type="submit" className="newsletter__submit" aria-label="Subscribe" data-magnetic disabled={state === "opening"}>
          {state === "opening" ? <span className="spinner" aria-hidden="true" /> : <ArrowUpRight size={22} />}
        </button>
      </div>
      <p id="nl-msg" className="newsletter__msg" role="status">
        {state === "error" && "Please enter a valid email address."}
        {state === "opening" && "Opening your email app…"}
        {state === "sent" && "Your email app has opened with the request. Send it to finish subscribing."}
      </p>
    </form>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer" data-footer>
      <div className="footer__main">
        <div className="footer__media" data-footer-media>
          <CinemaMedia
            src="/images/campaigns/footer-hand.jpg"
            alt="Hand wearing a marquise-diamond flower ring"
            sizes="(min-width:1024px) 50vw, 100vw"
            video={VIDEOS.footerHand}
            imgClassName="footer__img"
          />
        </div>

        <nav className="footer__links" aria-label="Footer" data-footer-links>
          <div className="footer__col">
            <a className="footer__head" href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }}><Roll>Home</Roll></a>
            <ul>
              <li><a href="#products" onClick={(e) => { e.preventDefault(); scrollToId("products"); }}><Roll>Product</Roll></a></li>
              <li><a href="#seasonal" onClick={(e) => { e.preventDefault(); scrollToId("seasonal"); }}><Roll>Shop</Roll></a></li>
              <li><a href={mailto("Custom design")}><Roll>Custom design</Roll></a></li>
            </ul>
          </div>
          <div className="footer__col" id="care">
            <p className="footer__head">Customer Care</p>
            <ul>
              <li><a href={mailto("Custom")}><Roll>Custom</Roll></a></li>
              <li><a href={mailto("Resize")}><Roll>Resize</Roll></a></li>
              <li><a href={mailto("Return")}><Roll>Return</Roll></a></li>
            </ul>
          </div>
        </nav>

        <div className="footer__subscribe">
          <h2 className="footer__title" data-split="chars">Subscribe Us</h2>
          <p className="footer__text">
            Subscribe to our newsletter for the latest collections and exclusive offers! Enjoy a 10% discount on your first purchase!
          </p>
          <Newsletter />
        </div>

        <div className="footer__contact">
          <p className="footer__clabel">Customer Care</p>
          <a className="footer__cvalue" href={`mailto:${CONTACT_EMAIL}`}><Roll>{CONTACT_EMAIL}</Roll></a>
        </div>
      </div>

      <div className="credit">
        <p className="credit__copy">©SWARNADIPA x SANS BROTHERS</p>
        <p className="credit__about">
          A concept project by{" "}
          <a href="https://www.sansbrothers.com/" target="_blank" rel="noopener noreferrer"><strong>Sans Brothers</strong></a>.{" "}
          Swarnadipa is a concept project and is not for sale. Product images are AI-generated or edited.
        </p>
        <p className="credit__enq">
          <span>Business enquiry</span>
          <a href="mailto:hello@sansbrothers.com">hello@sansbrothers.com</a>
        </p>
        <div className="credit__follow">
          <span>Follow Sans Brothers</span>
          <ul>
            {SB_LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer"><Roll>{l.label}</Roll></a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
}
