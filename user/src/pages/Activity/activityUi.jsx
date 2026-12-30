import React from "react";

export const PAGE = 10;

// Tailwind classes shared by the two tabs
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))]";
export const SEARCH = "flex min-h-[44px] min-w-0 flex-[1_1_300px] items-center gap-[8px] rounded-[12px] border border-[rgba(var(--ln),.35)] px-[12px] py-0 text-muted focus-within:[outline:3px_solid_var(--acc2)] focus-within:outline-offset-[2px] to-720:flex-[1_1_100%] [&_input]:min-h-[42px] [&_input]:min-w-0 [&_input]:flex-1 [&_input]:border-0 [&_input]:bg-transparent [&_input]:text-[14px] [&_input]:text-ink [&_input]:[font-family:inherit] [&_input:not(:focus-visible)]:[outline:none] " + GLASS;
export const FIELD = "flex min-w-0 flex-[0_1_190px] flex-col gap-[4px] text-[12px] font-semibold text-muted to-720:flex-[1_1_calc(50%-5px)] [&>:is(input,select)]:min-h-[44px] [&>:is(input,select)]:w-full [&>:is(input,select)]:rounded-[12px] [&>:is(input,select)]:border [&>:is(input,select)]:border-[rgba(var(--ln),.35)] [&>:is(input,select)]:bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] [&>:is(input,select)]:px-[10px] [&>:is(input,select)]:py-0 [&>:is(input,select)]:text-[14px] [&>:is(input,select)]:text-em [&>:is(input,select)]:[font-family:inherit]";
export const HIDDEN = "absolute h-px w-px overflow-hidden whitespace-nowrap [clip:rect(0_0_0_0)]";
export const LINK = "cursor-pointer border-0 bg-transparent px-[4px] py-0 text-[13px] font-semibold text-em underline underline-offset-[3px]";
export const DAY_TITLE = "mx-0 mt-[18px] mb-[8px] flex items-center gap-[8px] font-heading text-[17px] font-semibold text-em";
export const FEED = "flex flex-col overflow-hidden rounded-[14px] border border-[rgba(var(--ln),.25)] [&>*+*]:border-t [&>*+*]:border-t-[rgba(var(--ln),.16)] " + GLASS;
export const ROW = "flex min-h-[52px] w-full cursor-pointer items-center gap-[12px] border-0 bg-transparent px-[14px] py-[10px] text-left text-ink [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] to-720:px-[12px]";
export const TIME = "flex-none text-[12px] whitespace-nowrap text-muted";
export const CHEVRON = "flex-none text-muted [transition:transform_.15s]";
export const CHEVRON_OPEN = " [transform:rotate(90deg)]";
export const SUMMARY = "mt-0 mr-[14px] mb-[12px] ml-[56px] flex w-[calc(100%-70px)] cursor-pointer items-center gap-[10px] rounded-[12px] border border-[rgba(var(--ln),.25)] bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] px-[12px] py-[10px] text-left text-ink [&:hover]:border-acc2 to-720:ml-[14px] to-720:w-[calc(100%-28px)]";
export const SUM_LIST = "m-0 grid min-w-0 flex-1 grid-cols-2 gap-x-[16px] gap-y-[6px] to-720:grid-cols-1";
export const SUM_LABEL = "text-[11px] text-muted";
export const SUM_VALUE = "m-0 text-[13px] font-semibold [overflow-wrap:anywhere]";
export const EMPTY_BOX = "mt-[8px] flex flex-col items-center gap-[12px] rounded-[14px] border border-dashed border-[rgba(var(--ln),.35)] px-[20px] py-[32px] text-center " + GLASS;
export const EMPTY_ICON = "flex size-[52px] items-center justify-center rounded-[50%] bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] text-gold";
export const EMPTY_TEXT = "m-0 max-w-[360px] text-muted";
const BTN = "inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-[8px] rounded-[12px] border px-[16px] py-0 text-[14px] font-semibold whitespace-nowrap no-underline ";
export const BTN_GHOST = BTN + "border-[rgba(var(--ln),.35)] text-em " + GLASS;
export const BTN_PRIMARY = BTN + "border-transparent bg-[#5a3cc0] text-white";
const PAGE_BTN = "min-h-[40px] min-w-[40px] cursor-pointer rounded-[10px] border px-[12px] py-0 text-[14px] font-semibold disabled:cursor-not-allowed disabled:opacity-45 ";
const PAGE_OFF = "border-[rgba(var(--ln),.35)] bg-transparent text-ink";
const PAGE_ON = "border-acc2 bg-[#5a3cc0] text-white";

// The small round-cornered icon in front of a row, with one colour per kind
export const KIND = "inline-flex size-[20px] flex-none items-center justify-center rounded-[6px] ";
const VIOLET = "bg-[rgba(var(--gl),.2)] text-em", GOLD = "bg-[rgba(var(--gd),.2)] text-gold", GREEN = "bg-[rgba(var(--gn),.2)] text-green";
export const KIND_COLOR = {
  question: GOLD, review: GOLD, call: GREEN, wallet: GREEN, appointment: VIOLET, remedy: VIOLET, general: VIOLET,
  chat: "bg-[rgba(var(--gl),.22)] text-em",
  subscription: "bg-[#5a3cc0] text-white",
  security: "bg-[rgba(240,120,120,.2)] text-red",
};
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
    <nav className="mt-[14px] flex flex-wrap items-center justify-between gap-x-[12px] gap-y-[8px]" aria-label="Pagination">
      <span className="text-[13px] text-muted">{"Page " + page + " of " + pages + " · " + total + " " + word}</span>
      <div className="flex flex-wrap gap-[6px]">
        <button className={PAGE_BTN + PAGE_OFF} disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        {Array.from({ length: pages }, (_, i) => (<button key={i} className={PAGE_BTN + (page === i + 1 ? PAGE_ON : PAGE_OFF)} aria-current={page === i + 1 ? "page" : undefined} aria-label={"Page " + (i + 1)} onClick={() => setPage(i + 1)}>{i + 1}</button>))}
        <button className={PAGE_BTN + PAGE_OFF} disabled={page === pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </nav>
  );
}
