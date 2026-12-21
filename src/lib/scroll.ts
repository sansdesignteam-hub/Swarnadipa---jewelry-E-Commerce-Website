type LenisLike = { scrollTo: (t: Element | number, o?: object) => void };

export function scrollToId(id: string) {
  const lenis = (window as unknown as { __lenis?: LenisLike }).__lenis;
  if (id === "top") {
    if (lenis) lenis.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }
  const el = document.getElementById(id);
  if (!el) return;
  const offset = -(document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0);
  if (lenis) lenis.scrollTo(el, { offset, duration: 1.6 });
  else el.scrollIntoView({ behavior: "smooth" });
  // move focus for keyboard users without scrolling again
  if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}
