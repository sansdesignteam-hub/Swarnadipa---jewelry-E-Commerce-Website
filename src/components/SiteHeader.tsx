"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bag, Search, User } from "./Icons";
import { CATEGORIES, PRODUCTS, mailto, productsIn } from "@/lib/products";
import { useStage } from "./StageContext";
import { scrollToId } from "@/lib/scroll";

function Roll({ children }: { children: string }) {
  return (
    <span className="roll" data-text={children}>
      <span>{children}</span>
    </span>
  );
}

export function SiteHeader() {
  const { setCategory, openProduct } = useStage();
  const [menuOpen, setMenuOpen] = useState(false); // product dropdown (desktop)
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [compact, setCompact] = useState(false);
  const dropRef = useRef<HTMLDivElement>(null);
  const productBtn = useRef<HTMLButtonElement>(null);
  const searchBtn = useRef<HTMLButtonElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const burger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Esc closes whatever is open and returns focus to its trigger (A2)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
        productBtn.current?.focus();
      }
      if (searchOpen) {
        setSearchOpen(false);
        searchBtn.current?.focus();
      }
      if (mobileOpen) {
        setMobileOpen(false);
        burger.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen, searchOpen, mobileOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!dropRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menuOpen]);

  useEffect(() => {
    if (searchOpen) searchInput.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    document.documentElement.classList.toggle("menu-locked", mobileOpen);
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis;
    if (mobileOpen) lenis?.stop();
    else lenis?.start();
  }, [mobileOpen]);

  const goCategory = (id: (typeof CATEGORIES)[number]["id"]) => {
    setCategory(id);
    setMenuOpen(false);
    setMobileOpen(false);
    scrollToId("products");
  };

  const results =
    query.trim().length > 0
      ? PRODUCTS.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6)
      : [];

  return (
    <header className={`site-header${compact ? " is-compact" : ""}${mobileOpen ? " is-open" : ""}`}>
      <div className="site-header__bar">
        <nav className="site-header__nav" aria-label="Primary">
          <div className="dropdown" ref={dropRef}>
            <button
              ref={productBtn}
              className="nav-link"
              aria-expanded={menuOpen}
              aria-controls="product-menu"
              onClick={() => setMenuOpen((v) => !v)}
              data-nav-item
            >
              <Roll>Product</Roll>
              <ArrowUpRight className="nav-link__icon" />
            </button>
            <ul id="product-menu" className={`dropdown__menu${menuOpen ? " is-open" : ""}`} hidden={!menuOpen}>
              {CATEGORIES.map((c, i) => (
                <li key={c.id} style={{ "--i": i } as React.CSSProperties}>
                  <button className="dropdown__item" onClick={() => goCategory(c.id)}>
                    <span>{c.label}</span>
                    <span className="dropdown__count">{productsIn(c.id).length}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <a className="nav-link" href="#values" onClick={(e) => { e.preventDefault(); scrollToId("values"); }} data-nav-item>
            <Roll>Our Material</Roll>
            <ArrowUpRight className="nav-link__icon" />
          </a>
          <a className="nav-link" href="#care" onClick={(e) => { e.preventDefault(); scrollToId("care"); }} data-nav-item>
            <Roll>Care Guide</Roll>
            <ArrowUpRight className="nav-link__icon" />
          </a>
        </nav>

        <button
          ref={burger}
          className="burger"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
          onClick={() => setMobileOpen((v) => !v)}
        >
          <span />
          <span />
        </button>

        <a className="site-header__logo" href="#top" aria-label="Swarnadipa, back to top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }} data-nav-item>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/logomark.svg" alt="" width={40} height={35} />
          <span>Swarnadipa</span>
        </a>

        <div className="site-header__icons">
          <button ref={searchBtn} className="icon-btn" aria-label="Search products" aria-expanded={searchOpen} aria-controls="site-search" onClick={() => setSearchOpen((v) => !v)} data-nav-item>
            <Search />
          </button>
          <a className="icon-btn hide-sm" href={mailto("Account")} aria-label="Account enquiry by email" data-nav-item>
            <User />
          </a>
          <a className="icon-btn" href={mailto("Bag")} aria-label="Order enquiry by email" data-nav-item>
            <Bag />
          </a>
        </div>
      </div>

      <div id="site-search" className={`site-search${searchOpen ? " is-open" : ""}`} hidden={!searchOpen}>
        <label className="sr-only" htmlFor="site-search-input">Search jewelry</label>
        <input
          ref={searchInput}
          id="site-search-input"
          type="search"
          placeholder="Search rings, earings, necklace…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoComplete="off"
        />
        {query.trim() && (
          <ul className="site-search__results" aria-live="polite">
            {results.length === 0 && <li className="site-search__empty">No pieces match “{query}”.</li>}
            {results.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    setSearchOpen(false);
                    setQuery("");
                    openProduct(p.id, { scroll: true, returnFocus: searchBtn.current });
                  }}
                >
                  <span>{p.name}</span>
                  <span className="site-search__price">{p.price}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div id="mobile-menu" className="mobile-menu" hidden={!mobileOpen}>
        <p className="mobile-menu__label">Product</p>
        <ul>
          {CATEGORIES.map((c) => (
            <li key={c.id}>
              <button onClick={() => goCategory(c.id)}>{c.label}</button>
            </li>
          ))}
        </ul>
        <ul className="mobile-menu__secondary">
          <li>
            <a href="#values" onClick={(e) => { e.preventDefault(); setMobileOpen(false); scrollToId("values"); }}>Our Material</a>
          </li>
          <li>
            <a href="#care" onClick={(e) => { e.preventDefault(); setMobileOpen(false); scrollToId("care"); }}>Care Guide</a>
          </li>
          <li>
            <a href={mailto("Account")}>Account</a>
          </li>
        </ul>
      </div>
    </header>
  );
}
