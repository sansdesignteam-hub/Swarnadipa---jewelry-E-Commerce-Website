"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/** Contextual label cursor, shown only over media zones marked data-cursor. Fine pointers only. */
export function Cursor() {
  const el = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    setEnabled(mq.matches);
    if (!mq.matches || !el.current) return;
    const node = el.current;
    const xTo = gsap.quickTo(node, "x", { duration: 0.45, ease: "power3.out" });
    const yTo = gsap.quickTo(node, "y", { duration: 0.45, ease: "power3.out" });
    const move = (e: PointerEvent) => {
      xTo(e.clientX);
      yTo(e.clientY);
      const t = (e.target as Element | null)?.closest?.("[data-cursor]") as HTMLElement | null;
      if (t) {
        setLabel(t.dataset.cursor || "");
        node.classList.add("is-on");
      } else node.classList.remove("is-on");
    };
    const leave = () => node.classList.remove("is-on");
    // While scrolling, the element under a still pointer changes: re-check it so the label never lingers
    let px = -1, py = -1;
    const track = (e: PointerEvent) => { px = e.clientX; py = e.clientY; };
    const rescan = () => {
      if (px < 0) return;
      const t = document.elementFromPoint(px, py)?.closest("[data-cursor]") as HTMLElement | null;
      if (t) { setLabel(t.dataset.cursor || ""); node.classList.add("is-on"); } else node.classList.remove("is-on");
    };
    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("scroll", rescan, { passive: true });
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointermove", track);
      window.removeEventListener("scroll", rescan);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={el} className="cursor" aria-hidden="true" style={{ display: enabled ? undefined : "none" }}>
      {/* GSAP owns the outer transform (position); the disc scales on its own so the two never fight */}
      <span className="cursor__disc">{label}</span>
    </div>
  );
}
