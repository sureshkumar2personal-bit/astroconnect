import React from "react";

export const PAGE = 10;
export const Svg = ({ d, size = 18, w = 2 }) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{d}</svg>
);
export const KI = {
  question: <path d="M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z" />,
  appointment: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  call: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  subscription: <path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z" />,
  remedy: <path d="M12 21c-5-3-8-7-8-12 4 0 6.5 1.5 8 4 1.5-2.5 4-4 8-4 0 5-3 9-8 12z" />,
  review: <path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />,
  wallet: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M16 14.5h2" /></>,
  security: <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />,
  general: <><path d="M6 8a6 6 0 0112 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 004 0" /></>,
};
export const Ic = {
  chev: <Svg size={16} w={2.2} d={<path d="M9 18l6-6-6-6" />} />,
  search: <Svg d={<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>} />,
  star: <Svg size={24} d={<path d="M12 2l2.4 6.6L21 11l-6.6 2.4L12 20l-2.4-6.6L3 11l6.6-2.4z" />} />,
};
// Today / Yesterday / This Week / Earlier headings for the rows on one page.
export function groupByDay(items, keyOf, today, weekStartKey, dayDiff) {
  const wk = weekStartKey(today), G = [["Today", []], ["Yesterday", []], ["This Week", []], ["Earlier", []]];
  items.forEach((r) => { const k = keyOf(r), d = dayDiff(today, k); G[d <= 0 ? 0 : d === 1 ? 1 : k >= wk ? 2 : 3][1].push(r); });
  return G.filter((g) => g[1].length).map((g) => ({ title: g[0], items: g[1] }));
}
export function Pager({ page, pages, total, word, setPage }) {
  if (total <= PAGE) return null;
  return (
    <nav className="ax-pager" aria-label="Pagination">
      <span className="ax-muted ax-sm">{"Page " + page + " of " + pages + " · " + total + " " + word}</span>
      <div className="ax-pages">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        {Array.from({ length: pages }, (_, i) => (<button key={i} aria-current={page === i + 1 ? "page" : undefined} aria-label={"Page " + (i + 1)} onClick={() => setPage(i + 1)}>{i + 1}</button>))}
        <button disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </nav>
  );
}
