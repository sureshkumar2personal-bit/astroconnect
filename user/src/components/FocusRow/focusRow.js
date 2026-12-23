import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./focusRow.css";

// Opening a page with ?focus=key1|key2 scrolls to the first row whose data-focus contains one of the keys
// (tried in order) and briefly highlights it. Rows list their keys space-separated: data-focus="act-17 t-2026-12-07-1050".

export const focusKeys = (search) =>
  (new URLSearchParams(search || (typeof window !== "undefined" ? window.location.search : "")).get("focus") || "")
    .split("|").map((k) => k.trim()).filter(Boolean);

// Index of the first item matching the earliest key that matches anything (for pages that must open the right page/tab first).
export const focusIndex = (items, tokensOf, keys) => {
  for (const k of keys) {
    const i = items.findIndex((x) => (tokensOf(x) || []).includes(k));
    if (i >= 0) return i;
  }
  return -1;
};

export function useFocusRow() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    const keys = focusKeys(search);
    if (!keys.length) return undefined;
    let tries = 0, timer = null, clear = null;
    const find = () => {
      for (const k of keys) {
        const el = document.querySelector('[data-focus~="' + k.replace(/"/g, "") + '"]');
        if (el) return el;
      }
      return null;
    };
    const tick = () => {
      const el = find();
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: el.offsetHeight > window.innerHeight * 0.6 ? "start" : "center" }); // a tall open row starts at its top
        el.classList.remove("focus-flash"); void el.offsetWidth; el.classList.add("focus-flash");
        clear = setTimeout(() => el.classList.remove("focus-flash"), 3200);
        return;
      }
      if (++tries < 25) timer = setTimeout(tick, 120); // wait up to ~3 s for the page to render the row
    };
    timer = setTimeout(tick, 150);
    return () => { clearTimeout(timer); clearTimeout(clear); };
  }, [pathname, search]);
}
