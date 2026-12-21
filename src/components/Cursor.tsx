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
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={el} className="cursor" aria-hidden="true" style={{ display: enabled ? undefined : "none" }}>
      {label}
    </div>
  );
}
