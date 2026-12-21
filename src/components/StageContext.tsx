"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { Category } from "@/lib/products";
import { getProduct } from "@/lib/products";

type StageState = {
  category: Category;
  setCategory: (c: Category) => void;
  activeId: string | null;
  /** Show a product in the product stage. Pass the same id again to close it. */
  openProduct: (id: string, opts?: { scroll?: boolean; returnFocus?: HTMLElement | null }) => void;
  closeProduct: () => void;
  returnFocus: HTMLElement | null;
};

const Ctx = createContext<StageState | null>(null);

export function StageProvider({ children }: { children: React.ReactNode }) {
  const [category, setCategory] = useState<Category>("rings");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [returnFocus, setReturnFocus] = useState<HTMLElement | null>(null);

  const closeProduct = useCallback(() => setActiveId(null), []);

  const openProduct = useCallback<StageState["openProduct"]>((id, opts) => {
    setReturnFocus(opts?.returnFocus ?? null);
    setActiveId((cur) => (cur === id && !opts?.scroll ? null : id));
    if (opts?.scroll) {
      const p = getProduct(id);
      if (p.category !== "bracelet") setCategory(p.category);
      const el = document.getElementById("products-stage");
      if (el) {
        const lenis = (window as unknown as { __lenis?: { scrollTo: (t: Element, o?: object) => void } }).__lenis;
        const offset = -Math.round(window.innerHeight * 0.12);
        if (lenis) lenis.scrollTo(el, { offset, duration: 1.4 });
        else el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }
  }, []);

  const value = useMemo(
    () => ({ category, setCategory, activeId, openProduct, closeProduct, returnFocus }),
    [category, activeId, openProduct, closeProduct, returnFocus],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStage() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStage outside StageProvider");
  return v;
}
