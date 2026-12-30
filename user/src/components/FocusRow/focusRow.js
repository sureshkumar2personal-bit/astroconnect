import { useEffect, useRef } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Opening a page with ?focus=key1|key2 scrolls to the first row whose data-focus contains one of the keys
// (tried in order) and briefly highlights it (focus-flash in styles/tailwind.css). Rows list their keys space-separated: data-focus="act-17 t-2026-12-07-1050".
// With &all=1 the row of each key is highlighted (e.g. all remedies due today); the page scrolls to the top one.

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

// Returns a key that changes each time a link with ?focus= is followed. The routes use it to open the page fresh,
// so the link also works when that page is already open with a filter, another page of the list or a closed row.
export function useFocusRow() {
  const { pathname, search, key, state } = useLocation();
  const type = useNavigationType();
  const link = useRef("");
  if (type === "PUSH" && !state && focusKeys(search).length) link.current = key;
  const linkKey = link.current;
  useEffect(() => {
    const keys = focusKeys(search);
    if (!keys.length) return undefined;
    let tries = 0, timer = null, clear = null;
    const every = new URLSearchParams(search).get("all") === "1";
    const find = () => {
      if (every) {
        const els = keys.map((k) => document.querySelector('[data-focus~="' + k.replace(/"/g, "") + '"]')).filter(Boolean)
          .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
        return els.length ? els : null;
      }
      for (const k of keys) {
        const el = document.querySelector('[data-focus~="' + k.replace(/"/g, "") + '"]');
        if (el) return [el];
      }
      return null;
    };
    const tick = () => {
      const els = find();
      if (els) {
        const el = els[0];
        el.scrollIntoView({ behavior: "smooth", block: el.offsetHeight > window.innerHeight * 0.6 ? "start" : "center" }); // a tall open row starts at its top
        els.forEach((x) => { x.classList.remove("focus-flash"); void x.offsetWidth; x.classList.add("focus-flash"); });
        clear = setTimeout(() => els.forEach((x) => x.classList.remove("focus-flash")), 3200);
        return;
      }
      if (++tries < 25) timer = setTimeout(tick, 120); // wait up to ~3 s for the page to render the row
    };
    timer = setTimeout(tick, 150);
    return () => { clearTimeout(timer); clearTimeout(clear); };
  }, [pathname, search, linkKey]);
  return linkKey;
}
