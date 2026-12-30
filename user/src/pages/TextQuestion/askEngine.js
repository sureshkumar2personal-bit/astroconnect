import { holdChoices, takeChoices, balanceText, shortText, PAY } from "../../components/WalletPay/WalletPay";
import { getPerkQuestions } from "../../data/perkStore";
import { totalErr, sumBytes, limitText } from "../../data/uploadLimits";
import { planBadgeHtml } from "../../components/AstroRibbons/AstroRibbons";
import { photoOf } from "../../components/AstroAvatar/AstroAvatar";
import { TOAST } from "../../components/Toast/Toast";

/* ---------- Styles: Tailwind classes used in more than one place below. Colours such as --surface and --line are set on the page wrapper (ROOT in TextQuestion.jsx). ---------- */
const CTA = "bg-[linear-gradient(90deg,var(--cta1),var(--cta2))]";
const BTN = "inline-flex cursor-pointer items-center justify-center gap-[8px] font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 ";
const MD = BTN + "rounded-[10px] px-[16px] py-[10px] text-[14px] max-[700px]:min-h-[44px] ";
const SM = BTN + "rounded-[8px] px-[12px] py-[7px] text-[13px] max-[700px]:min-h-[44px] ";
const SLIM = BTN + "min-h-[36px] rounded-[10px] px-[14px] py-0 text-[14px] "; // in the banner of an answer
const FILL = "border-0 bg-transparent text-(--ctaink) [&:hover:not(:disabled)]:brightness-[1.06] " + CTA;
const LINED = "border border-solid border-(color:--line-2) bg-transparent text-em [&:hover]:bg-(--surface-2)";
const RED = "border border-solid border-[#c0392b] bg-[#c0392b] text-white [&:hover]:bg-[#a93226]";
const PRIMARY = MD + FILL, GHOST = MD + LINED, GHOST_SM = SM + LINED;
const LINK0 = "cursor-pointer border-0 bg-transparent font-semibold ";
const LINK = LINK0 + "px-[4px] py-[6px] text-green";
const LINK_SM = LINK0 + "px-[2px] py-[4px] text-[12.5px] ";
const GLASS = "[backdrop-filter:blur(12px)_saturate(1.15)] ";
const BOX = "rounded-[14px] border border-(color:--line) p-[14px] ";
const PANEL = BOX + "bg-(--surface) " + GLASS;
const CUT = "overflow-hidden text-ellipsis whitespace-nowrap ";
const CHIP = "chip inline-flex items-center rounded-[99px] border-(color:--line) bg-(--surface) px-[11px] py-[5px] text-[12.5px] font-semibold text-muted [&:hover]:bg-(--surface) aria-pressed:border-transparent! aria-pressed:bg-transparent! aria-pressed:bg-[linear-gradient(90deg,var(--cta1),var(--cta2))]! aria-pressed:bg-origin-border! aria-pressed:text-(--ctaink) aria-pressed:shadow-none! aria-pressed:[backdrop-filter:none]! ";
const STAR = "size-[44px] cursor-pointer rounded-[10px] border border-solid text-[24px] ";
const STAR_ON = "border-[#f5b301] bg-[rgba(245,179,1,.14)] text-[#f5b301]", STAR_OFF = "border-(color:--line-2) bg-(--surface) text-(--line-2)";
/* Status marks */
const PILL = "inline-flex items-center gap-[6px] rounded-[99px] px-[10px] py-[3px] text-[12.5px] font-semibold whitespace-nowrap before:size-[6px] before:rounded-[50%] before:bg-current before:content-[''] ";
const AMBER = "bg-(--amber-soft) text-(--amber)", GREEN = "bg-(--teal-soft) text-green", BLUE = "bg-(--blue-soft) text-(--blue)", ROSE = "bg-(--red-soft) text-red", GREY = "bg-(--grey-soft) text-subtle";
const SPECIAL = "inline-flex items-center gap-[4px] rounded-[6px] bg-(--gold-soft) px-[7px] py-[2px] text-[11.5px] font-bold whitespace-nowrap text-em";
const OFF = "inline-block rounded-[6px] bg-green px-[7px] py-[2px] font-bold text-[#0a2a1a] light:text-white ";
const DONE = "mt-[4px] block text-[12px] leading-[1.25] font-semibold ";
/* Filters and lists */
const FILTERS = "mb-[12px] grid grid-cols-[1fr_1fr] gap-[8px] ";
const SEARCH = "col-span-full flex items-center gap-[8px] rounded-[10px] border border-(color:--line) bg-(--surface) px-[12px] focus-within:border-acc2 min-[760px]:col-auto [&>svg]:size-[16px] [&>svg]:flex-none [&>svg]:text-muted " + GLASS;
const SEARCH_IN = "w-full min-w-0 border-0 bg-transparent px-0 py-[10px] outline-none! max-[700px]:text-[16px]";
const SELECT = "w-full min-w-0 cursor-pointer appearance-none rounded-[10px] border border-solid border-(color:--line) bg-(--surface) bg-[url(data:image/svg+xml,%3Csvg%20xmlns=%27http://www.w3.org/2000/svg%27%20width=%2712%27%20height=%2712%27%20viewBox=%270%200%2024%2024%27%20fill=%27none%27%20stroke=%27%23999%27%20stroke-width=%272.5%27%3E%3Cpath%20d=%27m6%209%206%206%206-6%27/%3E%3C/svg%3E)] bg-[position:right_10px_center] bg-no-repeat py-[9px] pr-[30px] pl-[12px] text-[14px] max-[700px]:text-[16px] " + GLASS;
const COUNT = "mx-[2px] mt-0 mb-[8px] flex items-center justify-between text-[13px] text-muted";
const LIST = "overflow-hidden rounded-[14px] border border-(color:--line) bg-(--surface) " + GLASS;
const EMPTY = "px-[16px] py-[36px] text-center text-muted", EMPTY_H = "mb-[6px] text-[18px]";
/* One line of a list; on a computer the cells become table columns */
const HEAD = "hidden gap-[12px] border-b border-b-(color:--line) bg-(--surface-2) px-[14px] py-[10px] text-[12.5px] font-semibold text-muted min-[860px]:grid ";
const Q_COLS = "min-[860px]:grid-cols-[minmax(210px,1.7fr)_.85fr_.9fr_1.15fr_.7fr_1.35fr_28px] min-[860px]:[grid-template-areas:'a_id_cat_dt_amt_s_ch'] ";
const P_COLS = "min-[860px]:grid-cols-[minmax(220px,1.8fr)_.8fr_.95fr_.8fr_1.05fr_1fr_28px] min-[860px]:[grid-template-areas:'a_id_dt_sl_ex_s_ch'] ";
/* A row opened from Home glows (focusRow.js adds focus-flash): the list clips an outer glow, so it is drawn inside the row */
const ROW = "scroll-mt-[110px]! border-t-(color:--line) [&+&]:border-t [&.focus-flash]:animate-none [&.focus-flash]:shadow-none [&.focus-flash]:after:pointer-events-none [&.focus-flash]:after:absolute [&.focus-flash]:after:inset-0 [&.focus-flash]:after:z-1 [&.focus-flash]:after:animate-[tq-flash_3.2s_ease-out_1] [&.focus-flash]:after:rounded-[4px] [&.focus-flash]:after:shadow-[inset_0_0_0_3px_#f6c244,inset_0_0_24px_rgba(246,194,68,.45)] motion-reduce:[&.focus-flash]:after:animate-none";
const LINE = "grid w-full cursor-pointer grid-cols-[1fr_1fr_auto] items-center gap-x-[12px] gap-y-[8px] rounded-none border-0 bg-transparent px-[14px] py-[13px] text-start focus-visible:-outline-offset-2 aria-expanded:bg-(--surface-2) min-[860px]:gap-y-[12px] min-[860px]:py-[12px] [&:hover:not([aria-expanded=true])]:bg-[color-mix(in_srgb,var(--surface-2)_55%,transparent)] ";
const WHO = "flex min-w-0 items-center gap-[10px] [grid-area:a]", WHO_B = "block font-semibold text-em " + CUT, WHO_S = "block " + CUT;
const CELL = "min-w-0 text-[13.5px] [&>small]:block ";
const LBL = "block text-[11.5px] text-muted min-[860px]:hidden";
const NUM = "tabular-nums tracking-[.01em]";
const RIGHT = "justify-self-end text-right min-[860px]:justify-self-start min-[860px]:text-left ";
const STATUS = "justify-self-end [grid-area:s] min-[860px]:justify-self-start";
const CHEV = "grid size-[28px] place-items-center justify-self-end rounded-[8px] text-muted [grid-area:ch] [transition:transform_.25s] [[aria-expanded=true]>&]:[transform:rotate(180deg)]";
const FOLD = "grid grid-rows-[0fr] [transition:grid-template-rows_.28s_ease] [[aria-expanded=true]+&]:grid-rows-[1fr]", FOLD_IN = "min-h-0 overflow-hidden";
/* The opened part of a row */
const DETAIL = "relative grid grid-cols-[minmax(0,1fr)] gap-[14px] bg-(--surface-2) px-[14px] pt-[4px] pb-[18px] min-[860px]:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] min-[860px]:pr-[18px] min-[860px]:pl-[58px]";
const FULL = "min-[860px]:col-span-full";
const SEC = "relative min-w-0 rounded-[12px] border border-(color:--line) bg-(--surface) p-[14px] wrap-anywhere [&_p]:max-w-[72ch] [&_p]:leading-[1.6]", SEC_H = "mb-[8px] text-[16px]";
const TL = "relative pb-[12px] pl-[22px] last:pb-0 before:absolute before:rounded-[50%] before:content-[''] after:absolute after:top-[18px] after:bottom-0 after:left-[8px] after:w-px after:bg-(--line-2) after:content-[''] last:after:hidden before:top-[7px] ";
const DOT = "before:left-[4px] before:size-[9px] ";
const TL_DOT = {"": DOT + "before:bg-green", alert: DOT + "before:bg-red", muted: DOT + "before:bg-(--line-2)", next: "before:left-[3.5px] before:size-[10px] before:border-2 before:border-(color:--amber) before:bg-(--surface)"};
const FILES = "flex flex-wrap gap-[8px]";
const FILE = "inline-flex max-w-full items-center gap-[8px] rounded-[9px] border border-(color:--line) bg-(--surface-2) px-[10px] py-[6px] text-[13px] [&>small]:whitespace-nowrap [&>span]:overflow-hidden [&>span]:text-ellipsis [&>span]:whitespace-nowrap [&>svg]:size-[16px] [&>svg]:flex-none [&>svg]:text-acc2";
const THUMBS = "flex flex-wrap items-start gap-[10px]";
const KV = "m-0 grid grid-cols-[auto_1fr] gap-x-[16px] gap-y-[6px] text-[14px] [&_dd]:m-0 [&_dd]:min-w-0 [&_dd]:font-medium [&_dd]:wrap-anywhere [&_dt]:text-muted";
const NOTE = "flex items-start gap-[10px] rounded-[10px] px-[12px] py-[10px] text-[13.5px] leading-[1.5] text-ink [&>svg]:mt-px [&>svg]:size-[18px] [&>svg]:flex-none ";
const NOTE_GREEN = NOTE + "bg-(--teal-soft) [&>svg]:text-green", NOTE_AMBER = NOTE + "bg-(--amber-soft) [&>svg]:text-(--amber)", NOTE_RED = NOTE + "bg-(--red-soft) [&>svg]:text-red", NOTE_GOLD = NOTE + "bg-(--gold-soft) [&>svg]:text-em";
const BANNER = "col-span-full flex flex-wrap items-center justify-between gap-[14px] rounded-[12px] border px-[14px] py-[12px] [&_span]:block [&_span]:max-w-[560px] [&_span]:text-[13.5px] [&_span]:text-muted [&>div>b]:block ";
const CALM = BANNER + "border-(color:--line-2) [&>div>b]:text-ink ";
const WARN = BANNER + "border-[rgba(246,194,68,.65)] border-l-[4px] border-l-[#f6c244] bg-[rgba(246,194,68,.14)] before:flex-none before:text-[22px] before:leading-none before:text-acc2 before:content-['⚠'] [&>div>b]:text-acc2 [&>div:first-of-type]:min-w-0 [&>div:first-of-type]:flex-1";
const INLINE = "ml-auto flex flex-col items-end gap-[6px]";
/* The small window with the full text, or the rating, in the middle of the opened part */
const POP = "z-5 rounded-[12px] border border-(color:--line-2) bg-(--surface) px-[12px] py-[10px] text-ink [backdrop-filter:blur(10px)] ";
const POP_MID = "absolute top-[50%] left-[50%] w-[min(560px,92%)] shadow-[0_14px_40px_rgba(0,0,0,.35)] [transform:translate(-50%,-50%)] ";
const POP_HEAD = "mb-[4px] flex items-center justify-between gap-[8px]";
/* Buying */
const LOCK = "flex items-center gap-[6px] text-[13px] text-muted [&>svg]:size-[14px] ";
const PRICE_S = "text-[12.5px] text-muted", PRICE_NOW = "text-[15px] font-bold text-em";
const STEPPER = "inline-flex items-center overflow-hidden rounded-[10px] border border-(color:--line-2) bg-(--surface) [&>button]:size-[36px] [&>button]:cursor-pointer [&>button]:border-0 [&>button]:bg-transparent [&>button]:text-[18px] [&>button]:text-em [&>button:disabled]:cursor-not-allowed [&>button:disabled]:opacity-30 [&>output]:min-w-[34px] [&>output]:text-center [&>output]:font-bold ";
const SUM = "mb-[12px] grid gap-[4px] pt-[10px] text-[14px] [border-top:1px_dashed_var(--line-2)] ";
const SUM_ROW = "flex justify-between gap-[12px] ", SUM_TOTAL = SUM_ROW + "pt-[4px] text-[16px] font-bold text-em";
/* Windows. data-still: the window was already open, so its content changes without fading in again. */
const SCRIM = "fixed inset-0 flex justify-center bg-[rgba(10,6,28,.6)] animate-[tq-fade_.18s_ease] ";
const ASK = SCRIM + "z-60 items-center p-[20px]"; // a short question on top of the window
const ASK_BOX = "grid w-full max-w-[400px] animate-[tq-up_.2s_ease] gap-[14px] rounded-[16px] bg-(--surf) p-[20px]", ASK_ROW = "flex justify-end gap-[8px]";
const ICON = "grid size-[34px] flex-none cursor-pointer place-items-center rounded-[10px] border-0 bg-(--surface-2) text-ink disabled:cursor-not-allowed disabled:opacity-40 [&>svg]:size-[18px] ";
const HALVES = "flex gap-[8px] [&>button]:flex-1";
const OK = "grid justify-items-center gap-[6px] px-0 py-[4px] text-center", OK_IC = "grid size-[52px] place-items-center rounded-[50%] bg-(--teal-soft) text-green [&>svg]:size-[26px]";
/* The question form */
const FIELD = "grid gap-[6px]";
const LABEL = "flex items-baseline justify-between gap-[8px] text-[14px] font-semibold", LABEL_S = "flex items-baseline justify-between gap-[8px] text-[13px] font-medium";
const INPUT0 = "w-full min-w-0 rounded-[10px] border border-solid border-(color:--line-2) bg-(--surface) px-[12px] py-[10px] focus:border-acc2 focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--acc2)_20%,transparent)] focus:outline-none max-[700px]:text-[16px] ";
const INPUT = INPUT0 + "max-[700px]:min-h-[44px]";
const TAG = "ml-[6px] inline-block rounded-[6px] border border-(color:--line) bg-(--surface-2) px-[6px] py-px text-[11.5px] font-semibold tracking-[.04em] text-muted";
const RADIO = "relative row-span-2 size-[18px] rounded-[50%] border-[1.5px] border-(color:--line-2) group-aria-checked:border-green group-aria-checked:after:absolute group-aria-checked:after:inset-[3px] group-aria-checked:after:rounded-[50%] group-aria-checked:after:bg-green group-aria-checked:after:content-['']";
const ADD = "flex cursor-pointer items-center justify-center gap-[8px] rounded-[10px] border-[1.5px] border-dashed border-(color:--line-2) bg-transparent px-[12px] py-[10px] text-[13.5px] font-semibold text-em disabled:cursor-not-allowed disabled:opacity-45";
const CHECK = "flex cursor-pointer items-center gap-[8px] text-[13.5px] [&>input]:m-0 [&>input]:size-[18px] [&>input]:flex-none [&>input]:accent-green";
const ITEM = "flex min-w-0 items-center gap-[10px] rounded-[10px] border px-[10px] py-[8px] ";
const ITEM_IC = "grid size-[34px] flex-none place-items-center overflow-hidden rounded-[7px] bg-(--surface-2) text-em [&>img]:size-full [&>img]:object-cover [&>svg]:size-[18px]";
const ITEM_T = "min-w-0 flex-1 [&>b]:block [&>b]:overflow-hidden [&>b]:text-[13.5px] [&>b]:font-semibold [&>b]:text-ellipsis [&>b]:whitespace-nowrap [&>small]:block";
const TEXTAREA = "resize-y rounded-[10px] border border-solid border-(color:--line-2) bg-(--surface) px-[12px] py-[10px] font-normal";
const counterCls = (n) => "text-[12.5px] font-medium " + (n >= 1000 ? "text-red" : n >= 900 ? "text-(--amber)" : "text-muted");
/* Ported from the approved "Ask an Astrologer" prototype. The sample questions, slots and campaigns are local to this screen; the astrologers are the app's own. */
// Bought slots and asked questions are saved in the browser, like the Wallet balance that pays for them.
const KEY = "ac-tq-v1";
const loadSaved = () => {
  try { const s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && Array.isArray(s.purs) && Array.isArray(s.qs)) return { used: {}, ...s }; } catch (e) { /* unreadable storage */ }
  return { purs: [], qs: [], used: {} };
};
const storeSaved = (s) => {
  try { localStorage.setItem(KEY, JSON.stringify(s)); }
  catch (e) { // attached pictures can be too big for the browser storage: keep the question without them
    try { localStorage.setItem(KEY, JSON.stringify({ ...s, qs: s.qs.map((q) => ({ ...q, files: [] })) })); } catch (e2) { /* storage unavailable */ }
  }
};

// pay: the app's Wallet (see TextQuestion.jsx).
// shared: answered questions kept in the app's own records (also used by Home); save(id, patch) writes a rating or dispute back.
// shared.slots: paid slots from the app's records, one question each; useSlot(id) marks one as used.
// shared.rate: open the rating box of the linked question; complain(id) opens the Platform Complaint window; remedy(id) opens the Remedy Tracker.
// shared.astros: every astrologer of the app with the user's subscription; shared.pick: the one opened from a profile, selected in Ask New;
// shared.subFrom: the lowest plan price; subscribe(id) opens the app's Subscribe window. stop.sync updates the astrologers and slots.
export function mountAsk(root,initialTab,openId,onTab,pay,shared){
const $id=id=>root.querySelector('#'+CSS.escape(id));
const cleanups=[];
const on=(t,fn)=>{ root.addEventListener(t,fn); cleanups.push(()=>root.removeEventListener(t,fn)); };
const onDoc=(t,fn)=>{ document.addEventListener(t,fn); cleanups.push(()=>document.removeEventListener(t,fn)); };

const NOW = new Date();
const DAY = 864e5, HR = 36e5;
const ago = (d,h=0)=> new Date(NOW.getTime() - d*DAY - h*HR);
const ahead = d => new Date(NOW.getTime() + d*DAY);
const at = (dAgo,hh,mm)=>{const x=ago(dAgo);x.setHours(hh,mm||0,0,0);return x;};
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fD = d => d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const fT = d => d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
const fDT = d => fD(d)+', '+fT(d);
const inr = n => '₹'+Math.round(n).toLocaleString('en-IN');
const disc = (b,p)=> Math.round(b*(1-(p||0)/100));
const rnd = n => Math.floor(Math.random()*Math.pow(10,n)).toString().padStart(n,'0');
/* Question types: General and Personal only. Regular / Special is a campaign type, not a question type. */
const TYPE = {
  general:{name:'General question', d:'One focused question on any part of life.'},
  personal:{name:'Personal question', d:'A deeper reading based on your birth chart.'}
};
const CATS = ['Marriage','Career','Health','Wealth','Family','Education'];
/* The browse chips show four categories; the rest sit behind Others until it is expanded. */
const MAIN_CATS = CATS.slice(0,4), OTHER_CATS = CATS.slice(4);
const LANGS = ['English','Tamil','Tanglish'];

/* ---------- Sample images (inline, prototype only) ---------- */
const svgURI = s => 'data:image/svg+xml,'+encodeURIComponent(s);
const IMG_CHART = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'><rect width='160' height='120' fill='#F6EEDC'/><g fill='none' stroke='#7E5F1C' stroke-width='1.2'><rect x='20' y='10' width='120' height='100'/><path d='M50 10v100M110 10v100M80 10v25M80 85v25M20 35h120M20 85h120M20 60h30M110 60h30'/></g><text x='80' y='58' font-size='10' text-anchor='middle' fill='#1C2B4A' font-family='Georgia'>Rasi</text><text x='80' y='71' font-size='7' text-anchor='middle' fill='#7E5F1C' font-family='Georgia'>chart scan</text><g font-size='7' fill='#1C2B4A' font-family='Georgia'><text x='26' y='26'>Gu</text><text x='86' y='26'>Sa</text><text x='116' y='50'>Ma</text><text x='56' y='100'>Su Bu</text><text x='26' y='76'>Ra</text></g></svg>`);
const IMG_TAROT = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'><rect width='160' height='120' fill='#1C2B4A'/><g fill='#F6EEDC' stroke='#C9A55A' stroke-width='1.5'><rect x='22' y='22' width='34' height='60' rx='3'/><rect x='63' y='16' width='34' height='60' rx='3'/><rect x='104' y='22' width='34' height='60' rx='3'/></g><g fill='#A9822F'><circle cx='39' cy='52' r='6'/><path d='M80 34l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z'/><path d='M121 44a8 8 0 1 0 0 16a6 6 0 1 1 0-16z'/></g><text x='80' y='102' font-size='8' text-anchor='middle' fill='#E7C77F' font-family='Georgia'>Family spread, three cards</text></svg>`);
const IMG_NAVAMSA = svgURI(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 120'><rect width='160' height='120' fill='#FFFDF8'/><g fill='none' stroke='#1D756D' stroke-width='1.2'><rect x='30' y='10' width='100' height='100'/><path d='M30 10l100 100M130 10L30 110M80 10L30 60l50 50 50-50z'/></g><text x='80' y='64' font-size='9' text-anchor='middle' fill='#1C2B4A' font-family='Georgia'>Navamsa</text><g font-size='7' fill='#1D756D' font-family='Georgia'><text x='76' y='30'>Ve</text><text x='44' y='62'>Ju</text><text x='108' y='62'>Sa</text><text x='76' y='96'>Me</text></g></svg>`);
const IMGS=[]; const imgRef = src => { let i=IMGS.indexOf(src); if(i<0){IMGS.push(src); i=IMGS.length-1;} return i; };

/* ---------- Saved horoscopes ---------- */
const ME = {id:'h0',name:'Priya Sundaram',rel:'Myself',group:'self',dob:'1994-03-12',time:'05:45',place:'Coimbatore, Tamil Nadu',gender:'Female'};
let SAVED = [ME,
 {id:'h1',name:'Karthik Sundaram',rel:'Husband',group:'family',dob:'1991-08-27',time:'22:10',place:'Madurai, Tamil Nadu',gender:'Male'},
 {id:'h2',name:'Lakshmi Ramesh',rel:'Mother',group:'family',dob:'1966-01-04',time:'07:30',place:'Erode, Tamil Nadu',gender:'Female'},
 {id:'h3',name:'Vignesh Ramesh',rel:'Brother',group:'family',dob:'2008-05-19',time:'14:05',place:'Erode, Tamil Nadu',gender:'Male'},
 {id:'h4',name:'Divya Menon',rel:'Friend',group:'others',dob:'1995-06-21',time:'',place:'Kochi, Kerala',gender:'Female'}
];
let hSeq=5;
const fTime24 = t => { if(!t) return 'birth time unknown'; const [h,m]=t.split(':').map(Number); return `${(h%12)||12}:${String(m).padStart(2,'0')} ${h<12?'am':'pm'}`; };
const fDob = d => new Date(d+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const birthLine = h => `${fDob(h.dob)}, ${fTime24(h.time)}, ${h.place}`;
const snap = h => ({name:h.name,rel:h.rel,dob:h.dob,time:h.time,place:h.place,gender:h.gender});

/* ---------- Astrologers & campaigns ---------- */
// Everyone comes from the app (shared.astros), ids x0, x1, ...: name, photo, rating and subscription are the same as on the other pages.
// The six below have campaigns and their own question prices; anyone else the user subscribes to has the app's open question prices.
const PRICES = {
 x0:{prices:{general:199,personal:349},offers:{}},
 x1:{prices:{general:249,personal:449},offers:{personal:15}},
 x15:{prices:{general:299,personal:499},offers:{}},
 x6:{prices:{general:179,personal:299},offers:{general:10}},
 x12:{prices:{general:149,personal:279},offers:{}},
 x13:{prices:{general:199,personal:329},offers:{}}
};
const toAstro = x => ({id:'x'+x.id,name:x.name,color:'#5B3B5E',spec:x.spec,langs:x.langs,rating:x.rating,reviews:x.reviews,exp:x.exp,listed:x.listed,sub:x.sub,tier:x.tier,subUntil:new Date(x.until),prices:x.prices,offers:{},...PRICES['x'+x.id]});
let PEOPLE = shared.astros.map(toAstro);
const A = id => PEOPLE.find(a=>a.id===id);
/* Ask New: subscribed astrologers first, then the others of the six. Blocked, Do Not Disturb and suspended ones are not listed. */
const listed = () => PEOPLE.filter(a=>a.listed&&a.sub).concat(Object.keys(PRICES).map(A).filter(a=>a&&a.listed&&!a.sub));
/* Records saved before 2026-12-26 use the old sample ids. */
const OLD_IDS = {a1:'x0',a2:'x1',a3:'x15',a4:'x6',a5:'x12',a6:'x13'};
const newId = x => ({...x,astro:OLD_IDS[x.astro]||x.astro});
const shortName = a => a.name.startsWith('Dr.') ? a.name.split(' ').slice(0,2).join(' ') : a.name.split(' ').slice(0,2).join(' ');

/* kind: 'regular' | 'special' (campaign type). Each campaign sets its own General and Personal prices and offers. */
const CAMPS = [
 {id:'c1',astro:'x0',kind:'special',cat:'Marriage',name:'Marriage Timing 2027',short:'When is the right window to marry? A dasha-based look at the year ahead.',long:'Meenakshi studies your 7th house, Venus and current dasha periods to identify favourable marriage windows through 2027, and flags periods to avoid for engagement or wedding dates.',from:ago(6),to:ahead(24),total:100,left:40,prices:{general:249,personal:449},offers:{general:20,personal:20},offer:'New-year offer'},
 {id:'c2',astro:'x0',kind:'regular',cat:'Marriage',name:'Kundli Matching Clarity',short:'Already have a match in mind? Get a clear compatibility reading.',long:'Share both birth details and get a guna-milan score explained in plain words, along with manglik considerations and what to discuss with family.',from:ago(10),to:ahead(40),total:60,left:25,prices:{general:299,personal:499},offers:{}},
 {id:'c11',astro:'x0',kind:'regular',cat:'Marriage',name:'Manglik Dosha Guidance',short:'Understand what your Mars placement really means for marriage.',long:'A clear, calm explanation of manglik dosha in your chart, whether it is cancelled by other factors, and practical remedies if needed.',from:ago(7),to:ahead(33),total:50,left:31,prices:{general:199,personal:379},offers:{personal:10},offer:'Personal reading offer'},
 {id:'c15',astro:'x0',kind:'regular',cat:'Marriage',name:'Second Marriage Prospects',short:'A sensitive, private reading on remarriage and timing.',long:'Meenakshi reviews the 7th and 2nd houses, current dasha and transits to guide you on remarriage prospects and favourable periods.',from:ago(9),to:ahead(26),total:30,left:19,prices:{general:299,personal:499},offers:{general:10,personal:10},offer:'Festive offer'},
 {id:'c12',astro:'x0',kind:'special',cat:'Family',name:'Child Birth Timing',short:'Planning a family? A focused look at the 5th house and timing.',long:'A careful reading of the 5th house, Jupiter and dasha periods for couples planning a child, with suitable periods and simple remedies.',from:ago(4),to:ahead(38),total:40,left:22,prices:{general:349,personal:599},offers:{}},
 {id:'c13',astro:'x0',kind:'regular',cat:'Wealth',name:'Griha Pravesam Muhurtham',short:'Find auspicious dates for moving into your new home.',long:'Share your family’s birth details and preferred months, and get a short list of suitable griha pravesam dates and times.',from:ago(3),to:ahead(21),total:60,left:44,prices:{general:179,personal:329},offers:{general:15},offer:'Home-move offer'},
 {id:'c14',astro:'x0',kind:'regular',cat:'Career',name:'Foreign Settlement Prospects',short:'Is settling abroad in your chart? When could it happen?',long:'Looks at the 9th and 12th houses and Rahu’s influence to assess the likelihood and timing of moving abroad for work or study.',from:ago(11),to:ahead(29),total:45,left:27,prices:{general:249,personal:449},offers:{}},
 {id:'c16',astro:'x12',kind:'regular',cat:'Marriage',name:'Love or Arranged?',short:'A tarot reading on where your relationship path is heading.',long:'Deepa draws a relationship spread to explore whether a love or arranged path suits you now, and what to keep in mind either way.',from:ago(5),to:ahead(19),total:50,left:37,prices:{general:179,personal:329},offers:{}},
 {id:'c3',astro:'x1',kind:'special',cat:'Career',name:'Career Shift Window',short:'Thinking of switching jobs or fields? Find the timing that works for you.',long:'Arvind combines your 10th house and current dasha to point out strong months for a job change, a promotion push or starting something of your own.',from:ago(3),to:ahead(15),total:50,left:18,prices:{general:299,personal:449},offers:{general:10,personal:10},offer:'Launch offer'},
 {id:'c4',astro:'x1',kind:'regular',cat:'Career',name:'Job Offer or Stay?',short:'Weighing an offer against your current role? Ask for a focused reading.',long:'Describe both options and get a reading on growth, stability and timing for each, so you can decide with more confidence.',from:ago(8),to:ahead(30),total:80,left:60,prices:{general:199,personal:399},offers:{}},
 {id:'c5',astro:'x6',kind:'regular',cat:'Health',name:'Wellness Through the Year',short:'A planetary view of energy, rest and wellbeing across the coming months.',long:'Vasanthi looks at your 6th house and transits to suggest periods to slow down, routines to build and simple remedies. This complements, never replaces, medical advice.',from:ago(5),to:ahead(20),total:40,left:30,prices:{general:199,personal:349},offers:{general:15,personal:15},offer:'Wellness week'},
 {id:'c6',astro:'x15',kind:'special',cat:'Wealth',name:'Wealth Yoga Reading',short:'Discover the wealth combinations in your chart and how to make the most of them.',long:'Pranav identifies dhana yogas, the 2nd and 11th house strength, and the dasha periods most supportive for savings and growth.',from:ago(2),to:ahead(12),total:30,left:12,prices:{general:349,personal:599},offers:{general:25,personal:20},offer:'Limited slots'},
 {id:'c7',astro:'x12',kind:'regular',cat:'Family',name:'Family Harmony Check-in',short:'Tension at home? A gentle tarot reading on what each person needs.',long:'Deepa draws a family spread to explore the dynamics at home and suggests small, practical steps to ease communication.',from:ago(12),to:ahead(35),total:70,left:50,prices:{general:179,personal:329},offers:{}},
 {id:'c8',astro:'x13',kind:'regular',cat:'Education',name:'Board Exams and Higher Studies',short:'For students and parents planning exams, entrance tests or studies abroad.',long:'Harish reads the 4th, 5th and 9th houses to guide subject choices, exam-period focus and the best timing for applications.',from:ago(4),to:ahead(45),total:120,left:80,prices:{general:149,personal:279},offers:{general:20,personal:20},offer:'Exam season'},
 {id:'c9',astro:'x15',kind:'regular',cat:'Wealth',name:'Property and Investment Timing',short:'Buying a home or land? Check the timing before you commit.',long:'A focused reading on the 4th house and current transits for property purchases, registrations and large investments.',from:ago(9),to:ahead(28),total:40,left:20,prices:{general:399,personal:649},offers:{}},
 {id:'c10',astro:'x12',kind:'special',cat:'Family',name:'Sibling and Parent Bonds',short:'Understand and repair relationships with siblings or parents.',long:'A tarot and intuitive reading focused on one relationship, what is blocking it and what could help bring you closer again.',from:ago(15),to:ahead(10),total:30,left:6,prices:{general:149,personal:279},offers:{general:10,personal:10},offer:'Last few slots'}
];
const C = id => CAMPS.find(c=>c.id===id);
const openCamps = () => CAMPS.filter(c=>A(c.astro).listed);
const cPct = (c,t) => (c.offers&&c.offers[t])||0;
const cFrom = c => Math.min(...Object.keys(TYPE).filter(t=>c.prices[t]).map(t=>disc(c.prices[t],cPct(c,t))));
const cFromOrig = c => { const t=Object.keys(TYPE).filter(t=>c.prices[t]).sort((x,y)=>disc(c.prices[x],cPct(c,x))-disc(c.prices[y],cPct(c,y)))[0]; return {orig:c.prices[t],pct:cPct(c,t)}; };
const maxOff = c => Math.max(0,...Object.values(c.offers||{}));
const offBadge = c => { const vals=Object.keys(TYPE).filter(t=>c.prices[t]).map(t=>cPct(c,t)); const mx=Math.max(...vals); if(!mx) return ''; return `<span class="${OFF}flex-none text-[11.5px]">${vals.every(v=>v===mx)?'':'Up to '}${mx}% off</span>`; };
const spc = c => c.kind==='special'?`<span class="${SPECIAL}">✦ Special Campaign</span>`:'';

let QUESTIONS = [
 {id:'Q-24140',astro:'x12',camp:null,cat:'Ask Anything',type:'personal',submitted:at(1,21,40),amount:279,status:'waiting',lang:'Tamil',who:snap(ME),
  text:'I have been offered a chance to move to Bengaluru with my husband’s family business, but my parents here in Coimbatore are getting older. Will this move bring peace to our family, or should we wait another year?',
  files:[{linked:true,name:'Horoscope of Priya Sundaram'}]},
 {id:'Q-24118',astro:'x0',camp:'c1',cat:'Marriage',type:'personal',submitted:at(3,10,15),amount:359,status:'waiting',lang:'English',who:snap(ME),
  text:'My family is looking for alliances for me this year. Based on my chart, which months in 2027 are favourable for marriage, and is there any dosha I should be aware of before finalising?',
  files:[{linked:true,name:'Horoscope of Priya Sundaram'},{name:'Horoscope_scan.jpg',size:'1.2 MB',src:IMG_CHART}]},
 {id:'Q-24160',astro:'x0',camp:null,cat:'Ask Anything',type:'general',submitted:at(3,10,20),amount:199,status:'answered',answeredAt:at(0,9,0),lang:'English',who:snap(ME),
  text:'My promotion review is next month. Is this a good period to ask for a raise?',
  answer:'The coming fortnight is supportive for conversations about pay. Jupiter aspects your 10th house, so present your achievements clearly and ask in the second week. Avoid raising it during Rahu Kalam.'},
 {id:'Q-24097',astro:'x1',camp:null,cat:'Ask Anything',type:'general',submitted:at(12,18,5),amount:249,status:'answered',answeredAt:at(2,11,30),lang:'English',who:snap(ME),
  text:'I am a software tester with 6 years’ experience. Is 2027 a good time to move into product management?',
  answer:'Your 10th house is well supported in 2027, which makes it a strong year for new beginnings. Saturn moving out of your 10th house in April 2027 removes much of the delay you have felt in your career. I suggest preparing through the first quarter and applying for product roles from May onwards. June and September look especially supportive for interviews and offers.',
  refs:[{name:'Navamsa_career_notes.png',size:'320 KB',src:IMG_NAVAMSA}]},
 {id:'Q-24130',astro:'x6',camp:'c5',cat:'Health',type:'general',submitted:at(32,9,20),amount:169,status:'refund_processing',lang:'Tanglish',who:snap(ME),
  text:'I feel low on energy every winter. Which months next year should I be extra careful with my routine?'},
 {id:'Q-24005',astro:'x0',camp:null,cat:'Ask Anything',type:'general',submitted:at(20,16,45),amount:199,status:'answered',answeredAt:at(5,9,10),lang:'Tamil',who:snap(SAVED[1]),
  text:'Is the coming Panguni month good for a griha pravesam for our new flat?',
  answer:'Yes, Panguni works well for your family. The most suitable dates fall in the bright fortnight; avoid the days around Ashtami. Please confirm the exact muhurtham time with your family priest using the dates I have marked in the attached note.',
  refs:[{name:'Muhurtham_dates.pdf',size:'240 KB'}]},
 {id:'Q-23950',astro:'x12',camp:'c7',cat:'Family',type:'general',submitted:at(40,20,0),amount:179,status:'completed',answeredAt:at(31,12,0),lang:'English',who:snap(ME),
  text:'My brother and I have stopped talking after a property disagreement. Will things improve between us?',
  answer:'The cards show the Six of Cups and Temperance, which point to old affection that is still there beneath the hurt. The Five of Pentacles suggests the disagreement is more about feeling unsupported than about money. A calm, private conversation after mid-January is likely to go much better than a family meeting.',
  refs:[{name:'Family_spread.jpg',size:'860 KB',src:IMG_TAROT}],
  review:{stars:5,text:'Very thoughtful and practical. We spoke last week and it went well.',date:at(28,19,30)}},
 {id:'Q-23881',astro:'x15',camp:null,cat:'Ask Anything',type:'personal',submitted:at(46,11,0),amount:499,status:'refunded',refund:{id:'RF-60912',date:at(14,15,20)},lang:'English',who:snap(ME),
  text:'Should I invest in a plot near Pollachi this year or wait until my Rahu dasha ends?',
  files:[{linked:true,name:'Horoscope of Priya Sundaram'}]},
 {id:'Q-23488',astro:'x15',camp:null,cat:'Wealth',type:'general',submitted:at(18,11,0),amount:299,status:'completed',answeredAt:at(12,16,30),lang:'English',who:snap(ME),
  text:'Is this a good year to invest in property, and which area is more favourable?',
  answer:'This year supports property decisions in the second half. Choose a north-east facing property and complete registration in a bright fortnight.'},
 {id:'Q-23570',astro:'x1',camp:null,cat:'Career',type:'general',submitted:at(6,9,40),amount:249,status:'disputed',answeredAt:at(3,15,0),dispute:{date:at(1,10,15),reason:'The answer did not cover the second half of my question about changing cities.'},lang:'English',who:snap(ME),
  text:'Should I change cities for a new job, and which direction is more favourable for me?',
  answer:'The job change looks favourable this year. Prepare your documents early and decide before the end of the quarter.'},
 {id:'Q-23540',astro:'x0',camp:null,cat:'Marriage',type:'personal',submitted:at(34,10,10),amount:349,status:'dispute_answered',answeredAt:at(28,11,0),dispute:{date:at(26,9,45),reason:'The answer discussed career but I had asked about the timing of my marriage.',answeredAt:at(24,17,30),answer:'Apologies for the confusion. On marriage timing: the strongest window in your chart is between the second and third quarter of next year, supported by Jupiter’s movement through your 7th house. Plan introductions from early in that period and avoid finalising dates during the retrograde weeks.'},lang:'English',who:snap(ME),files:[{linked:true,name:'Horoscope of Priya Sundaram'}],
  text:'When is the most suitable time for my marriage, and are there any periods I should avoid?',
  answer:'Your chart shows a steady career phase. Focus on stability and savings this year.'},
 {id:'Q-23530',astro:'x12',camp:null,cat:'Family',type:'general',submitted:at(44,15,20),amount:149,status:'dispute_answered',answeredAt:at(39,10,0),dispute:{date:at(37,12,10),reason:'The answer was one line and did not explain the reason.',answeredAt:at(35,9,15),answer:'Thank you for raising this. In more detail: Saturn’s influence on the fourth house makes the first half of the year slower for family decisions, which is why I advised waiting. The months after that are supportive for moving ahead together.'},lang:'Tamil',who:snap(ME),
  text:'Is this the right time to move to a new home with my parents?',
  answer:'Please wait a few months before moving.'},
 {id:'Q-23580',astro:'x6',camp:null,cat:'Health',type:'general',submitted:at(70,9,0),amount:179,status:'dispute_answered',answeredAt:at(62,12,0),dispute:{date:at(60,10,30),reason:'The answer did not match the question I asked about recovery time.',answeredAt:at(58,14,20),answer:'Thank you for pointing this out. On recovery time: expect steady improvement over about three months. The first month needs the most rest, so plan lighter commitments then. The bright fortnight remains the better window for the procedure.'},lang:'English',who:snap(ME),
  text:'How long will my recovery take after the planned procedure, and is the timing suitable?',
  answer:'Recovery looks steady over the coming months. Plan the procedure in the bright fortnight and allow extra rest in the first month.'},
 {id:'Q-23720',astro:'x13',camp:'c8',cat:'Education',type:'personal',submitted:at(60,8,30),amount:223,status:'admin_review',answeredAt:at(52,17,0),dispute:{date:at(49,10,0),reason:'The answer was too general and did not address the question about his chart.'},lang:'English',who:snap(SAVED[3]),
  text:'My brother is choosing between engineering and medicine after Class 12. Which field suits his chart better?',
  answer:'Both fields show potential. He should pick the one he is more interested in.',
  files:[{linked:true,name:'Horoscope of Vignesh Ramesh'},{name:'Vignesh_marksheet.pdf',size:'410 KB'}]},
 {id:'Q-23610',astro:'x1',camp:'c3',cat:'Career',type:'personal',submitted:at(70,13,0),amount:404,status:'completed',answeredAt:at(55,10,0),lang:'Tanglish',who:snap(ME),
  text:'I want to start my own consulting firm. Which year gives the best chance of success, and what should I avoid?',
  answer:'Your chart favours partnership-based ventures. Late 2027 is the strongest window to register the firm. Avoid signing long-term leases during Mercury retrograde periods, and keep finances separate from friends for the first two years. I have attached a detailed month-by-month plan.',
  files:[{linked:true,name:'Horoscope of Priya Sundaram'}],
  refs:[{name:'Business_timing_plan.pdf',size:'1.8 MB'}],
  review:{stars:4,text:'Detailed and useful. Would have liked a bit more on remedies.',date:at(50,9,0)}},
 {id:'Q-24090',astro:'x1',camp:null,cat:'Career',type:'general',submitted:at(16,6,10),amount:249,status:'answered',answeredAt:at(9,11,0),lang:'English',who:snap(ME),
  text:'Is it a good time to ask for a salary revision this quarter?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.'},
 {id:'Q-24060',astro:'x12',camp:null,cat:'Family',type:'general',submitted:at(8,15,30),amount:149,status:'completed',answeredAt:at(5,11,0),lang:'Tamil',who:snap(ME),
  text:'Will my cousin’s wedding date clash with any bad period for our family?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(4,20,0)}},
 {id:'Q-24041',astro:'x0',camp:null,cat:'Marriage',type:'personal',submitted:at(9,11,0),amount:349,status:'completed',answeredAt:at(6,11,0),lang:'Tanglish',who:snap(ME),
  text:'Are there any doshas I should check before my engagement?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',files:[{linked:true,name:'Horoscope of Priya Sundaram'}],
  review:{stars:5,text:'Clear and helpful answer.',date:at(5,20,0)}},
 {id:'Q-23990',astro:'x15',camp:null,cat:'Wealth',type:'general',submitted:at(22,17,20),amount:299,status:'completed',answeredAt:at(19,11,0),lang:'English',who:snap(ME),
  text:'Is it wise to book a flat now or wait for the next financial year?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(18,20,0)}},
 {id:'Q-23900',astro:'x6',camp:null,cat:'Health',type:'general',submitted:at(35,9,45),amount:179,status:'completed',answeredAt:at(32,11,0),lang:'English',who:snap(ME),
  text:'Which months need extra care for my father’s health?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(31,20,0)}},
 {id:'Q-23860',astro:'x13',camp:null,cat:'Education',type:'general',submitted:at(38,12,10),amount:199,status:'completed',answeredAt:at(35,11,0),lang:'Tamil',who:snap(ME),
  text:'Will my daughter get her preferred college seat this year?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(34,20,0)}},
 {id:'Q-23820',astro:'x1',camp:null,cat:'Career',type:'personal',submitted:at(42,10,0),amount:449,status:'completed',answeredAt:at(39,11,0),lang:'English',who:snap(ME),
  text:'Should I accept a transfer to Chennai or stay in my current city?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',files:[{linked:true,name:'Horoscope of Priya Sundaram'}],
  review:{stars:5,text:'Clear and helpful answer.',date:at(38,20,0)}},
 {id:'Q-23780',astro:'x12',camp:null,cat:'Family',type:'personal',submitted:at(47,19,30),amount:279,status:'completed',answeredAt:at(44,11,0),lang:'English',who:snap(ME),
  text:'Will a family dispute over our ancestral house be settled soon?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',files:[{linked:true,name:'Horoscope of Priya Sundaram'}],
  review:{stars:5,text:'Clear and helpful answer.',date:at(43,20,0)}},
 {id:'Q-23690',astro:'x0',camp:null,cat:'Marriage',type:'general',submitted:at(63,14,0),amount:199,status:'completed',answeredAt:at(60,11,0),lang:'Tamil',who:snap(ME),
  text:'Is the match proposed for my sister suitable in terms of horoscope?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(59,20,0)}},
 {id:'Q-23650',astro:'x15',camp:null,cat:'Wealth',type:'general',submitted:at(68,8,15),amount:299,status:'completed',answeredAt:at(65,11,0),lang:'Tanglish',who:snap(ME),
  text:'Which period is favourable to invest in gold?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(64,20,0)}},
 {id:'Q-23560',astro:'x6',camp:null,cat:'Health',type:'personal',submitted:at(78,16,40),amount:299,status:'completed',answeredAt:at(75,11,0),lang:'English',who:snap(ME),
  text:'Do my planets suggest any long-term health concern to plan for?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',files:[{linked:true,name:'Horoscope of Priya Sundaram'}],
  review:{stars:5,text:'Clear and helpful answer.',date:at(74,20,0)}},
 {id:'Q-23510',astro:'x13',camp:null,cat:'Education',type:'general',submitted:at(92,11,5),amount:199,status:'completed',answeredAt:at(89,11,0),lang:'English',who:snap(ME),
  text:'Is it better to pursue a master’s abroad or in India?',
  answer:'Thank you for your question. Based on your chart, the coming months look supportive, and I suggest you proceed after the first fortnight while keeping your plans flexible. Please review again if circumstances change.',
  review:{stars:5,text:'Clear and helpful answer.',date:at(88,20,0)}}
];

let PURCHASES = [
 {id:'P-81260',astro:'x1',camp:null,type:'general',date:ago(0,4),count:3,used:0,txn:'TXN261126482913',unit:249,paid:747},
 {id:'P-81233',astro:'x12',camp:'c7',type:'general',date:ago(3,2),count:4,used:1,txn:'TXN261123391057',unit:179,paid:716},
 {id:'P-81204',astro:'x0',camp:'c1',type:'personal',date:ago(5,14),count:2,used:1,txn:'TXN261120773402',unit:359,paid:718},
 {id:'P-81177',astro:'x12',camp:null,type:'personal',date:ago(2,1),count:1,used:1,txn:'TXN261124118830',unit:279,paid:279},
 {id:'P-81102',astro:'x1',camp:'c3',type:'personal',date:ago(12),count:2,used:1,txn:'TXN261114550291',unit:404,paid:808},
 {id:'P-81050',astro:'x0',camp:null,type:'general',date:ago(25),count:1,used:1,txn:'TXN261101902277',unit:199,paid:199}
];
PURCHASES.forEach(p=>p.expiry=new Date(p.date.getTime()+7*DAY));
const P = id => PURCHASES.find(p=>p.id===id);
const saved = loadSaved();
PURCHASES = saved.purs.map(newId).map(p=>({...p,date:new Date(p.date),expiry:new Date(p.expiry)})).concat(PURCHASES);
PURCHASES.forEach(p=>{ if(saved.used[p.id]) p.used=saved.used[p.id]; if(p.camp && C(p.camp) && saved.purs.some(x=>x.id===p.id)) C(p.camp).left-=p.count; });
QUESTIONS = saved.qs.map(newId).map(q=>({...q,submitted:new Date(q.submitted)})).concat(QUESTIONS);
let qSeq = 24141+saved.qs.length, pSeq = 81261+saved.purs.length;

/* ---------- State ---------- */
/* Questions sent from My Benefits are listed with the others (waiting for an answer). */
QUESTIONS = QUESTIONS.concat(getPerkQuestions().map(r=>({id:r.id,astro:'x'+r.astro,camp:null,cat:r.cat||'Benefit question',benefit:r.benefit,type:'general',submitted:new Date(r.at),amount:0,status:'waiting',lang:r.lang||'English',who:r.who||snap(ME),text:r.text,files:(r.files||[]).map(f=>({name:f.name}))})));
QUESTIONS = QUESTIONS.concat(shared.list.map(x=>{ const d=x.dispute;
  return {id:x.qid,act:x.id,astro:'x'+x.astro,camp:null,cat:'Ask Anything',type:x.kind==='Personal'?'personal':'general',submitted:new Date(x.submittedAt),amount:x.paid||0,benefit:x.benefit?'Benefit question':'',
    status:d?(d.answeredAt?'dispute_answered':d.admin?'admin_review':'disputed'):x.rating?'completed':'answered',answeredAt:new Date(x.answeredAt),text:x.title,answer:x.answer,refs:(x.attachments||[]).map(f=>({name:f.name})),links:x.links||[],remedyId:x.remedyId,complained:!!x.complaint,rateSkipped:!!x.rateSkipped,
    review:x.rating?{stars:x.rating,text:x.review||'',date:new Date(x.ratedAt||x.answeredAt)}:undefined,dispute:d?{date:new Date(d.raisedAt),reason:d.reason||'',answer:d.answer,answeredAt:d.answeredAt?new Date(d.answeredAt):undefined}:undefined}; }));
const toSlot = x => ({id:x.pid,slot:x.id,astro:'x'+x.astro,camp:null,label:x.label||'',type:x.type==='Personal'?'personal':'general',date:new Date(x.boughtAt),expiry:new Date(x.expiresAt),count:1,used:x.used?1:0,txn:'Not recorded',unit:x.price||0,paid:x.price||0});
PURCHASES = PURCHASES.concat(shared.slots.map(toSlot)).sort((a,b)=>b.date-a.date);
const saveRating = x => { if(x.act) shared.save(x.act,{rating:x.review.stars,review:x.review.text,ratedAt:Date.now()}); };
const S = {
  pop:null, rt:null, rtOpen:null, rtAuto:null,
  tab:initialTab||'questions',
  mq:{q:'',status:'',cat:'',date:''}, openQ:new Set(),
  ps:{q:'',status:'',type:''}, openP:new Set(),
  selAstro:null, cat:'Marriage', openCamp:new Set(), browseAll:{},
  aa:{}, cs:{}, apc:{}, pc:{},
  pay:null, form:null, confirm:false, lb:null, rev:null, catMore:false
};

/* ---------- Helpers ---------- */
const ic = {
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  chev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>',
  file:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>',
  img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-9 8"/></svg>',
  chart:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
  clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="m5 12 5 5 9-10"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  refund:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/></svg>',
  plus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 5v14M5 12h14"/></svg>',
  upload:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 16V4M7 9l5-5 5 5M4 20h16"/></svg>',
  warn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3 2 21h20z"/><path d="M12 10v4M12 17h.01"/></svg>'
};
const av = (a,s='sm') => `<span class="inline-grid flex-none place-items-center overflow-hidden rounded-[50%] bg-(--av) font-heading text-[#FFF8E8] shadow-[0_0_0_2px_var(--surface),0_0_0_3px_color-mix(in_srgb,var(--acc2)_55%,transparent)] ${s==='md'?'size-[42px] text-[15px]':'size-[34px] text-[13px]'}" style="--av:${a.color}" aria-hidden="true"><img class="block size-full object-cover object-[center_20%]" src="${photoOf(String(a.id).slice(1))}" alt=""></span>`;
const isImg = n => /\.(jpe?g|png|gif|webp|heic)$/i.test(n);
function left(ms){ if(ms<=0) return 'Expired'; const d=Math.floor(ms/DAY), h=Math.floor((ms%DAY)/HR); if(d>0) return `${d} day${d>1?'s':''} ${h} hr left`; const m=Math.max(1,Math.floor((ms%HR)/6e4)); return `${h} hr ${m} min left`; }

const QS = {
  waiting:{l:'Waiting for answer',c:AMBER},
  answered:{l:'Answered',c:BLUE},
  completed:{l:'Completed',c:GREEN},
  refunded:{l:'Cancelled, refunded',c:GREY},
  refund_processing:{l:'Cancelled, refund processing',c:ROSE},
  cancelled:{l:'Cancelled',c:GREY},
  disputed:{l:'Disputed',c:ROSE},
  dispute_answered:{l:'Dispute answered',c:GREEN},
  admin_review:{l:'Admin review',c:AMBER}
};
function pState(p){
  const avail = p.count-p.used;
  if(avail===0) return 'used';
  if(NOW>=p.expiry) return 'expired';
  if(p.expiry-NOW < 2*DAY) return 'expiring';
  return 'active';
}
/* An answer can be rated or disputed for 7 days. After that, with no action, it completes by itself. */
const WINDOW = 7;
const winLeft = x => Math.ceil(WINDOW - (NOW - x.answeredAt)/DAY);
const settle = x => { if(x.status==='answered' && x.answeredAt && winLeft(x)<=0){ x.status='completed'; x.auto=true; x.autoAt=new Date(x.answeredAt.getTime()+WINDOW*DAY); } };
const doneTag = x => x.status!=='completed' ? '' : x.review ? '' : x.auto ? `<span class="${DONE}text-muted">Auto-completed, 7 days passed</span>` : '';
QUESTIONS.forEach(settle);
const PS = {active:{l:'Active',c:GREEN},expiring:{l:'Expiring soon',c:AMBER},expired:{l:'Expired',c:GREY},used:{l:'Used',c:BLUE}};
const availNow = p => pState(p)==='expired'?0:p.count-p.used;
const pill = (s,map)=>`<span class="${PILL+map[s].c}">${map[s].l}</span>`;

function toast(msg){
  const h=$id('toast-host');
  h.innerHTML=`<div class="${TOAST} animate-[tq-up_.2s_ease]">${msg}</div>`;
  clearTimeout(toast.t); toast.t=setTimeout(()=>h.innerHTML='',3200);
}

/* ---------- Tabs ---------- */
function renderTabs(){
  const avail = PURCHASES.reduce((s,p)=>s+availNow(p),0);
  const tabs=[['questions','My Questions'],['new','Ask New'],['slots','Purchased Slots']];
  $id('tabs').innerHTML = tabs.map(([k,l])=>
    `<button class="flex flex-1 cursor-pointer items-center justify-center gap-[6px] rounded-[9px] border-0 bg-transparent px-[6px] py-[9px] text-[14px] font-semibold whitespace-nowrap text-muted aria-selected:bg-[#5a3cc0] aria-selected:text-white to-480:flex-none to-480:px-[12px]" role="tab" aria-selected="${S.tab===k}" data-action="tab" data-k="${k}">${l}${k==='slots'&&avail?`<span class="inline-grid h-[18px] min-w-[18px] place-items-center rounded-[99px] bg-green px-[5px] py-0 text-[11px] text-(--ctaink)" aria-label="${avail} slots available">${avail}</span>`:''}</button>`).join('');
}
function renderPanel(){
  renderTabs();
  const el=$id('panel');
  if(S.tab==='questions'){ el.innerHTML=renderMQ(); renderMQList(); }
  else if(S.tab==='slots'){ el.innerHTML=renderPS(); renderPSList(); }
  else { el.innerHTML=renderAN(); }
}

/* ---------- My Questions (statuses unchanged: Answered -> Completed only when the user rates) ---------- */
function renderMQ(){
  const f=S.mq;
  const opt=(v,l,cur)=>`<option value="${v}"${v===cur?' selected':''}>${l}</option>`;
  return `<div class="${FILTERS}min-[760px]:grid-cols-[minmax(220px,2fr)_repeat(3,minmax(140px,1fr))]">
    <label class="${SEARCH}">${ic.search}<span class="sr-only">Search</span><input class="${SEARCH_IN}" id="mq-q" type="search" placeholder="Search by astrologer or question ID" value="${esc(f.q)}"></label>
    <select class="${SELECT}" id="mq-status" aria-label="Filter by status">${opt('','All statuses',f.status)}${Object.entries(QS).filter(([k])=>k!=='cancelled').map(([k,v])=>opt(k,v.l,f.status)).join('')}</select>
    <select class="${SELECT}" id="mq-cat" aria-label="Filter by category">${opt('','All categories',f.cat)}${['Ask Anything',...CATS,'Benefit question'].map(c=>opt(c,c,f.cat)).join('')}</select>
    <select class="${SELECT}" id="mq-date" aria-label="Filter by date">${opt('','Any date',f.date)}${opt('7','Last 7 days',f.date)}${opt('30','Last 30 days',f.date)}${opt('90','Last 90 days',f.date)}</select>
  </div>
  <div id="mq-list"></div>`;
}
function renderMQList(){
  const f=S.mq, q=f.q.trim().toLowerCase();
  const rows=QUESTIONS.filter(x=>{
    const a=A(x.astro);
    if(q && !(a.name.toLowerCase().includes(q)||x.id.toLowerCase().includes(q))) return false;
    if(f.status && x.status!==f.status) return false;
    if(f.cat && x.cat!==f.cat) return false;
    if(f.date && (NOW-x.submitted)>(+f.date)*DAY) return false;
    return true;
  });
  const filtered = f.q||f.status||f.cat||f.date;
  const el=$id('mq-list');
  if(!rows.length){
    el.innerHTML=`<div class="${LIST}"><div class="${EMPTY}"><h3 class="${EMPTY_H}">No questions match these filters</h3><p>Try a different search or clear the filters.</p><p class="mt-[12px]"><button class="${GHOST_SM}" data-action="clear-mq">Clear filters</button></p></div></div>`;
    return;
  }
  rows.sort((a,b)=>b.submitted-a.submitted);
  const PAGE=5, pages=Math.max(1,Math.ceil(rows.length/PAGE)), cur=Math.min(Math.max(1,f.page||1),pages); f.page=cur;
  const shown=rows.slice((cur-1)*PAGE,cur*PAGE);
  const mLabel=d=>d.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  let body='', last='';
  shown.forEach(x=>{ const m=mLabel(x.submitted); if(m!==last){ const n=rows.filter(r=>mLabel(r.submitted)===m).length; body+=`<div class="flex items-baseline gap-[10px] border-t border-t-(color:--line) bg-(--surface-2) px-[16px] pt-[12px] pb-[8px]"><h3 class="text-[17px]">${m}</h3><span class="text-[13px] text-muted">${n} question${n>1?'s':''}</span></div>`; last=m; } body+=qRow(x); });
  const pg=(p,l,dis,aria)=>`<button class="h-[40px] min-w-[40px] cursor-pointer rounded-[10px] border border-solid px-[14px] py-0 font-semibold disabled:cursor-not-allowed disabled:opacity-45 [&:hover:not(:disabled)]:border-acc2 ${GLASS}${p===cur&&!dis?'border-transparent bg-transparent text-(--ctaink) '+CTA:'border-(color:--line-2) bg-(--surface) text-ink'}" data-action="mq-page" data-p="${p}"${dis?' disabled':''}${p===cur&&!dis?' aria-current="page"':''}${aria?` aria-label="${aria}"`:''}>${l}</button>`;
  let nums=''; for(let p=1;p<=pages;p++) nums+=pg(p,p,false,'Page '+p);
  const pager=pages>1?`<nav class="mx-0 mt-[16px] mb-[4px] flex flex-wrap items-center justify-center gap-[6px]" aria-label="Questions pages">${pg(cur-1,'Previous',cur===1)}${nums}${pg(cur+1,'Next',cur===pages)}</nav>`:'';
  el.innerHTML=`<div class="${COUNT}"><span>${rows.length} question${rows.length>1?'s':''}${pages>1?` · page ${cur} of ${pages}`:''}</span>${filtered?`<button class="${LINK}" data-action="clear-mq">Clear filters</button>`:''}</div>
  <div class="${LIST}">
    <div class="${HEAD+Q_COLS}"><span>Astrologer</span><span>Question ID</span><span>Category</span><span>Submitted</span><span>Paid</span><span>Status</span><span></span></div>
    ${body}
  </div>${pager}`;
}
function qRow(x){
  const a=A(x.astro), c=x.camp?C(x.camp):null, open=S.openQ.has(x.id);
  return `<article class="${ROW}" data-row data-id="${x.id}" data-focus="${x.id}">
    <button class="${LINE+Q_COLS}[grid-template-areas:'a_a_s'_'id_cat_amt'_'dt_dt_ch']" data-action="toggle-q" data-id="${x.id}" aria-expanded="${open}">
      <span class="${WHO}">${av(a)}<span class="min-w-0"><b class="${WHO_B}">${esc(a.name)}</b><small class="${WHO_S}">${c?esc(c.name):'Ask anything'}${x.benefit?', '+esc(x.benefit):''}</small></span></span>
      <span class="${CELL}[grid-area:id]"><span class="${LBL}">Question ID</span><span class="${NUM}">${x.id}</span></span>
      <span class="${CELL}[grid-area:cat]"><span class="${LBL}">Category</span>${x.cat}</span>
      <span class="${CELL}[grid-area:dt]"><span class="${LBL}">Submitted</span>${fD(x.submitted)}<small>${fT(x.submitted)}</small></span>
      <span class="${CELL+RIGHT}[grid-area:amt]"><span class="${LBL}">Paid</span><span class="${NUM}">${x.benefit?'Included':inr(x.amount)}</span></span>
      <span class="${STATUS}">${pill(x.status,QS)}${doneTag(x)}${x.status==='answered'?`<span class="${DONE}text-(--amber)">${Math.max(1,winLeft(x))} day${winLeft(x)>1?'s':''} left to act</span>`:''}</span>
      <span class="${CHEV}">${ic.chev}</span>
    </button>
    <div class="${FOLD}"><div class="${FOLD_IN}">${qDetail(x)}</div></div>
  </article>`;
}
function timeline(x){
  const dl=new Date(x.submitted.getTime()+30*DAY), ev=[];
  ev.push({t:'Question submitted',d:x.submitted,s:''});
  if(x.status==='waiting'){
    const dleft=Math.max(0,Math.ceil((dl-NOW)/DAY));
    ev.push({t:'Answer expected by',d:dl,s:'next',n:`${dleft} days left. If there’s no answer by then, the question is cancelled and ${x.benefit?'the benefit question is returned to you':'you’re refunded automatically'}.`});
  }
  if(x.answeredAt){
    ev.push({t:'Answer received',d:x.answeredAt,s:''});
    ev.push({t:'Answer deadline',d:dl,s:'muted',n:'Answered within the 30-day commitment.'});
  }
  if(x.auto) ev.push({t:'7-day review window closed',d:x.autoAt,s:'muted',n:'No rating or dispute, so the question was completed automatically.'});
  if(x.review) ev.push({t:'You rated this answer',d:x.review.date,s:''});
  if(x.dispute){
    const due=new Date(x.dispute.date.getTime()+3*DAY);
    ev.push({t:'Dispute raised',d:x.dispute.date,s:x.status==='disputed'?'alert':'',n:x.status==='disputed'?`Your astrologer answers a dispute once, within 3 days (by ${fD(due)}).`:''});
    if(x.status==='dispute_answered') ev.push({t:'Astrologer answered your dispute',d:x.dispute.answeredAt,s:'',n:'A dispute is answered once. No further dispute can be raised.'});
    if(x.status==='admin_review') ev.push({t:'Moved to Admin Review',d:due,s:'alert',n:'Your astrologer did not answer within 3 days, so AstroConnect Admin is reviewing it.'});
  }
  if(x.status==='refunded'||x.status==='refund_processing'){
    ev.push({t:'30-day deadline missed',d:dl,s:'alert',n:'The astrologer didn’t answer in time, so the question was cancelled automatically.'});
    ev.push({t:x.benefit?'Benefit question returned':`Refund of ${inr(x.amount)} started`,d:new Date(dl.getTime()+HR),s:''});
    if(x.refund) ev.push({t:'Refund credited to your Wallet',d:x.refund.date,s:'',n:`Refund ID ${x.refund.id}`});
    else ev.push({t:'Refund in progress',d:null,s:'next',n:'The refund goes to your Wallet.'});
  }
  ev.sort((a,b)=>(a.d?a.d.getTime():Infinity)-(b.d?b.d.getTime():Infinity));
  return `<ul class="m-0 grid list-none gap-0 p-0">${ev.map(e=>`<li class="${TL+TL_DOT[e.s]}"><b class="text-[14px] font-semibold">${e.t}</b>${e.d?`<span class="ml-[6px] text-[13px] text-muted">${fDT(e.d)}</span>`:''}${e.n?`<span class="mt-px block text-[13px] text-muted">${e.n}</span>`:''}</li>`).join('')}</ul>`;
}
function attView(f){
  if(f.src) return `<button class="box-content grid w-[116px] cursor-zoom-in gap-[4px] border-0 bg-transparent p-0 text-start focus-visible:rounded-[8px]" data-action="lightbox" data-img="${imgRef(f.src)}" data-name="${esc(f.name)}" aria-label="View ${esc(f.name)}"><img class="h-[86px] w-[116px] rounded-[8px] border border-(color:--line) bg-(--surface-2) object-cover" src="${f.src}" alt=""><span class="overflow-hidden text-[12px] text-ellipsis whitespace-nowrap text-muted">${esc(f.name)}</span></button>`;
  if(f.linked) return `<span class="${FILE}">${ic.chart}<span>${esc(f.name)}</span><small>Linked horoscope</small></span>`;
  if(f.saved) return `<span class="${FILE}">${ic.chart}<span>${esc(f.name)}</span><small>Saved horoscope</small></span>`;
  return `<span class="${FILE}">${isImg(f.name)?ic.img:ic.file}<span>${esc(f.name)}</span>${f.size?`<small>${f.size}</small>`:''}</span>`;
}
function attGroup(title,list){
  const imgs=list.filter(f=>f.src), rest=list.filter(f=>!f.src);
  return `<div class="[&+&]:mt-[12px]"><h5 class="m-0 mb-[6px] text-[13px]/[normal] font-semibold text-muted">${title}</h5>${imgs.length?`<div class="${THUMBS}">${imgs.map(attView).join('')}</div>`:''}${rest.length?`<div class="${FILES}${imgs.length?' mt-[8px]':''}">${rest.map(attView).join('')}</div>`:''}</div>`;
}
function actionBannerBase(x){
  if(x.status==='answered'){ const d=Math.max(1,winLeft(x)); return `<div class="${WARN}"><div><b>Your answer has arrived</b><span>You have ${d} day${d>1?'s':''} left to rate it or raise a dispute. With no action, the question completes automatically after 7 days.</span></div></div>`; }
  if(x.status==='disputed'){ const due=new Date(x.dispute.date.getTime()+3*DAY); return `<div class="${CALM}bg-(--blue-soft)"><div><b>Waiting for your astrologer’s answer</b><span>You raised a dispute on ${fD(x.dispute.date)}. Your astrologer answers once, within 3 days (by ${fD(due)}).</span></div></div>`; }
  if(x.status==='dispute_answered') return `<div class="${CALM}bg-(--teal-soft)"><div><b>Your astrologer answered your dispute</b><span>Answered on ${fD(x.dispute.answeredAt)}. A dispute is answered once, so no further dispute can be raised.</span></div></div>`;
  if(x.status==='admin_review') return `<div class="${CALM}bg-(--blue-soft)"><div><b>With Admin Review</b><span>Your astrologer did not answer the dispute within 3 days, so AstroConnect Admin is reviewing it.</span></div></div>`;
  if(x.status==='completed' && x.review) return `<div class="${CALM}bg-(--teal-soft)"><div><b>Completed after your rating</b><span>You rated this answer ${x.review.stars} out of 5 on ${fD(x.review.date)}.</span></div></div>`;
  if(x.status==='completed' && x.auto) return `<div class="${CALM}bg-(--grey-soft)"><div><b>Completed automatically</b><span>You did not rate or dispute this answer within 7 days (closed ${fD(x.autoAt)}), so it was marked completed. Rating and disputes are now closed.</span></div></div>`;
  return '';
}
/* Long text is clipped to two lines; clicking it opens a small popup, inside the same section, with the full text. */
function clipped(x,kind,title,text,prefix){
  const full=(prefix||'')+text;
  if(text.length<110) return `<p${kind==='resp'?' class="border-l-[3px] border-l-acc2 pl-[12px]"':''}>${prefix?`<b>${esc(prefix)}</b>`:''}${esc(text)}</p>`;
  const open=S.pop&&S.pop.id===x.id&&S.pop.kind===kind;
  return `<button type="button" class="line-clamp-2 w-full cursor-pointer rounded-none border-0 bg-transparent p-0 text-start leading-[1.45] focus-visible:rounded-[6px] aria-expanded:invisible [&:hover]:[text-decoration:underline_dotted]" data-action="pop-open" data-id="${x.id}" data-kind="${kind}" aria-haspopup="dialog" aria-expanded="${open?'true':'false'}">${esc(full)}</button>`;
}
/* Star rating inside the right side of the top banner: stars, then a short comment and Submit once a star is chosen. */
function canRate(x){ return !(x.review||x.auto||!x.answeredAt||!['answered','completed','dispute_answered'].includes(x.status)); }
function ratingInline(x){
  if(!canRate(x)||(S.rtOpen===x.id&&S.rtAuto===x.id)) return '';
  return `<div class="${INLINE}"><button class="${SLIM}border-0 bg-transparent bg-[linear-gradient(90deg,#5a3cc0,#7a54e6)] text-white shadow-[0_2px_10px_rgba(90,60,192,.35)] [&:hover:not(:disabled)]:brightness-[1.06]" data-action="rt-open" data-id="${x.id}">Share your experience</button></div>`;
}
/* Platform Complaint: once per question, within 7 days of the dispute answer; only for questions kept in the app's records. */
function complaintInline(x){
  if(!x.act||!x.dispute||!x.dispute.answeredAt) return '';
  if(x.complained) return '<span class="font-semibold">Platform Complaint submitted</span>';
  const left=7-Math.floor((Date.now()-x.dispute.answeredAt.getTime())/DAY);
  return left>0?`<button class="${SLIM+LINED}" data-action="complain" data-id="${x.id}">Raise Platform Complaint</button>`:'';
}
function actionBanner(x){
  const b=actionBannerBase(x), c=complaintInline(x), r=ratingInline(x)+(c?`<div class="${INLINE}">${c}</div>`:'');
  if(!r) return b;
  if(!b) return `<div class="${WARN}"><div><b>Rate this answer</b><span>Tell us how helpful the answer was.</span></div>${r}</div>`;
  return b.replace(/<\/div>$/,r+'</div>');
}
function ratePopup(x){
  if(S.rtOpen!==x.id) return '';
  const r=(S.rt&&S.rt.id===x.id)?S.rt:{stars:0};
  const stars=[1,2,3,4,5].map(n=>`<button type="button" class="${STAR+(n<=r.stars?STAR_ON:STAR_OFF)}" data-action="rt-star" data-id="${x.id}" data-n="${n}" aria-label="${n} star${n>1?'s':''}" aria-pressed="${n<=r.stars}">★</button>`).join('');
  return `<div class="${POP}${S.rtAuto===x.id?'col-span-full':POP_MID}" role="${S.rtAuto===x.id?'group':'dialog'}" aria-label="Rate this answer"><div class="${POP_HEAD}"><b>Rate this answer <span title="Required">*</span></b><button type="button" class="${LINK}" data-action="rt-close" aria-label="Close">✕</button></div><div class="flex gap-[6px]" role="group" aria-label="Rating (required)">${stars}</div><label class="mt-[10px] block text-[13px] font-semibold"><span>Feedback <small class="font-normal">(optional)</small></span><textarea id="rt-text" class="mt-[4px] block w-full resize-y rounded-[10px] border border-solid border-(color:--line-2) bg-(--surface) px-[10px] py-[8px] text-ink" rows="3" maxlength="300" data-id="${x.id}" placeholder="Share a few words about this answer">${esc(r.text||'')}</textarea></label><div class="mt-[8px] flex justify-end"><button class="${PRIMARY}" data-action="rt-submit" data-id="${x.id}"${r.stars?'':' disabled'}>Submit</button></div></div>`;
}
function popup(x){
  if(S.rtOpen===x.id) return ratePopup(x);
  if(!S.pop||S.pop.id!==x.id||!x.dispute) return '';
  const resp=S.pop.kind==='resp', title=resp?'Astrologer’s response':'Your reason', text=resp?x.dispute.answer:x.dispute.reason;
  if(!text) return '';
  return `<div class="${POP+POP_MID}max-h-[260px] overflow-auto" role="dialog" aria-label="${title}"><div class="${POP_HEAD}"><b>${title}</b><button type="button" class="${LINK}" data-action="pop-close" aria-label="Close">✕</button></div><p class="text-[14.5px] leading-[1.5]">${esc(text)}</p></div>`;
}
function qDetail(x){
  const mine=(x.type==='personal'?(x.files||[]):[]), theirs=x.refs||[];
  const meta = (x.who||x.lang)?`<div class="mt-[10px] grid gap-[2px] text-[13.5px] text-muted [&_b]:font-semibold [&_b]:text-ink">${x.who?`<span>Question for <b>${esc(x.who.name)}</b> (${esc(x.who.rel)}), ${esc(birthLine(x.who))}</span>`:''}${x.lang?`<span>Answer language: <b>${x.lang}</b></span>`:''}</div>`:'';
  let h=`<div class="${DETAIL}">
    <section class="${SEC}"><h4 class="${SEC_H}">Question timeline</h4>${timeline(x)}</section>
    <section class="${SEC}"><h4 class="${SEC_H}">Your question</h4><p>${esc(x.text)}</p>${meta}</section>`;
  if(x.answer) h+=`<section class="${SEC}${mine.length||theirs.length||x.review?'':' '+FULL}${x.status==='answered'?' pr-[170px]!':''}"><div class="mb-[6px] flex items-center justify-between gap-[10px]"><h4 class="text-[16px]">Astrologer’s answer</h4>${x.status==='answered'?`<button class="${SM+RED} absolute top-[50%] right-[16px] [transform:translateY(-50%)]" data-action="dispute-open" data-id="${x.id}">Raise a dispute</button>`:''}</div><p class="border-l-[3px] border-l-acc2 pl-[12px]">${esc(x.answer)}</p>${(x.links||[]).map(l=>`<p><a href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)}</a></p>`).join('')}${x.remedyId?`<p><button type="button" class="${LINK}" data-action="remedy" data-id="${x.id}">View remedy →</button></p>`:''}</section>`;
  if(mine.length||theirs.length) h+=`<section class="${SEC}"><h4 class="${SEC_H}">Attachments and references</h4>${theirs.length?attGroup('From the astrologer',theirs):''}${mine.length?attGroup('From you',mine):''}</section>`;
  if(x.dispute){
    h+=`<section class="${SEC}"><h4 class="${SEC_H}">Your dispute</h4>${x.dispute.reason?clipped(x,'reason','Your reason',x.dispute.reason,'Your reason: '):'<p>No reason was recorded for this dispute.</p>'}</section>`;
    if(x.dispute.answer) h+=`<section class="${SEC}"><h4 class="${SEC_H}">Astrologer’s response</h4>${clipped(x,'resp','Astrologer’s response',x.dispute.answer)}</section>`;
  }
  if(x.review) h+=`<section class="${SEC}"><h4 class="${SEC_H}">Your review</h4><div class="text-[15px] tracking-[2px] text-[#f5b301]" aria-label="${x.review.stars} out of 5 stars">${'★'.repeat(x.review.stars)}${'☆'.repeat(5-x.review.stars)}</div><p class="mt-[4px]">${esc(x.review.text)}</p></section>`;
  h+=popup(x);
  h+=actionBanner(x);
  if(x.status==='answered' && !x.answer) h+=`<div class="col-span-full mt-[6px] flex flex-wrap justify-end gap-[10px]"><button class="${MD+RED}" data-action="dispute-open" data-id="${x.id}">Raise a dispute</button></div>`;
  return h+'</div>';
}

/* ---------- Purchased Slots ---------- */
function renderPS(){
  const f=S.ps, opt=(v,l,cur)=>`<option value="${v}"${v===cur?' selected':''}>${l}</option>`;
  return `<div class="${FILTERS}min-[760px]:grid-cols-[minmax(220px,2fr)_minmax(150px,1fr)]">
    <label class="${SEARCH}">${ic.search}<span class="sr-only">Search</span><input class="${SEARCH_IN}" id="ps-q" type="search" placeholder="Search by astrologer or purchase ID" value="${esc(f.q)}"></label>
    <select class="${SELECT}" id="ps-status" aria-label="Filter by status">${opt('','All statuses',f.status)}${Object.entries(PS).map(([k,v])=>opt(k,v.l,f.status)).join('')}</select>
  </div>
  <div id="ps-list"></div>`;
}
function renderPSList(){
  const f=S.ps, q=f.q.trim().toLowerCase();
  const rows=PURCHASES.filter(p=>{
    const a=A(p.astro);
    if(q && !(a.name.toLowerCase().includes(q)||p.id.toLowerCase().includes(q))) return false;
    if(f.status && pState(p)!==f.status) return false;
    if(f.type && p.type!==f.type) return false;
    return true;
  });
  const el=$id('ps-list');
  if(!rows.length){
    el.innerHTML=`<div class="${LIST}"><div class="${EMPTY}"><h3 class="${EMPTY_H}">No purchases match these filters</h3><p>Clear the filters, or buy slots from Ask New.</p><p class="mt-[12px] flex flex-wrap justify-center gap-[8px]"><button class="${GHOST_SM}" data-action="clear-ps">Clear filters</button><button class="${SM+FILL}" data-action="tab" data-k="new">Go to Ask New</button></p></div></div>`;
    return;
  }
  el.innerHTML=`<div class="${COUNT}"><span>${rows.length} purchase${rows.length>1?'s':''}</span>${(f.q||f.status||f.type)?`<button class="${LINK}" data-action="clear-ps">Clear filters</button>`:''}</div>
  <div class="${LIST}">
    <div class="${HEAD+P_COLS}"><span>Astrologer</span><span>Purchase ID</span><span>Purchased</span><span>Available</span><span>Expires</span><span>Status</span><span></span></div>
    ${rows.map(pRow).join('')}
  </div>`;
}
function pRow(p){
  const a=A(p.astro), c=p.camp?C(p.camp):null, st=pState(p), open=S.openP.has(p.id);
  const av_=availNow(p);
  return `<article class="${ROW}" data-row data-id="${p.id}" data-focus="${p.id}">
    <button class="${LINE+P_COLS}[grid-template-areas:'a_a_s'_'id_dt_sl'_'ex_ex_ch']" data-action="toggle-p" data-id="${p.id}" aria-expanded="${open}">
      <span class="${WHO}">${av(a)}<span class="min-w-0"><b class="${WHO_B}">${esc(a.name)}</b><small class="${WHO_S}">${c?esc(c.name):esc(p.label||'Ask Anything')}</small></span></span>
      <span class="${CELL}[grid-area:id]"><span class="${LBL}">Purchase ID</span><span class="${NUM}">${p.id}</span></span>
      <span class="${CELL}[grid-area:dt]"><span class="${LBL}">Purchased</span>${fD(p.date)}<small>${fT(p.date)}</small></span>
      <span class="${CELL+RIGHT}[grid-area:sl]"><span class="${LBL}">Available</span><span class="${NUM}"><b>${av_}</b> of ${p.count}</span><span class="mt-[6px] block h-[6px] min-w-[70px] overflow-hidden rounded-[99px] bg-(--surface-2)" aria-hidden="true"><i class="block h-full rounded-[99px] bg-acc2" style="width:${Math.round(p.used/p.count*100)}%"></i></span></span>
      <span class="min-w-0 text-[13.5px] [grid-area:ex]"><span class="${LBL}">Expires</span>${st==='used'?'<small>Not applicable</small>':fD(p.expiry)}${(st==='active'||st==='expiring')?`<small class="block ${st==='expiring'?'text-(--amber)':''}">${left(p.expiry-NOW)}</small>`:''}</span>
      <span class="${STATUS}">${pill(st,PS)}</span>
      <span class="${CHEV}">${ic.chev}</span>
    </button>
    <div class="${FOLD}"><div class="${FOLD_IN}">${pDetail(p)}</div></div>
  </article>`;
}
function pDetail(p){
  const a=A(p.astro), c=p.camp?C(p.camp):null, st=pState(p), exp=st==='expired'?p.count-p.used:0;
  const note = st==='expired'
    ? `<div class="${NOTE_RED}">${ic.info}<span>${exp} unused slot${exp>1?'s':''} expired on ${fDT(p.expiry)}. Expired slots can’t be used or refunded.</span></div>`
    : st==='used'
    ? `<div class="${NOTE_GREEN}">${ic.check}<span>All slots from this purchase have been used. Track your questions in My Questions.</span></div>`
    : `<div class="${st==='expiring'?NOTE_AMBER:NOTE_GOLD}">${ic.clock}<span>Use ${availNow(p)>1?'these slots':'this slot'} by <b>${fDT(p.expiry)}</b> (${left(p.expiry-NOW)}). Unused slots expire 7 days after payment and aren’t refunded.</span></div>`;
  return `<div class="${DETAIL}">
    <section class="${SEC}"><h4 class="${SEC_H}">Purchase details</h4><dl class="${KV}">
      <dt>Purchase ID</dt><dd class="${NUM}">${p.id}</dd>
      <dt>Astrologer</dt><dd>${esc(a.name)}</dd>
      <dt>Campaign</dt><dd>${c?esc(c.name)+(c.kind==='special'?' '+spc(c):''):esc(p.label||'Ask Anything (no campaign)')}</dd>
      <dt>Purchased</dt><dd>${fDT(p.date)}</dd>
      <dt>Expiry</dt><dd>${fDT(p.expiry)}</dd>
    </dl></section>
    <section class="${SEC}"><h4 class="${SEC_H}">Slots</h4><dl class="${KV}">
      <dt>Purchased</dt><dd>${p.count}</dd>
      <dt>Used</dt><dd>${p.used}</dd>
      ${exp?`<dt>Expired unused</dt><dd>${exp}</dd>`:''}
      <dt>Available</dt><dd><b>${availNow(p)}</b></dd>
      <dt>Slot status</dt><dd>${pill(st,PS)}</dd>
    </dl>
    <h4 class="mt-[14px] ${SEC_H}">Transaction</h4><dl class="${KV}">
      <dt>Transaction ID</dt><dd class="${NUM}">${p.txn}</dd>
      <dt>Price per slot</dt><dd>${inr(p.unit)}</dd>
      <dt>Amount paid</dt><dd>${inr(p.paid)}</dd>
    </dl></section>
    <div class="grid gap-[10px] ${FULL}">${note}
      ${availNow(p)?`<div class="flex flex-wrap items-center gap-[8px]"><button class="${PRIMARY}" data-action="ask-now" data-id="${p.id}">Ask now</button><small>Opens the question form for ${esc(a.name)}${c?', '+esc(c.name):''}.</small></div>`:''}
    </div>
  </div>`;
}

/* ---------- Ask New ---------- */
const constellation = `<svg class="pointer-events-none absolute top-[-6px] right-[-10px] h-[150px] w-[240px] opacity-90 to-560:w-[170px] to-560:opacity-45" viewBox="0 0 240 150" aria-hidden="true"><g stroke="#C9A55A" stroke-width=".8" opacity=".55" fill="none"><path d="M30 110 L78 76 L120 92 L162 48 L208 64 L190 118 L120 92"/></g><g fill="#E7C77F"><circle cx="30" cy="110" r="2.2"/><circle cx="78" cy="76" r="3"/><circle cx="120" cy="92" r="2.4"/><circle cx="162" cy="48" r="3.4"/><circle cx="208" cy="64" r="2.2"/><circle cx="190" cy="118" r="2.6"/><circle cx="60" cy="30" r="1.2"/><circle cx="140" cy="20" r="1"/><circle cx="226" cy="24" r="1.4"/><circle cx="100" cy="132" r="1"/></g></svg>`;
const BROWSE_LIMIT = 4;
function renderAN(){
  if(S.selAstro){ // next page: this astrologer's campaigns and Ask anything
    return `<section class="mb-[28px] overflow-clip rounded-[18px] border border-(color:--line) bg-(--surface) ${GLASS}" aria-label="Buy question slots"><div class="p-[16px]"><div id="ap">${astroPanel(A(S.selAstro))}</div></div></section>`;
  }
  return `<section class="mb-[28px] overflow-clip rounded-[18px] border border-(color:--line) bg-(--surface) ${GLASS}" aria-labelledby="aa-h">
    <div class="relative overflow-hidden bg-(--hero) bg-[radial-gradient(circle_260px_at_100%_0%,color-mix(in_srgb,var(--acc2)_28%,transparent),transparent_70%)] px-[20px] pt-[22px] pb-[20px] text-ink">${constellation}
      <h2 id="aa-h" class="mb-[4px] text-[28px] text-ink">Ask Anything</h2>
      <div class="mt-[12px] flex flex-wrap gap-[6px] [&>span]:rounded-[99px] [&>span]:border [&>span]:border-[color-mix(in_srgb,var(--ink)_25%,transparent)] [&>span]:px-[10px] [&>span]:py-[3px] [&>span]:text-[12.5px]"><span>Slots valid for 7 days</span><span>Full refund if unanswered</span></div>
    </div>
    <div class="p-[16px]">
      <div class="mb-[10px] flex items-center gap-[10px]"><span class="grid size-[24px] flex-none place-items-center rounded-[50%] bg-(--gold-soft) text-[13px] font-bold text-em">1</span><h3 class="text-[18px]">Choose an astrologer</h3></div>
      <div class="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-[10px] to-560:grid-cols-[1fr]">${listed().map(astroCard).join('')}</div>
    </div>
  </section>`;
}
function chipsHtml(){
  const counts={}; openCamps().forEach(c=>counts[c.cat]=(counts[c.cat]||0)+1);
  return CATS.map(c=>`<option value="${c}"${S.cat===c?' selected':''}>${c} (${counts[c]||0})</option>`).join('');
}
function campList(){
  const list=openCamps().filter(c=>c.cat===S.cat);
  if(!list.length) return `<div class="empty">No active ${S.cat} campaigns right now. Try Ask Anything instead.</div>`;
  const all=!!S.browseAll[S.cat];
  const shown = all? list : list.slice(0,BROWSE_LIMIT);
  return `<div class="camps two">${shown.map(c=>campCard(c,'b')).join('')}</div>
    ${list.length>BROWSE_LIMIT?`<div class="browse-more"><button class="btn btn-ghost" data-action="browse-all" aria-expanded="${all}">${all?'Show fewer':`View all ${list.length} ${S.cat} campaigns`}</button></div>`:''}`;
}
function slotsChip(a){
  const cs=CAMPS.filter(c=>c.astro===a.id); if(!cs.length) return '';
  return slotChip({left:cs.reduce((x,c)=>x+c.left,0),total:cs.reduce((x,c)=>x+c.total,0)});
}
const SLOTS = {
  green:'border-[color-mix(in_srgb,var(--green)_45%,transparent)] bg-[color-mix(in_srgb,var(--green)_14%,var(--glass-base))] text-green shadow-[0_0_10px_color-mix(in_srgb,var(--green)_55%,transparent)] ',
  yellow:'border-[color-mix(in_srgb,#f6c244_55%,transparent)] bg-(--amber-soft) text-(--amber) shadow-[0_0_10px_color-mix(in_srgb,#f6c244_55%,transparent)] ',
  red:'border-[color-mix(in_srgb,#ff6b5a_55%,transparent)] bg-(--red-soft) text-red shadow-[0_0_10px_color-mix(in_srgb,#ff6b5a_55%,transparent)] '
};
function slotChip(sl,bare){
  const r=sl.left/sl.total, tone=r>=0.8?'green':r>=0.5?'yellow':'red';
  return `<span class="${SLOTS[tone]}ml-auto inline-flex flex-none items-baseline gap-[3px] rounded-[999px] border px-[8px] py-[2px] text-[12px] font-bold" title="Question slots remaining">${sl.left}/${sl.total}${bare?'':'<small class="text-[10.5px] font-medium opacity-85 [@container(max-width:234px)]:hidden">slots left</small>'}</span>`;
}
/* The whole card is the button: it lifts under the mouse and presses in on a click or tap */
const ASTRO = "relative flex min-w-0 cursor-pointer flex-col gap-[8px] rounded-[14px] border border-solid border-(color:--line) bg-(--surface) px-[12px] pb-[11px] text-start [container-type:inline-size] [transition:transform_.18s_ease,box-shadow_.18s_ease,border-color_.18s_ease] hover:border-acc2 hover:shadow-[0_0_0_1px_var(--acc2),0_10px_24px_rgba(20,12,60,.22)] hover:[transform:translateY(-3px)] active:border-acc2 active:[transform:scale(.985)] motion-reduce:[transform:none]! [&_.ar-plan]:top-[10px]! [&&]:pt-[12px]! " + GLASS;
function astroCard(a){
  return `<button class="${ASTRO}" data-action="pick-astro" data-id="${a.id}">
    <span class="flex min-w-0 items-center gap-[10px] ${a.sub?'pr-[32px]':''}">${av(a,'md')}<span class="min-w-0"><b class="block text-[14.5px] leading-[1.25] font-semibold text-em">${esc(a.name)}</b><span class="block text-[12.5px] text-muted ${CUT}">${esc(a.spec)}</span><span class="block text-[12.5px] text-muted ${CUT}">${esc(a.langs)}</span></span></span>
    ${a.sub?planBadgeHtml(a.tier||"Subscribed"):''}
    <span class="flex items-center gap-[6px] text-[12px] whitespace-nowrap"><span>${a.exp} yrs exp</span><span class="font-semibold text-em">★ ${a.rating}</span>${slotsChip(a)}</span>
    <span class="mt-auto flex items-center justify-between gap-[10px] pt-[4px]"><span class="min-w-0 text-[12.5px] leading-[1.3] text-muted">From <span class="font-semibold whitespace-nowrap text-ink">${inr(shared.subFrom)}/month</span></span></span>
  </button>`;
}
function subGate(a, compact){
  return `<div class="grid gap-[12px] ${GLASS}">
    <div><h4 class="text-[18px]">Subscribe to ${esc(a.name)} first</h4></div>
    <div class="font-heading text-[28px] text-em">From ${inr(shared.subFrom)} <small class="text-[14px]">for 30 days: Silver, Gold or Platinum</small></div>
    ${compact?'':`<ul class="m-0 grid list-none gap-[6px] p-0 text-[14px] [&>li]:relative [&>li]:pl-[22px] [&>li]:before:absolute [&>li]:before:top-[5px] [&>li]:before:left-[3px] [&>li]:before:h-[9px] [&>li]:before:w-[5px] [&>li]:before:[transform:rotate(45deg)] [&>li]:before:border-0 [&>li]:before:border-r-2 [&>li]:before:border-b-2 [&>li]:before:border-green [&>li]:before:content-['']"><li>Buy Ask Anything and campaign question slots</li><li>Weekly forecasts and posts from ${esc(shortName(a))}</li><li>Early access to new campaigns and live sessions</li></ul>`}
    <div><button class="${MD}border-0 text-(--ctaink) ${CTA}" data-action="subscribe" data-id="${a.id}">Subscribe</button></div>
  </div>`;
}
/* Payment bar: in its place below the cards; with something selected (data-on) it becomes a small bar that stays at the bottom of the screen */
const TOTAL = BOX + "group/total mt-[14px] bg-(--surf) data-on:sticky data-on:bottom-0 data-on:z-3 data-on:flex data-on:animate-[tq-bar_.25s_ease] data-on:items-center data-on:gap-[12px] data-on:rounded-b-none data-on:pt-[10px] data-on:pb-[calc(10px_+_env(safe-area-inset-bottom,0px))] data-on:shadow-[0_-6px_20px_rgba(20,12,60,.18)]";
function astroPanel(a){
  return `<div class="rounded-[16px] border border-acc2 bg-(--surface-2) p-[14px]" id="ap-box">
    <div class="mb-[12px] flex items-center gap-[12px]">${av(a,'md')}<div><h3 class="text-[20px] to-560:text-[18px]">${esc(a.name)}</h3><small>${esc(a.spec)}</small></div>
      <button class="${GHOST_SM} ml-auto flex-none [&>svg]:size-[16px] [&>svg]:flex-none" data-action="close-astro">${ic.back} Astrologers</button></div>
    ${a.sub?`<div class="mb-[12px] flex flex-wrap items-center gap-[8px] text-[13.5px]"><span class="${PILL+GREEN}">Subscription active</span><small>Valid until ${fD(a.subUntil)}</small></div>
      <div class="flex flex-col gap-[2px] ${PANEL}">
        <div class="mx-0 mt-0 mb-[12px] flex flex-wrap gap-[6px]" role="group" aria-label="What to buy">${['camps','aa'].map(k=>`<button class="${CHIP}gap-[6px]" aria-pressed="${apTab(a)===k}" data-action="ap-tab" data-a="${a.id}" data-k="${k}">${k==='camps'?'Campaigns':'Ask anything'}</button>`).join('')}</div>
        <div class="[perspective:2400px]" id="ap-flip"><div>
          <div id="apc-box" role="group" aria-label="Campaigns"${apTab(a)==='camps'?'':' hidden'}>${apcInner(a,false)}</div>
          <div id="aa-config" role="group" aria-label="Ask anything"${apTab(a)==='aa'?'':' hidden'}>${aaConfig(a)}</div>
        </div></div>
      </div>
      <div class="${TOTAL}"${cartLines(a).length?' data-on':''} id="ap-total" role="group" aria-label="Your payment">${totalInner(a)}</div>
      <p class="mx-0 my-[8px] text-center text-[13px] text-muted">Slots expire 7 days after purchase.</p>`
    :`<div class="mb-[14px] ${PANEL}">${subGate(a)}</div>
      <div class="mx-[2px] mt-0 mb-[8px] justify-start ${LOCK}">${ic.lock} Unlocks after subscribing</div>
      <div class="pointer-events-none grid gap-[14px] opacity-55 saturate-[.6] min-[900px]:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] min-[900px]:items-start" inert>
        <div class="flex flex-col gap-[2px] ${PANEL}">${aaConfig(a,true)}</div>
        <div class="flex flex-col gap-[2px] ${PANEL}">${apcInner(a,true)}</div>
      </div>`}
  </div>`;
}
function typeOptions(prices,offers,sel,scope,disabled){
  return `<div class="types" role="radiogroup" aria-label="Question type">${Object.keys(TYPE).filter(t=>prices[t]).map(t=>{
    const pct=(offers&&offers[t])||0, base=prices[t], now=disc(base,pct);
    return `<button class="type" role="radio" aria-checked="${sel===t}" ${disabled?'tabindex="-1"':''} ${scope?`data-action="set-type" ${scope} data-t="${t}"`:''}>
      <span class="radio"></span><b>${TYPE[t].name}</b>
      <span class="price"><span class="now">${inr(now)}</span>${pct?`<s>${inr(base)}</s> <span class="off">${pct}% off</span><span class="save">Save ${inr(base-now)}</span>`:''}</span>
      <span class="td">${TYPE[t].d}</span>
    </button>`;}).join('')}</div>`;
}
function summaryBlock(unit,pct,qty){
  const now=disc(unit,pct), orig=unit*qty, fin=now*qty;
  return `<div class="summary">
    <div><span>Original price (${inr(unit)} × ${qty})</span><span>${inr(orig)}</span></div>
    ${pct?`<div class="disc"><span>Offer (${pct}% off)</span><span>−${inr(orig-fin)}</span></div>`:''}
    <div class="tot"><span>Total payable</span><span>${inr(fin)}</span></div>
  </div>`;
}
/* A purchase can mix question types: every type has its own quantity (General and Personal can be bought together). */
const MAX_PER_TYPE = 5;
const AA_MAX = 20;
/* Buying has no General / Personal split: every slot is one question at the astrologer's standard (General) price. */
const UT = prices => prices.general?'general':Object.keys(prices)[0];
function initQ(prices){ const q={}; let first=true; Object.keys(TYPE).forEach(t=>{ if(prices[t]){ q[t]=first?1:0; first=false; } }); return q; }
function buyLines(prices,offers,q,camp){
  return Object.keys(TYPE).filter(t=>prices[t]&&(q[t]||0)>0).map(t=>{ const pct=(offers&&offers[t])||0; return {type:t,camp:camp||null,qty:q[t],unit:prices[t],pct,final:disc(prices[t],pct)*q[t]}; });
}
const linesTotal = L => L.reduce((x,l)=>x+l.final,0);
const linesQty = L => L.reduce((x,l)=>x+l.qty,0);
const lineName = l => l.camp?esc(C(l.camp).name):'Ask anything';
/* A campaign's remaining slots are shared by all types. */
const campCap = (c,q) => t => { const others=Object.keys(q).filter(k=>k!==t).reduce((x,k)=>x+(q[k]||0),0); return Math.max(q[t]||0,Math.min(MAX_PER_TYPE,c.left-others)); };
function summaryMulti(L){
  if(!L.length) return `<div class="${SUM}"><div class="${SUM_TOTAL}"><span>Total payable</span><span>${inr(0)}</span></div></div>`;
  const orig=L.reduce((x,l)=>x+l.unit*l.qty,0), fin=linesTotal(L);
  return `<div class="${SUM}">
    ${L.map(l=>`<div class="${SUM_ROW}"><span>${lineName(l)} (${inr(l.unit)} × ${l.qty})</span><span>${inr(l.unit*l.qty)}</span></div>`).join('')}
    ${orig>fin?`<div class="${SUM_ROW}text-green"><span>Offer savings</span><span>−${inr(orig-fin)}</span></div>`:''}
    <div class="${SUM_TOTAL}"><span>Total payable (${linesQty(L)} question${linesQty(L)>1?'s':''})</span><span>${inr(fin)}</span></div>
  </div>`;
}
function typeRows(prices,offers,q,capOf,scope){
  return `<div class="qtypes" role="group" aria-label="Number of questions of each type">${Object.keys(TYPE).filter(t=>prices[t]).map(t=>{
    const pct=(offers&&offers[t])||0, base=prices[t], now=disc(base,pct), n=q[t]||0, max=capOf(t);
    return `<div class="type-row${n?' has':''}">
      <div class="tr-main"><b>${TYPE[t].name}</b><span class="td">${TYPE[t].d}</span>
        <span class="tr-price"><span class="now">${inr(now)}</span>${pct?` <s>${inr(base)}</s> <span class="off">${pct}% off</span>`:''}<small> per question</small></span></div>
      <span class="stepper"><button data-action="qty" data-t="${t}" data-d="-1" ${scope} aria-label="Fewer ${TYPE[t].name}s" ${n<=0?'disabled':''}>−</button><output aria-live="polite">${n}</output><button data-action="qty" data-t="${t}" data-d="1" ${scope} aria-label="More ${TYPE[t].name}s" ${n>=max?'disabled':''}>+</button></span>
    </div>`;}).join('')}</div>`;
}
function oneRow(prices,offers,q,max,scope,label,desc){
  const t=UT(prices), pct=(offers&&offers[t])||0, base=prices[t], now=disc(base,pct), n=q[t]||0;
  return `<div class="flex items-center justify-between gap-[12px] rounded-[12px] border px-[12px] py-[11px] ${n?'border-green bg-[color-mix(in_srgb,var(--teal-soft)_40%,var(--surface))] shadow-[0_0_0_1px_var(--green)]':'border-(color:--line) bg-(--surface)'}">
    <div class="grid min-w-0 gap-[2px]"><b class="text-[14.5px] font-semibold">${label}</b>${desc?`<span class="${PRICE_S}">${desc}</span>`:''}
      <span class="${PRICE_S}"><span class="${PRICE_NOW}">${inr(now)}</span>${pct?` <s class="text-muted">${inr(base)}</s> <span class="${OFF}text-[12px]">${pct}% off</span>`:''}<small> per question</small></span></div>
    <span class="shrink-0 ${STEPPER}"><button data-action="qty" data-t="${t}" data-d="-1" ${scope} aria-label="Fewer questions" ${n<=0?'disabled':''}>−</button><output aria-live="polite">${n}</output><button data-action="qty" data-t="${t}" data-d="1" ${scope} aria-label="More questions" ${n>=max?'disabled':''}>+</button></span>
  </div>`;
}
function buyButton(L,action,id){
  return `<button class="${PRIMARY} w-full group-data-on/total:w-auto group-data-on/total:flex-none" data-action="${action}" data-id="${id}" ${L.length?'':'disabled'}>${L.length?`<span><span class="to-560:group-data-on/total:hidden">Review and pay</span><span class="hidden to-560:group-data-on/total:inline">Pay</span> ${inr(linesTotal(L))}</span>`:'Choose at least one question'}</button>`;
}
function aaConfig(a,locked){
  const st=S.aa[a.id]||(S.aa[a.id]={q:{}});
  const scope=`data-scope="aa" data-id="${a.id}"`;
  const t=UT(a.prices), pct=(a.offers&&a.offers[t])||0, now=disc(a.prices[t],pct);
  if(locked) return `<div><h4 class="text-[19px]">Ask anything</h4></div><p class="mt-[8px]">Any question, no fixed topic.</p><p class="${PRICE_S}"><span class="${PRICE_NOW}">${inr(now)}</span>${pct?` <s class="text-muted">${inr(a.prices[t])}</s>`:''}<small> per question</small></p>`;
  return `${oneRow(a.prices,a.offers,st.q,AA_MAX,scope,'Ask anything','Any question, no fixed topic')}`;
}
/* One payment for this astrologer: Ask Anything questions and the picked campaign together. */
function cartLines(a){
  const aa=S.aa[a.id];
  const camps=CAMPS.filter(c=>c.astro===a.id).flatMap(c=>S.pc[c.id]?buyLines(c.prices,c.offers,S.pc[c.id].q,c.id):[]);
  return buyLines(a.prices,a.offers,aa?aa.q:{}).concat(camps);
}
const apTab = a => (S.apc[a.id]&&S.apc[a.id].tab) || (CAMPS.some(c=>c.astro===a.id)?'camps':'aa');
const totalInner = a => {
  const L=cartLines(a);
  const n=linesQty(L), list=L.map(l=>`${lineName(l)} × ${l.qty}`).join(', ');
  return `<p class="mb-[10px] text-[14px] leading-[1.4] group-data-on/total:mb-0 group-data-on/total:min-w-0 group-data-on/total:flex-1">${n?`<b class="block ${CUT}">${n} question${n>1?'s':''}</b><span class="block text-[13px] text-muted ${CUT}" title="${list}">${list}</span>`:'Nothing selected yet'}</p>`+buyButton(L,'buy-all',a.id);
};
/* The bar follows the scroll only while something is selected (data-on) */
function refreshTotal(aid){ const el=$id('ap-total'); if(el){ el.innerHTML=totalInner(A(aid)); el.toggleAttribute('data-on',cartLines(A(aid)).length>0); } }
/* Selected astrologer's campaigns: one card each, with its own quantity steppers. One order can mix several campaigns and Ask Anything. */
function apcInner(a,locked){
  const st=S.apc[a.id]||(S.apc[a.id]={info:new Set()}); if(!st.info) st.info=new Set();
  const all=CAMPS.filter(c=>c.astro===a.id);
  const head=locked?`<div><h4 class="text-[19px]">Campaigns</h4></div>`:''; // when open, the tab above already names it
  if(!all.length) return head+`<p class="text-[14px] text-muted ${locked?'mt-[12px]':''}">No active campaigns from this astrologer right now. Ask anything is always available.</p>`;
  const cards=all.map(c=>{
    const pc=(S.pc[c.id]&&S.pc[c.id].q)||{}, t=UT(c.prices), n=pc[t]||0, pct=(c.offers&&c.offers[t])||0, now=disc(c.prices[t],pct);
    const info=st.info.has(c.id), sold=c.left<=0;
    return `<div class="flex min-w-0 flex-col gap-[6px] rounded-[16px] border-2 bg-(--surface) p-[14px] [container-type:inline-size] ${n?'border-green':'border-(color:--line)'}${sold?' opacity-65':''}">
      <div class="flex min-h-[26px] items-center gap-[5px] whitespace-nowrap *:flex-none">${spc(c).replace(' Campaign','<span class="[@container(max-width:262px)]:hidden"> Campaign</span>')}${offBadge(c)}<span class="ml-auto min-w-0 flex-initial! rounded-[12px] px-[8px] py-[3px] text-[11.5px] font-semibold ${CUT}${sold?'bg-(--red-soft) text-red':'bg-(--teal-soft) text-em'}">${sold?'Sold out':`${c.left} <span class="[@container(max-width:314px)]:hidden">slots available</span><span class="hidden [@container(max-width:314px)]:inline">left</span>`}</span></div>
      <b class="block text-[17px] leading-[1.3] text-em ${CUT}">${esc(c.name)}</b>
      <small>${c.cat}, valid until ${fD(c.to)}</small>
      <span class="flex min-h-[30px] items-baseline text-[13px] text-muted"><b class="mr-[6px] text-[20px] text-em">${inr(now)}</b>${pct?`<s class="mx-[4px]">${inr(c.prices[t])}</s>`:''}<small class="ml-[2px]"> per question</small></span>
      <small class="min-h-[1.3em]">${maxOff(c)?esc(c.offer||'Offer price'):'&nbsp;'}</small>
      ${info?`<p class="text-[13px] leading-[1.55]">${esc(c.long)}</p>`:''}
      <div class="mt-auto flex items-center justify-between gap-[8px] pt-[8px]"><button class="${LINK}" data-action="camp-info" data-a="${a.id}" data-id="${c.id}" aria-expanded="${info}">${info?'Hide details':'Details'}</button>${locked||sold?'':`<span class="ml-auto ${STEPPER}"><button data-action="qty" data-scope="pc" data-id="${c.id}" data-t="${t}" data-d="-1" aria-label="Decrease quantity" ${n<=0?'disabled':''}>−</button><output aria-live="polite">${n}</output><button data-action="qty" data-scope="pc" data-id="${c.id}" data-t="${t}" data-d="1" aria-label="Increase quantity" ${n>=c.left?'disabled':''}>+</button></span>`}</div>
    </div>`;}).join('');
  return head+`<div class="grid grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-[12px]${locked?' mt-[12px]':''}">${cards}</div>`;
}
/* Tab change: the content turns over like a card (Ask anything one way, Campaigns back the other way); the tabs stay still. */
const FLIP_MS=520;
function flipAp(k){
  const wrap=$id('ap-flip'), camps=$id('apc-box'), aa=$id('aa-config'); if(!wrap||!camps||!aa) return;
  const card=wrap.firstElementChild, show=x=>{ camps.hidden=x!=='camps'; aa.hidden=x!=='aa'; };
  const from=camps.hidden?'aa':'camps', h0=wrap.offsetHeight;
  [wrap,card].forEach(el=>el.getAnimations().forEach(x=>x.cancel())); // a quick second click starts again from what is on screen
  wrap.classList.remove('overflow-clip');
  if(from===k||matchMedia('(prefers-reduced-motion:reduce)').matches){ show(k); return; }
  show(k); const h1=wrap.offsetHeight; show(from);
  const way=k==='aa'?-1:1, half=FLIP_MS/2;
  wrap.classList.add('overflow-clip');
  const size=wrap.animate([{height:h0+'px'},{height:h1+'px'}],{duration:FLIP_MS,easing:'ease-in-out'});
  size.onfinish=()=>wrap.classList.remove('overflow-clip');
  card.animate([{transform:'rotateY(0deg)'},{transform:`rotateY(${90*way}deg)`}],{duration:half,easing:'ease-in',fill:'forwards'}).onfinish=e=>{
    show(k);
    card.animate([{transform:`rotateY(${-90*way}deg)`},{transform:'rotateY(0deg)'}],{duration:half,easing:'ease-out'});
    e.target.cancel();
  };
}
function refreshApc(aid){ const el=$id('apc-box'); if(el) el.innerHTML=apcInner(A(aid),false); refreshTotal(aid); }
function campCard(c,ctx){
  const a=A(c.astro), key=ctx+':'+c.id, open=S.openCamp.has(key);
  const st=S.cs[c.id]||(S.cs[c.id]={q:initQ(c.prices)});
  const fo=cFromOrig(c), fromNow=cFrom(c);
  const scope=`data-scope="camp" data-id="${c.id}" data-ctx="${ctx}"`;
  const L=buyLines(c.prices,c.offers,st.q,c.id);
  return `<article class="camp${open?' open':''}" id="camp-${ctx}-${c.id}">
    <div class="camp-top">${av(a)}<div class="who"><b>${esc(a.name)}</b><small>★ ${a.rating}</small></div><span class="tag">${c.cat}</span>${spc(c)}${offBadge(c)}</div>
    <h3>${esc(c.name)}</h3>
    <p class="short">${esc(c.short)}</p>
    <dl class="camp-meta">
      <div><dt>Valid until</dt><dd>${fD(c.to)}</dd></div>
      <div><dt>Slots left</dt><dd>${slotChip({left:c.left,total:c.total},true)}</dd></div>
      <div><dt>From</dt><dd>${inr(fromNow)}${fo.pct?`<s>${inr(fo.orig)}</s>`:''}</dd></div>
    </dl>
    <div class="camp-foot"><span class="offer-note">${maxOff(c)?esc(c.offer||'Offer price'):''}</span>
      <button class="btn btn-ghost btn-sm" data-action="toggle-camp" data-id="${c.id}" data-ctx="${ctx}" aria-expanded="${open}">${open?'Hide details':'View campaign'}</button></div>
    <div class="camp-detail"><div><div class="in">
      <p class="long">${esc(c.long)}</p>
      <div class="two-col">
        <div class="mini"><span class="lbl2">Astrologer</span><b>${esc(a.name)}</b><br><small>${esc(a.spec)}, ${a.exp} yrs, ★ ${a.rating}</small></div>
        <div class="mini"><span class="lbl2">Campaign validity</span><b>${fD(c.from)} to ${fD(c.to)}</b><br><small>${c.left} of ${c.total} slots left</small><div class="bar"><i style="width:${Math.round(c.left/c.total*100)}%"></i></div></div>
      </div>
      ${a.sub
        ? `<div><div class="fl" style="font-weight:600;font-size:14px">Choose how many questions</div>${typeRows(c.prices,c.offers,st.q,campCap(c,st.q),scope)}
           ${summaryMulti(L)}
           ${buyButton(L,'buy-camp',c.id)}
           <p class="fine">You’re subscribed to ${esc(a.name)}. Slots must be used within 7 days of payment, or before the campaign ends if that is earlier.</p></div>`
        : `<div><div class="fl" style="font-weight:600;font-size:14px;margin-bottom:-4px">Question prices</div>${typeOptions(c.prices,c.offers,null,null,true)}<div class="box" style="background:var(--surface-2)">${subGate(a,true)}</div></div>`}
    </div></div></div>
  </article>`;
}
function refreshCamp(id){
  const el=$id(`camp-b-${id}`); if(el) el.outerHTML=campCard(C(id),'b');
}

/* ---------- Payment (unchanged flow) ---------- */
function openPay(o){ S.pay={status:'review',fail:false,...o}; renderOverlay(); }
function payBody(){
  const p=S.pay, a=A(p.astro);
  if(p.status==='success'){
    const purs=p.purs.map(P), sameDay=purs.every(x=>+x.expiry===+purs[0].expiry);
    const useBy=sameDay?`Use your slot${linesQty(p.lines)>1?'s':''} by <b>${fDT(purs[0].expiry)}</b>.`:purs.map((x,i)=>`${lineName(p.lines[i])}: use by <b>${fDT(x.expiry)}</b>.`).join('<br>');
    return {title:'Payment successful',body:`
      <div class="${OK}"><span class="${OK_IC}">${ic.check}</span><h4 class="text-[22px]">Payment successful</h4><p class="text-[14px] text-muted">Your slots are ready to use.</p></div>
      <dl class="${KV}"><dt>Transaction ID</dt><dd class="${NUM}">${p.txn}</dd><dt>Astrologer</dt><dd>${esc(a.name)}</dd>${p.lines.map((l,i)=>`<dt>${lineName(l)}</dt><dd>${l.qty} · <span class="${NUM}">${purs[i].id}</span></dd>`).join('')}<dt>Total slots</dt><dd>${linesQty(p.lines)}</dd><dt>Amount paid</dt><dd>${inr(p.final)}</dd><dt>Paid with</dt><dd>${esc(p.via)}</dd></dl>
      <div class="${NOTE_GOLD}">${ic.clock}<span>${useBy} Unused slots expire and aren’t refunded.</span></div>`,
      foot:`<div class="${HALVES}"><button class="${GHOST}" data-action="pay-later">Ask later</button><button class="${PRIMARY}" data-main data-action="pay-now">Ask now</button></div>`};
  }
  const proc=p.status==='processing';
  const failBox=p.status==='failed'?`<div class="${NOTE_RED}" role="alert">${ic.warn}<span><b>Payment failed.</b> You weren’t charged and no slots were added. Please try again.</span></div>`:'';
  const low=pay.balance()<p.final;
  const methods=`<div><div class="text-[14px] font-semibold">Pay with</div><div class="${PAY.all}"><div class="${PAY.box(low)}"><b>AstroConnect Wallet</b><span class="${PAY.balance}">${balanceText(pay.balance())}</span></div>
    ${low&&!proc?`<p class="${PAY.low}" role="status">${shortText(pay.balance(),p.final)} <button type="button" class="${PAY.link}" data-action="pay-recharge">Recharge now</button></p>`:''}</div></div>`;
  const btn=`<button class="${PRIMARY} w-full" data-main data-action="pay-go" ${proc||low?'disabled':''}>${proc?'<span class="size-[16px] animate-[in-spin_.7s_linear_infinite] rounded-[50%] border-2 border-current border-r-transparent"></span> Processing payment…':(p.status==='failed'?`Try again, pay ${inr(p.final)}`:`Pay ${inr(p.final)}`)}</button>`;
  return {title:'Purchase summary',body:`${failBox}
    <dl class="${KV}"><dt>Astrologer</dt><dd>${esc(a.name)}</dd></dl>
    ${summaryMulti(p.lines)}
    ${methods}
    <div class="${NOTE_GOLD}">${ic.clock}<span>Slots must be used within 7 days of payment, or before the campaign ends if that is earlier. Unused slots expire and aren’t refunded.</span></div>`,
    foot:btn};
}
function doPay(){
  const p=S.pay; if(!p||p.status==='processing'||p.status==='success') return;
  p.status='processing'; renderOverlay();
  setTimeout(()=>{
    if(!S.pay||S.pay!==p) return;
    if(p.fail){ p.status='failed'; renderOverlay(); return; }
    if(!p.txn){
      const a=A(p.astro);
      const paidRef=pay.charge(p.final,`Text question slots · ${a.name}`,p.lines.map(l=>({n:l.camp?C(l.camp).name:'Ask anything',q:l.qty,p:disc(l.unit,l.pct)})));
      if(!paidRef){ p.status='review'; renderOverlay(); return; }
      p.via='AstroConnect Wallet'; p.txn=paidRef; // the Wallet's reference
      {
        // One payment, one transaction ID, and one purchase record per question type and source.
        const purs=p.lines.map(l=>{ const pur={id:'P-'+(pSeq++),astro:p.astro,camp:l.camp,type:l.type,date:new Date(),count:l.qty,used:0,txn:p.txn,unit:disc(l.unit,l.pct),paid:l.final}; // D-07: 7 days from purchase, or the campaign's end if that is earlier
          pur.expiry=new Date(Math.min(pur.date.getTime()+7*DAY,l.camp?C(l.camp).to.getTime():Infinity)); return pur; });
        PURCHASES.unshift(...purs); p.purchaseId=purs[0].id; p.purs=purs.map(x=>x.id);
        p.lines.forEach(l=>{ if(l.camp) C(l.camp).left-=l.qty; });
        saved.purs=purs.map(x=>({...x})).concat(saved.purs);
        if(p.cart){ S.aa[a.id].q={}; CAMPS.filter(c=>c.astro===a.id).forEach(c=>{ delete S.pc[c.id]; }); } // paid, so the same questions are not left selected
      }
      storeSaved(saved);
    }
    p.status='success'; renderOverlay(); renderTabs();
  },1300);
}
function closePay(){
  const p=S.pay; S.pay=null; renderOverlay();
  if(p && p.status==='success'){
    if(S.tab==='new'){ renderPanel(); }
  }
}

/* ---------- Question form ---------- */
const blankNP = () => ({name:'',rel:'',dob:'',time:'',unknown:false,place:'',gender:'',save:true});
const newForm = pid => ({pid,step:'form',text:'',lang:'',who:'',personId:null,adding:false,np:blankNP(),npErr:'',temp:[],files:[],picker:null,replaceIdx:null,qid:null});
function openForm(pid){ S.batch=null; S.form=newForm(pid); renderOverlay(); }
/* Several questions in one go. S.pick: choosing which slots to use now. S.batch: the chosen questions; S.form is always the one on screen.
   A slot is used only when its own question is submitted, so everything else stays in Purchased Slots. */
const slotName = p => { const c=p.camp?C(p.camp):null; return c?c.name:(p.label||'Ask anything'); };
function startAsk(pids){
  const items=pids.map(P).filter(p=>p&&availNow(p)>0).map(p=>({pid:p.id,max:availNow(p),n:1}));
  if(!items.length){ toast('This slot is no longer available.'); return; }
  if(items.length===1&&items[0].max===1){ openForm(items[0].pid); return; }
  S.pick={items}; renderOverlay();
}
const pickCount = () => S.pick.items.reduce((x,i)=>x+i.n,0);
function pickBody(){
  const n=pickCount(), a=A(P(S.pick.items[0].pid).astro);
  return {title:'Choose the slots to use now',body:`<p class="text-[14px] text-muted">${esc(a.name)}. You write one question for each slot.</p>
    <div class="grid gap-[8px]">${S.pick.items.map((it,i)=>{ const p=P(it.pid), name=esc(slotName(p)); return `<div class="flex items-center gap-[10px] rounded-[12px] border bg-(--surface) px-[12px] py-[10px] ${it.n?'border-green':'border-(color:--line)'}">
      <button class="group flex min-h-[40px] min-w-0 flex-1 cursor-pointer items-center gap-[10px] rounded-none border-0 bg-transparent p-0 text-start focus-visible:rounded-[6px] focus-visible:outline-offset-4" role="checkbox" aria-checked="${it.n>0}" data-action="pick-toggle" data-i="${i}"><span class="grid size-[20px] flex-none place-items-center rounded-[5px] border-[1.5px] border-(color:--line-2) group-aria-checked:border-green group-aria-checked:bg-green group-aria-checked:text-[#0c2a1a] light:group-aria-checked:text-white [&>svg]:size-[14px]" aria-hidden="true">${it.n?ic.check:''}</span><span><b class="block text-[14.5px] font-semibold">${name}</b><small class="block">${it.max} slot${it.max>1?'s':''} available, use by ${fD(p.expiry)}</small></span></button>
      ${it.max>1?`<span class="flex-none ${STEPPER}"><button data-action="pick-qty" data-i="${i}" data-d="-1" aria-label="Fewer questions for ${name}" ${it.n<=0?'disabled':''}>−</button><output aria-live="polite">${it.n}</output><button data-action="pick-qty" data-i="${i}" data-d="1" aria-label="More questions for ${name}" ${it.n>=it.max?'disabled':''}>+</button></span>`:''}
    </div>`; }).join('')}</div>`,
    foot:`<small class="text-center">Slots you don’t choose stay in Purchased Slots.</small>
      <button class="${PRIMARY} w-full" data-main data-action="pick-go" ${n?'':'disabled'}>${n?`Write ${n} question${n>1?'s':''}`:'Choose at least one slot'}</button>`};
}
const isReady = f => !f.qid && formValid(f);
const openForms = () => S.batch?S.batch.forms.filter(f=>!f.qid):(S.form&&!S.form.qid?[S.form]:[]);
const hasText = () => openForms().some(f=>f.text.trim());
const previewList = () => S.batch.forms.filter(f=>f.qid||formValid(f));
function formLabel(f){
  const same=S.batch.forms.filter(x=>x.pid===f.pid), name=slotName(P(f.pid));
  return esc(same.length>1?`${name} (${same.indexOf(f)+1})`:name);
}
/* The chosen questions as buttons: a tick for complete (writing) or submitted (preview). */
function batchTabs(){
  const pv=S.form.step==='preview';
  return (pv?previewList():S.batch.forms).map(f=>{ const cur=f===S.form, ok=pv?!!f.qid:!!(f.qid||formValid(f)), st=f.qid?'submitted':pv?'waiting':ok?'complete':'not complete';
    return `<button class="${CHIP}min-h-[36px] max-w-full gap-[5px] disabled:cursor-default disabled:opacity-70 [&>svg]:size-[14px] [&>svg]:flex-none${ok&&!cur?' [&>svg]:text-green':''}" aria-pressed="${cur}" data-action="batch-tab" data-i="${S.batch.forms.indexOf(f)}"${f.qid?' disabled':''}>${ok?ic.check:''}<span class="overflow-hidden text-[12px] font-medium text-ellipsis opacity-75">${formLabel(f)}</span><span class="sr-only">, ${st}</span></button>`; }).join('');
}
function batchFoot(){
  const f=S.form, miss=missing(f), left=openForms(), ready=left.filter(isReady).length, others=left.filter(x=>x!==f&&!isReady(x)).length;
  const all=`<button class="${PRIMARY} w-full" data-main id="qf-preview" data-action="form-preview" ${miss?'disabled':''}>Preview ${left.length>1?`${left.length} questions`:'question'}</button>`;
  const some=n=>`<button class="${GHOST}" data-action="form-preview">Preview ${n} complete</button>`;
  const next=`<button class="${PRIMARY}" data-main data-action="batch-next" ${miss?'disabled':''}>Next question</button>`;
  return `<p class="justify-center ${LOCK}">${ic.lock} Once submitted, a question cannot be edited.</p>
    ${others?`<div class="${HALVES}">${ready?some(ready):''}${next}</div>`:miss&&ready?`<div class="${HALVES}">${some(ready)}${all}</div>`:all}
    <small id="qf-hint" class="text-center">${miss}</small>`;
}
function showForm(f,step){ stopVoice(); f.step=step; S.form=f; renderOverlay(); }
const people = f => SAVED.concat(f.temp);
const personById = (f,id) => people(f).find(h=>h.id===id);
const isPersonal = f => P(f.pid).type==='personal';
function missing(f){
  if(!f.who) return 'Choose who this question is for to continue.';
  if(!f.personId) return 'Select or add a horoscope to continue.';
  if(!f.lang) return 'Choose a preferred answer language to continue.';
  if(!f.text.trim()) return 'Write your question to continue.';
  return '';
}
const formValid = f => !missing(f);
function prefill(f){
  const p=P(f.pid), a=A(p.astro), c=p.camp?C(p.camp):null;
  return `<div class="rounded-[12px] border border-(color:--line) bg-(--surface-2) p-[12px]"><dl class="${KV}">
    <dt>Astrologer</dt><dd>${esc(a.name)}</dd>${c?`<dt>Campaign</dt><dd>${esc(c.name)} ${spc(c)}</dd>`:''}
    <dt>Slot</dt><dd>${p.id}, ${availNow(p)} of ${p.count} available, use by ${fD(p.expiry)}</dd>
  </dl></div>`;
}
function seg(items,cur,action,label){
  return `<div class="flex flex-wrap gap-[6px]" role="radiogroup" aria-label="${label}">${items.map(([v,l])=>`<button class="min-w-[88px] flex-1 cursor-pointer rounded-[10px] border border-solid border-(color:--line-2) bg-(--surface) px-[10px] py-[9px] text-[14px] font-semibold text-ink aria-checked:border-green aria-checked:bg-(--teal-soft) aria-checked:text-green max-[700px]:min-h-[44px]" role="radio" aria-checked="${cur===v}" data-action="${action}" data-v="${v}">${l}</button>`).join('')}</div>`;
}
function personArea(f){
  if(!f.who) return '';
  const list = f.who==='self' ? [ME] : people(f).filter(h=>h.group===f.who);
  const cards = list.map(h=>`<button class="group grid cursor-pointer grid-cols-[auto_minmax(0,1fr)] items-center gap-x-[10px] gap-y-[2px] rounded-[12px] border border-solid border-(color:--line) bg-(--surface) px-[12px] py-[10px] text-start aria-checked:border-green aria-checked:shadow-[0_0_0_1px_var(--green)]" role="radio" aria-checked="${f.personId===h.id}" data-action="pick-person" data-id="${h.id}">
      <span class="${RADIO}"></span><span><b class="text-[14px] font-semibold">${esc(h.name)}</b><span class="${TAG}">${esc(h.rel)}</span>${h.temp?`<span class="${TAG}">This question only</span>`:''}</span>
      <small class="col-2 block">${esc(birthLine(h))}</small></button>`).join('');
  let extra='';
  if(f.who==='self') extra=`<small>From your profile. To change these details, edit your profile.</small>`;
  else if(f.adding) extra=addPersonForm(f);
  else extra=`${list.length?'':`<p class="text-[13.5px] text-muted">No saved ${f.who==='family'?'family':'other'} horoscopes yet.</p>`}<button class="${ADD}" data-action="addp-open">${ic.plus} Add a person</button>`;
  return `<div class="grid gap-[8px]" role="radiogroup" aria-label="Horoscope">${cards}${extra}</div>`;
}
function addPersonForm(f){
  const n=f.np, fam=f.who==='family';
  const rels=['Husband','Wife','Father','Mother','Son','Daughter','Brother','Sister','Grandparent','Other'];
  return `<div class="grid gap-[10px] rounded-[12px] border border-(color:--line) bg-(--surface-2) p-[12px]"><h5 class="m-0 text-[14px]/[normal] font-semibold text-em">Add a ${fam?'family member':'person'}</h5>
    <div class="grid grid-cols-[1fr_1fr] gap-[10px] to-420:grid-cols-[1fr]">
      <div class="${FIELD}"><label class="${LABEL_S}" for="np-name">Name</label><input class="${INPUT}" id="np-name" data-np="name" value="${esc(n.name)}" autocomplete="off"></div>
      <div class="${FIELD}"><label class="${LABEL_S}" for="np-rel">Relationship</label>${fam?`<select class="${INPUT}" id="np-rel" data-np="rel"><option value="">Select</option>${rels.map(r=>`<option${n.rel===r?' selected':''}>${r}</option>`).join('')}</select>`:`<input class="${INPUT}" id="np-rel" data-np="rel" placeholder="e.g. Friend, colleague" value="${esc(n.rel)}">`}</div>
      <div class="${FIELD}"><label class="${LABEL_S}" for="np-dob">Date of birth</label><input class="${INPUT}" type="date" id="np-dob" data-np="dob" value="${n.dob}"></div>
      <div class="${FIELD}"><label class="${LABEL_S}" for="np-time">Birth time</label><input class="${INPUT}" type="time" id="np-time" data-np="time" value="${n.time}" ${n.unknown?'disabled':''}></div>
      <div class="${FIELD}"><label class="${LABEL_S}" for="np-place">Birth place</label><input class="${INPUT}" id="np-place" data-np="place" placeholder="City, state" value="${esc(n.place)}"></div>
      <div class="${FIELD}"><label class="${LABEL_S}" for="np-gen">Gender</label><select class="${INPUT}" id="np-gen" data-np="gender"><option value="">Select</option>${['Female','Male','Other'].map(g=>`<option${n.gender===g?' selected':''}>${g}</option>`).join('')}</select></div>
    </div>
    <label class="${CHECK}"><input type="checkbox" data-np="unknown" ${n.unknown?'checked':''}> Birth time unknown</label>
    <label class="${CHECK}"><input type="checkbox" data-np="save" ${n.save?'checked':''}> Save to my horoscopes for next time</label>
    ${f.npErr?`<p class="text-[12.5px] text-red" role="alert">${f.npErr}</p>`:''}
    <div class="${ASK_ROW}"><button class="${GHOST_SM}" data-action="addp-cancel">Cancel</button><button class="${SM+FILL}" data-action="addp-save">Add and select</button></div>
  </div>`;
}
/* Attachments: rendered ONLY for Personal questions. The check depends solely on the purchased question type. */
function attSection(f){
  const linked=f.personId?personById(f,f.personId):null;
  const items=f.files.map((x,i)=>`<div class="${ITEM}border-(color:--line) bg-(--surface)"><span class="${ITEM_IC}">${x.src?`<img src="${x.src}" alt="">`:ic.chart}</span>
      <span class="${ITEM_T}"><b>${esc(x.name)}</b><small>${x.saved?'Saved horoscope':'Image, '+x.size}</small></span>
      <button class="${LINK_SM}text-green" data-action="att-replace" data-i="${i}">Replace</button><button class="${LINK_SM}text-red" data-action="att-remove" data-i="${i}" aria-label="Remove ${esc(x.name)}">Remove</button></div>`).join('');
  const pinned = linked?`<div class="${ITEM}border-[color-mix(in_srgb,var(--acc2)_40%,transparent)] bg-(--gold-soft)"><span class="${ITEM_IC}">${ic.chart}</span><span class="${ITEM_T}"><b>Horoscope of ${esc(linked.name)}</b><small>Linked horoscope, included automatically</small></span></div>`:'';
  let picker='';
  if(f.picker!==null){
    const taken=new Set(f.files.filter(x=>x.saved).map(x=>x.hid)); if(linked) taken.add(linked.id);
    const opts=people(f).filter(h=>!taken.has(h.id));
    picker=`<div class="grid gap-[6px] rounded-[12px] border border-(color:--line) bg-(--surface-2) p-[10px]"><h5 class="m-0 mb-[2px] text-[13.5px]/[normal] font-semibold">${f.picker==='new'?'Add a saved horoscope':'Replace with a saved horoscope'}</h5>
      ${opts.length?opts.map(h=>`<div class="flex items-center gap-[10px] rounded-[10px] border border-(color:--line) bg-(--surface) px-[10px] py-[8px]"><span class="min-w-0 flex-1 text-[13.5px]"><b>${esc(h.name)}</b> (${esc(h.rel)})<small class="block">${esc(birthLine(h))}</small></span><button class="${GHOST_SM}" data-action="att-pick" data-id="${h.id}">Attach</button></div>`).join(''):'<p class="text-[13.5px] text-muted">All your saved horoscopes are already included.</p>'}
      <div class="text-right"><button class="${LINK}" data-action="att-picker-cancel">Cancel</button></div></div>`;
  }
  const full=f.files.length>=2;
  // Upload image is always offered (disabled at the limit). Add saved horoscope only while no person's horoscope is linked.
  const savedBtn=linked?'':`<button class="${ADD}" data-action="att-saved"${full?' disabled':''}>${ic.chart.replace('<svg','<svg width="16" height="16"')} Add saved horoscope</button>`;
  return `<div class="grid gap-[8px]">${pinned}${items}</div>
    ${picker || `<div class="grid grid-cols-[1fr_1fr] gap-[8px] to-380:grid-cols-[1fr]"><button class="${ADD}" data-action="att-upload"${full?' disabled':''}>${ic.upload} Upload image</button>${savedBtn}</div>${full?`<small>Attachment limit reached. Remove or replace one to change it.</small>`:''}`}`;
}
const STEP = "flex-1 border-t-[3px] pt-[6px] ", STEP_ON = "border-t-acc2 font-semibold text-em", STEP_OFF = "border-t-(color:--line)";
function formBody(){
  const f=S.form, p=P(f.pid), a=A(p.astro), c=p.camp?C(p.camp):null, personal=isPersonal(f);
  const steps=`<div class="flex gap-[6px] px-[16px] pt-[10px] text-[12.5px] text-muted"><span class="${STEP+(f.step==='form'?STEP_ON:STEP_OFF)}">1. Write</span><span class="${STEP+(f.step==='preview'?STEP_ON:STEP_OFF)}">2. Preview</span><span class="${STEP+(f.step==='done'?STEP_ON:STEP_OFF)}">3. Submitted</span></div>`
    +(S.batch&&f.step!=='done'?`<div class="flex max-h-[96px] flex-none flex-wrap gap-[6px] overflow-auto px-[16px] pt-[10px] pb-[2px]" id="qf-tabs" role="group" aria-label="Your questions">${batchTabs()}</div>`:'');
  if(f.step==='done'&&S.batch){
    const qs=S.batch.forms.map(x=>QUESTIONS.find(q=>q.id===x.qid)), left=S.batch.pids.reduce((x,id)=>x+availNow(P(id)),0);
    return {title:'Questions submitted',steps,body:`
      <div class="${OK}"><span class="${OK_IC}">${ic.check}</span><h4 class="text-[22px]">All ${qs.length} questions submitted</h4></div>
      <dl class="${KV}">${S.batch.forms.map((x,i)=>`<dt>${formLabel(x)}</dt><dd><span class="${NUM}">${qs[i].id}</span> · ${esc(qs[i].who.name)}, ${qs[i].lang}</dd>`).join('')}</dl>
      ${left?`<div class="${NOTE_GOLD}">${ic.clock}<span>${left} slot${left>1?'s':''} from this purchase ${left>1?'are':'is'} still in Purchased Slots.</span></div>`:''}
      <div class="${NOTE_GREEN}">${ic.refund}<span>If there is no answer, your money is refunded.</span></div>`,
      foot:`<button class="${PRIMARY} w-full" data-main data-action="view-q">View My Questions</button>`};
  }
  if(f.step==='done'){
    const q=QUESTIONS.find(x=>x.id===f.qid);
    return {title:'Question submitted',steps,body:`
      <div class="${OK}"><span class="${OK_IC}">${ic.check}</span><h4 class="text-[22px]">Question submitted successfully</h4></div>
      <dl class="${KV}"><dt>Question ID</dt><dd class="${NUM}">${q.id}</dd><dt>Astrologer</dt><dd>${esc(a.name)}</dd><dt>Question for</dt><dd>${esc(q.who.name)} (${esc(q.who.rel)})</dd><dt>Answer language</dt><dd>${q.lang}</dd><dt>Submitted</dt><dd>${fDT(q.submitted)}</dd></dl>
      <div class="${NOTE_GREEN}">${ic.refund}<span>If there is no answer, your money is refunded.</span></div>`,
      foot:`<button class="${PRIMARY} w-full" data-main data-action="view-q">View My Questions</button>`};
  }
  const person=f.personId?personById(f,f.personId):null;
  if(f.step==='preview'){
    const atts = personal ? [{linked:true,name:'Horoscope of '+person.name},...f.files.map(x=>x.saved?{saved:true,name:x.name}:{name:x.name,size:x.size,src:x.src})] : [];
    const list=S.batch?previewList():null;
    return {title:list&&list.length>1?`Preview question ${list.indexOf(f)+1} of ${list.length}`:'Preview your question',steps,body:`${S.batch&&S.batch.msg?`
      <div class="${NOTE_GREEN}" role="status">${ic.check}<span>${S.batch.msg}</span></div>`:''}
      <dl class="${KV}"><dt>Astrologer</dt><dd>${esc(a.name)}</dd>${c?`<dt>Campaign</dt><dd>${esc(c.name)} ${spc(c)}</dd>`:''}<dt>Answer language</dt><dd>${f.lang}</dd></dl>
      <div class="${FIELD}"><span class="${LABEL}">Your question</span><div class="rounded-[10px] bg-(--surface-2) p-[12px] text-[14.5px] leading-[1.6] wrap-anywhere whitespace-pre-wrap">${esc(f.text.trim())}</div></div>
      <div class="${FIELD}"><span class="${LABEL}">Question for</span><dl class="${KV}"><dt>Name</dt><dd>${esc(person.name)} (${esc(person.rel)})</dd><dt>Date of birth</dt><dd>${fDob(person.dob)}</dd><dt>Birth time</dt><dd>${person.time?fTime24(person.time):'Unknown'}</dd><dt>Birth place</dt><dd>${esc(person.place)}</dd><dt>Gender</dt><dd>${esc(person.gender)}</dd></dl></div>
      ${personal?`<div class="${FIELD}"><span class="${LABEL}">Attachments</span><div class="${THUMBS}">${atts.filter(x=>x.src).map(attView).join('')}</div><div class="${FILES}">${atts.filter(x=>!x.src).map(attView).join('')}</div></div>`:''}
      <div class="rounded-[12px] border border-[color-mix(in_srgb,var(--amber)_45%,transparent)] bg-(--amber-soft) px-[14px] py-[12px] text-[13.5px] leading-[1.55] [&>p+p]:mt-[6px]"><b class="mb-[4px] block text-[14px] text-(--amber)">Important Notice</b><p>Please review your question and attachments carefully before submitting.</p><p>Once submitted, your question cannot be edited or modified.</p></div>`,
      foot:`<div class="${HALVES}"><button class="${GHOST}" data-action="form-edit">Edit question</button><button class="${PRIMARY}" data-main data-action="form-submit">Final submit</button></div>`};
  }
  const n=f.text.length, miss=missing(f);
  return {title:S.batch?`Question ${S.batch.forms.indexOf(f)+1} of ${S.batch.forms.length}`:'Ask your question',steps,body:`${S.batch&&S.batch.msg?`
    <div class="${NOTE_GREEN}" role="status">${ic.check}<span>${S.batch.msg}</span></div>`:''}
    ${prefill(f)}
    <div class="${FIELD}"><span class="${LABEL}">Who is this question for?</span>${seg([['self','Myself'],['family','Family'],['others','Others']],f.who,'set-who','Who is this question for')}
      <div id="qf-people">${personArea(f)}</div></div>
    <div class="${FIELD}"><span class="${LABEL}">Preferred answer language</span>${seg(LANGS.map(l=>[l,l]),f.lang,'set-lang','Preferred answer language')}</div>
    <div class="${FIELD}"><label class="${LABEL}" for="qf-text">Your question <span class="${counterCls(n)}" id="qf-count">${n.toLocaleString('en-IN')} / 1,000</span></label>
      <textarea class="${INPUT0}min-h-[160px] resize-y leading-[1.55]" id="qf-text" maxlength="1000" placeholder="Describe your situation and what you’d like to know. Include any dates or details that matter.">${esc(f.text)}</textarea>${voiceBtn()}</div>
    ${personal?`<div class="${FIELD}"><span class="${LABEL}">Attachments <small>Optional, up to 2 images or saved horoscopes. ${limitText}</small></span><div id="qf-att" class="grid gap-[8px]">${attSection(f)}</div>
      <input type="file" id="qf-file" accept="image/jpeg,image/png,image/webp" hidden></div>`:''}`,
    foot:S.batch?batchFoot():`<p class="justify-center ${LOCK}">${ic.lock} Once submitted, this question cannot be edited.</p>
      <button class="${PRIMARY} w-full" data-main id="qf-preview" data-action="form-preview" ${miss?'disabled':''}>Preview question</button>
      <small id="qf-hint" class="text-center">${miss}</small>`};
}
/* ---------- Voice input: speech to text for the question box ---------- */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const VOICE_LANG = {English:'en-IN', Tamil:'ta-IN', Tanglish:'en-IN'};
let rec = null;
const micIc = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v3"></path></svg>';
function voiceBtn(){
  if(!SR) return '';
  return `<div class="mt-[8px] flex flex-wrap items-center gap-[10px]"><button type="button" class="inline-flex min-h-[40px] cursor-pointer items-center gap-[8px] rounded-[999px] border border-solid border-(color:--line-2) bg-(--surface) px-[14px] py-0 text-[14px] font-semibold text-em aria-pressed:border-[#e5484d] aria-pressed:text-[#e5484d] aria-pressed:shadow-[0_0_0_3px_color-mix(in_srgb,#e5484d_18%,transparent)] [&:hover:not([aria-pressed=true])]:border-green [&[aria-pressed=true]>svg]:animate-[tq-mic_1.1s_ease-in-out_infinite]" id="qf-mic" data-action="voice-toggle" aria-pressed="${!!rec}">${micIc}<span>${rec?'Listening… tap to stop':'Speak your question'}</span></button><small>Your words are added to the box, and you can edit them before sending.</small></div>`;
}
function micUI(){
  const b=$id('qf-mic'); if(!b) return;
  b.setAttribute('aria-pressed',String(!!rec));
  b.querySelector('span').textContent=rec?'Listening… tap to stop':'Speak your question';
}
function stopVoice(){ if(rec){ const r=rec; rec=null; try{ r.stop(); }catch(e){ /* already stopped */ } } micUI(); }
function updateCounter(){
  const n=S.form.text.length, c=$id('qf-count'); if(!c) return;
  c.textContent=`${n.toLocaleString('en-IN')} / 1,000`; c.className=counterCls(n);
}
function startVoice(){
  if(!S.form||!SR) return;
  const f=S.form; // words that arrive after switching still go to the question they were spoken for
  const r=new SR(); r.lang=VOICE_LANG[S.form.lang]||'en-IN'; r.continuous=true; r.interimResults=false;
  r.onresult=ev=>{
    let add=''; for(let i=ev.resultIndex;i<ev.results.length;i++){ if(ev.results[i].isFinal) add+=ev.results[i][0].transcript; }
    add=add.trim(); if(!add||!S.form||f.qid) return;
    const cur=f.text, sep=cur&&!/\s$/.test(cur)?' ':'';
    f.text=(cur+sep+add).slice(0,1000);
    if(S.form!==f){ updateFormState(); return; }
    const ta=$id('qf-text'); if(ta) ta.value=f.text;
    updateCounter(); updateFormState();
  };
  r.onerror=ev=>{
    if(rec!==r) return; rec=null; micUI();
    toast(ev.error==='not-allowed'||ev.error==='service-not-allowed'?'Microphone access is blocked. Allow the microphone to speak your question.':ev.error==='no-speech'?'No speech was heard. Tap the mic and try again.':'Voice input stopped. You can keep typing.');
  };
  r.onend=()=>{ if(rec===r){ rec=null; micUI(); } };
  rec=r; try{ r.start(); }catch(e){ rec=null; }
  micUI();
}
cleanups.push(()=>stopVoice());
function updateFormState(){
  const f=S.form, b=$id('qf-preview'), h=$id('qf-hint');
  if(S.batch){
    if(!f||f.step!=='form') return;
    const foot=root.querySelector('#overlay [data-foot]'), tabs=$id('qf-tabs');
    if(foot) foot.innerHTML=batchFoot();
    if(tabs) tabs.innerHTML=batchTabs();
    return;
  }
  if(!b) return;
  const m=missing(f); b.disabled=!!m; h.textContent=m;
}
function rerenderAtt(){ const el=$id('qf-att'); if(el) el.innerHTML=attSection(S.form); }
function rerenderPeople(){ const el=$id('qf-people'); if(el) el.innerHTML=personArea(S.form); rerenderAtt(); updateFormState(); }
function submitQuestion(){
  const f=S.form, p=P(f.pid);
  if(availNow(p)<1){ toast('This slot is no longer available.'); return; }
  p.used++; if(p.slot) shared.useSlot(p.slot); else saved.used[p.id]=p.used;
  const c=p.camp?C(p.camp):null, person=personById(f,f.personId);
  const files = isPersonal(f) ? [{linked:true,name:'Horoscope of '+person.name},...f.files.map(x=>x.saved?{saved:true,name:x.name}:{name:x.name,size:x.size,src:x.src})] : [];
  const q={id:'Q-'+(qSeq++),astro:p.astro,camp:p.camp,cat:c?c.cat:'Ask Anything',type:p.type,submitted:new Date(),amount:p.unit,status:'waiting',text:f.text.trim(),lang:f.lang,who:snap(person),files};
  QUESTIONS.unshift(q); saved.qs.unshift({...q}); storeSaved(saved); f.qid=q.id; S.confirm=false;
  if(S.batch){
    /* the next complete question comes up in the same preview; an incomplete one opens for writing; the last screen only after all */
    const forms=S.batch.forms, at=forms.indexOf(f), rest=forms.slice(at+1).concat(forms.slice(0,at)).filter(x=>!x.qid), next=rest.find(isReady)||rest[0];
    S.batch.msg=`${formLabel(f)}: question ${q.id} submitted.`;
    if(next){ next.step=isReady(next)?'preview':'form'; S.form=next; } else f.step='done';
  } else f.step='done';
  renderOverlay(); renderTabs();
  if(S.tab!=='new') renderPanel();
}

/* ---------- Overlay rendering ---------- */
function sheet(o,wide,closeAction,closeDisabled,backAction){
  return `<div class="${SCRIM}z-50 items-end min-[700px]:items-center min-[700px]:p-[24px] [[data-still]_&]:animate-none" data-scrim="${closeAction}"><div class="flex max-h-[calc(100%_-_env(safe-area-inset-top,0px)_-_24px)] w-full animate-[tq-up_.24s_ease] flex-col rounded-t-[18px] bg-(--surf) pb-[env(safe-area-inset-bottom,0px)] min-[700px]:max-h-[calc(100vh_-_48px)] min-[700px]:rounded-b-[18px] [[data-still]_&]:animate-none ${wide?'max-w-[720px]':'max-w-[560px]'}" role="dialog" aria-modal="true" aria-labelledby="sh-t">
    <div class="flex items-center gap-[10px] border-b border-b-(color:--line) px-[16px] py-[14px]">${backAction?`<button class="${ICON}" data-action="${backAction}" aria-label="Back">${ic.back}</button>`:''}<h3 id="sh-t" class="flex-1 text-[20px]">${o.title}</h3><button class="${ICON}" data-action="${closeAction}" aria-label="Close" ${closeDisabled?'disabled':''}>${ic.x}</button></div>
    ${o.steps||''}
    <div class="grid gap-[14px] overflow-auto p-[16px] max-[700px]:p-[14px]" data-body>${o.body}</div>
    <div class="grid gap-[8px] border-t border-t-(color:--line) px-[16px] py-[12px]" data-foot>${o.foot}</div>
  </div></div>`;
}
let lastKey='';
function renderOverlay(){
  const host=$id('overlay'); let h='';
  const prevBody=host.querySelector('[data-body]'), prevScroll=prevBody?prevBody.scrollTop:0;
  const key = S.pay?'pay':S.pick?'pick':(S.form?'form-'+S.form.step+(S.batch?S.batch.forms.indexOf(S.form):''):(S.rev?'rev-'+S.rev.mode:''));
  if(S.pay){
    const proc=S.pay.status==='processing', succ=S.pay.status==='success';
    h=sheet(payBody(),false,succ&&S.pay.kind==='slots'?'pay-later':'pay-close',proc);
  } else if(S.pick){
    h=sheet(pickBody(),false,'pick-close');
  } else if(S.form){
    h=sheet(formBody(),true,'form-close',false,S.form.step==='preview'?'form-edit':null);
  }
  if(S.rev){
    const x=QUESTIONS.find(q=>q.id===S.rev.id), r=S.rev, a=A(x.astro);
    const stars=[1,2,3,4,5].map(n=>`<button class="${STAR+(n<=r.stars?STAR_ON:STAR_OFF)}" data-action="rev-star" data-n="${n}" aria-label="${n} star${n>1?'s':''}" aria-pressed="${n<=r.stars}">★</button>`).join('');
    h+=r.mode==='rate'
      ? sheet({title:'Rate this answer',body:`<p>${esc(a.name)}, question ${x.id}</p><div class="flex gap-[6px]" role="group" aria-label="Rating">${stars}</div><label class="grid gap-[6px] text-[14px] font-semibold"><span>Comment (optional)</span><textarea class="${TEXTAREA}" id="rev-text" rows="3" maxlength="300" placeholder="Share what was helpful">${esc(r.text)}</textarea></label>`,foot:`<button class="${PRIMARY}" data-main data-action="rev-rate"${r.stars?'':' disabled'}>Submit rating</button><button class="${GHOST}" data-action="rev-to-dispute">Not satisfied? Raise a dispute</button>`},false,'rev-close')
      : sheet({title:'Raise a dispute',body:`<p>Tell us what was wrong with the answer. AstroConnect support will review it.</p><label class="grid gap-[6px] text-[14px] font-semibold"><span>Reason</span><textarea class="${TEXTAREA}" id="rev-reason" rows="4" maxlength="500" placeholder="Describe the problem">${esc(r.reason)}</textarea></label>`,foot:`<button class="${PRIMARY}" data-main data-action="rev-dispute"${r.reason.trim()?'':' disabled'}>Raise dispute</button><button class="${GHOST}" data-action="rev-to-rate">Back to rating</button>`},false,'rev-close');
  }
  if(S.confirm){
    h+=`<div class="${ASK}"><div class="${ASK_BOX}" role="alertdialog" aria-modal="true" aria-labelledby="cf-t" aria-describedby="cf-d">
      <h3 id="cf-t" class="text-[20px]">Submit this question?</h3><p id="cf-d">Are you sure you want to submit? You won’t be able to edit this question after submission.</p>
      <div class="${ASK_ROW}"><button class="${GHOST}" data-action="confirm-no">Cancel</button><button class="${PRIMARY}" data-action="confirm-yes">Yes, submit</button></div></div></div>`;
  }
  if(S.leave){
    const n=openForms().filter(f=>f.text.trim()).length;
    h+=`<div class="${ASK}"><div class="${ASK_BOX}" role="alertdialog" aria-modal="true" aria-labelledby="lv-t" aria-describedby="lv-d">
      <h3 id="lv-t" class="text-[20px]">Close without submitting?</h3><p id="lv-d">The text of ${n>1?`${n} questions`:'your question'} will be lost. The unused slot${openForms().length>1?'s stay':' stays'} in Purchased Slots.</p>
      <div class="${ASK_ROW}"><button class="${GHOST}" data-action="leave-yes">Close</button><button class="${PRIMARY}" data-action="leave-no">Keep writing</button></div></div></div>`;
  }
  if(S.lb){
    h+=`<div class="fixed inset-0 z-65 grid animate-[tq-fade_.18s_ease] place-items-center bg-[rgba(10,14,24,.85)] p-[20px]" data-lb role="dialog" aria-modal="true" aria-label="${esc(S.lb.name)}"><button class="${ICON}absolute top-[calc(14px_+_env(safe-area-inset-top,0px))] right-[14px]" data-action="lb-close" aria-label="Close">${ic.x}</button><figure class="m-0 grid max-w-[min(900px,100%)] justify-items-center gap-[10px]"><img class="max-h-[78vh] max-w-full rounded-[10px] bg-white" src="${IMGS[S.lb.i]}" alt="${esc(S.lb.name)}"><figcaption class="text-[14px] text-[#F3E9D0]">${esc(S.lb.name)}</figcaption></figure></div>`;
  }
  host.toggleAttribute('data-still',!!prevBody); // the window is already open: change its content without fading in again
  host.innerHTML=h;
  document.body.classList.toggle('overflow-hidden',!!h);
  const nb=host.querySelector('[data-body]'); if(nb && key===lastKey) nb.scrollTop=prevScroll;
  const changed = key!==lastKey; lastKey=key;
  if(S.lb){ const b=host.querySelector('[data-action="lb-close"]'); b&&b.focus({preventScroll:true}); return; }
  if(S.leave){ const b=host.querySelector('[data-action="leave-no"]'); b&&b.focus({preventScroll:true}); return; }
  if(S.confirm){ const b=host.querySelector('[data-action="confirm-yes"]'); b&&b.focus({preventScroll:true}); return; }
  if(changed && !(S.form&&S.form.step==='form')){ const b=host.querySelector('[data-foot] [data-main]:not([disabled])'); b&&b.focus({preventScroll:true}); }
}

/* ---------- Events ---------- */
const act = {
  tab:t=>{ const k=t.dataset.k; if(k===S.tab) return; if(onTab){ onTab(k); return; } S.tab=k; renderPanel(); window.scrollTo({top:0,behavior:'smooth'}); },
  'toggle-q':t=>toggleRow(t,S.openQ),
  'toggle-p':t=>toggleRow(t,S.openP),
  'mq-page':t=>{ S.mq.page=+t.dataset.p; renderMQList(); const l=$id('mq-list'); l&&l.scrollIntoView({behavior:'smooth',block:'start'}); },
  'clear-mq':()=>{ S.mq={q:'',status:'',cat:'',date:''}; renderPanel(); },
  'clear-ps':()=>{ S.ps={q:'',status:'',type:''}; renderPanel(); },
  'pick-astro':t=>{
    S.selAstro=t.dataset.id; renderPanel(); window.scrollTo({top:0});
  },
  'close-astro':()=>{ S.selAstro=null; renderPanel(); window.scrollTo({top:0}); },
  cat:t=>{ S.cat=t.dataset.k; $id('cat-chips').innerHTML=chipsHtml(); $id('camp-list').innerHTML=campList(); focusSame(`#cat-chips [data-k="${S.cat}"]`); },
  'cat-more':()=>{ S.catMore=true; $id('cat-chips').innerHTML=chipsHtml(); focusSame('#cat-chips [data-action="cat-hide"]'); },
  'cat-hide':()=>{ S.catMore=false; $id('cat-chips').innerHTML=chipsHtml(); focusSame('#cat-chips [data-action="cat-more"]'); },
  'browse-all':()=>{ S.browseAll[S.cat]=!S.browseAll[S.cat]; $id('camp-list').innerHTML=campList(); focusSame('[data-action="browse-all"]'); },
  'toggle-camp':t=>{
    const key=t.dataset.ctx+':'+t.dataset.id, card=$id(`camp-${t.dataset.ctx}-${t.dataset.id}`);
    const open=!S.openCamp.has(key); open?S.openCamp.add(key):S.openCamp.delete(key);
    card.classList.toggle('open',open); t.setAttribute('aria-expanded',open); t.textContent=open?'Hide details':'View campaign';
  },
  'camp-info':t=>{ const st=S.apc[t.dataset.a]; st.info.has(t.dataset.id)?st.info.delete(t.dataset.id):st.info.add(t.dataset.id); refreshApc(t.dataset.a); focusSame(`#apc-box [data-action="camp-info"][data-id="${t.dataset.id}"]`); },
  'ap-tab':t=>{
    const a=t.dataset.a, st=S.apc[a]||(S.apc[a]={info:new Set()}); st.tab=t.dataset.k;
    flipAp(st.tab);
    root.querySelectorAll('[data-action="ap-tab"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===st.tab));
  },
  qty:t=>{
    const d=+t.dataset.d, ty=t.dataset.t;
    if(t.dataset.scope==='pc'){ const c=C(t.dataset.id), st=S.pc[c.id]||(S.pc[c.id]={q:{}}); st.q[ty]=Math.max(0,Math.min(c.left,(st.q[ty]||0)+d)); refreshApc(c.astro); focusSame(`#apc-box [data-scope="pc"][data-id="${c.id}"][data-t="${ty}"][data-d="${d}"]`); return; }
    if(t.dataset.scope==='aa'){ const st=S.aa[t.dataset.id]; st.q[ty]=Math.max(0,Math.min(AA_MAX,(st.q[ty]||0)+d)); $id('aa-config').innerHTML=aaConfig(A(t.dataset.id)); refreshTotal(t.dataset.id); focusSame(`#aa-config [data-t="${ty}"][data-d="${d}"]`); }
    else { const c=C(t.dataset.id), st=S.cs[c.id]; st.q[ty]=Math.max(0,Math.min(campCap(c,st.q)(ty),(st.q[ty]||0)+d)); afterCampChange(c.id,t.dataset.ctx,`[data-t="${ty}"][data-d="${d}"]`); }
  },
  subscribe:t=>shared.subscribe(Number(t.dataset.id.slice(1))), // the app's Silver / Gold / Platinum window
  'buy-all':t=>{ const L=cartLines(A(t.dataset.id)); if(L.length) openPay({kind:'slots',astro:t.dataset.id,cart:true,lines:L,final:linesTotal(L)}); },
  'buy-camp':t=>{ const c=C(t.dataset.id), L=buyLines(c.prices,c.offers,S.cs[c.id].q,c.id); if(L.length) openPay({kind:'slots',astro:c.astro,lines:L,final:linesTotal(L)}); },
  // Kept while the user recharges the Wallet; put back when they return to this page.
  'pay-recharge':()=>{ const {tab,selAstro,cat,openCamp,browseAll,aa,cs,apc,pc}=S, p=S.pay; holdChoices('text',{tab,selAstro,cat,openCamp,browseAll,aa,cs,apc,pc,pay:{...p,status:'review'}}); pay.recharge(p.final); },
  'pay-go':()=>doPay(),
  'pay-close':()=>{ if(S.pay&&S.pay.status==='processing') return; closePay(); },
  'pay-later':()=>{ const n=linesQty(S.pay.lines), pur=S.pay.purs.map(P).sort((x,y)=>x.expiry-y.expiry)[0]; S.selAstro=null; closePay(); toast(`Saved to Purchased Slots. Use ${n>1?'them':'it'} by ${fD(pur.expiry)}.`); act.tab({dataset:{k:'slots'}}); },
  'pay-now':()=>{ const ids=S.pay.purs; S.pay=null; S.selAstro=null; if(S.tab==='new') renderPanel(); startAsk(ids); },
  'ask-now':t=>startAsk([t.dataset.id]),
  'pick-toggle':t=>{ const it=S.pick.items[+t.dataset.i]; it.n=it.n?0:1; renderOverlay(); focusSame(`[data-action="pick-toggle"][data-i="${t.dataset.i}"]`); },
  'pick-qty':t=>{ const it=S.pick.items[+t.dataset.i]; it.n=Math.max(0,Math.min(it.max,it.n+ +t.dataset.d)); renderOverlay(); focusSame(`[data-action="pick-qty"][data-i="${t.dataset.i}"][data-d="${t.dataset.d}"]`); },
  'pick-close':()=>{ S.pick=null; renderOverlay(); toast('Your slots are saved in Purchased Slots.'); },
  'pick-go':()=>{ const items=S.pick.items, forms=items.flatMap(i=>Array.from({length:i.n},()=>newForm(i.pid))); if(!forms.length) return;
    S.pick=null; S.batch=forms.length>1?{forms,pids:items.map(i=>i.pid),msg:''}:null; S.form=forms[0]; renderOverlay(); },
  'batch-tab':t=>{ const f=S.batch.forms[+t.dataset.i]; if(!f||f.qid||f===S.form) return; S.batch.msg=''; showForm(f,S.form.step); focusSame('#qf-tabs [aria-pressed="true"]'); },
  'batch-next':()=>{ const b=S.batch.forms, at=b.indexOf(S.form), f=b.slice(at+1).concat(b.slice(0,at)).find(x=>!x.qid&&!isReady(x)); if(!f) return; S.batch.msg=''; showForm(f,'form'); focusSame('#qf-tabs [aria-pressed="true"]'); },
  'leave-no':()=>{ S.leave=false; renderOverlay(); },
  'leave-yes':()=>{ S.leave=false; closeForm(); },
  'voice-toggle':()=>{ rec?stopVoice():startVoice(); },
  'form-close':()=>{
    stopVoice();
    if(S.form.step!=='done' && hasText()){ S.leave=true; renderOverlay(); return; }
    closeForm();
  },
  'form-preview':()=>{ const f=S.batch?S.batch.forms.find(isReady):S.form; if(!f||!formValid(f)) return; if(S.batch) S.batch.msg=''; showForm(f,'preview'); },
  'form-edit':()=>{ if(S.batch) S.batch.msg=''; S.form.step='form'; renderOverlay(); const ta=$id('qf-text'); ta&&ta.focus({preventScroll:true}); },
  'form-submit':()=>{ S.confirm=true; renderOverlay(); },
  'confirm-no':()=>{ S.confirm=false; renderOverlay(); },
  'confirm-yes':()=>submitQuestion(),
  'complain':t=>{ const x=QUESTIONS.find(q=>q.id===t.dataset.id); if(x&&x.act) shared.complain(x.act); },
  'remedy':t=>{ const x=QUESTIONS.find(q=>q.id===t.dataset.id); if(x&&x.remedyId) shared.remedy(x.remedyId); },
  'rt-open':t=>{ S.pop=null; S.rtAuto=null; S.rtOpen=t.dataset.id; S.rt={id:t.dataset.id,stars:0,text:''}; renderPanel(); },
  /* closing the box that opened by itself counts as Skip: it does not open by itself again */
  'rt-close':()=>{ if(S.rtAuto){ const x=QUESTIONS.find(q=>q.id===S.rtAuto); if(x&&x.act){ x.rateSkipped=true; shared.save(x.act,{rateSkipped:true}); } } S.rtAuto=null; S.rtOpen=null; S.rt=null; renderPanel(); },
  'rt-star':t=>{ const id=t.dataset.id; S.rt={id,stars:+t.dataset.n,text:S.rt&&S.rt.id===id?S.rt.text:''}; renderPanel(); },
  'rt-submit':t=>{ const x=QUESTIONS.find(q=>q.id===t.dataset.id); if(!x||!S.rt||S.rt.id!==x.id||!S.rt.stars) return;
    x.review={stars:S.rt.stars,text:(S.rt.text||'').trim(),date:new Date()}; saveRating(x); const wasAnswered=x.status==='answered'; if(wasAnswered) x.status='completed'; S.rt=null; S.rtOpen=null; renderPanel();
    toast(wasAnswered?'Thank you. Your rating was saved and the question is completed.':'Thank you. Your rating was saved.'); },
  'pop-open':t=>{ S.rtOpen=null; const same=S.pop&&S.pop.id===t.dataset.id&&S.pop.kind===t.dataset.kind; S.pop=same?null:{id:t.dataset.id,kind:t.dataset.kind}; renderPanel(); },
  'pop-close':()=>{ S.pop=null; renderPanel(); },
  'dispute-open':t=>{ S.rev={id:t.dataset.id,mode:'dispute',stars:0,text:'',reason:''}; renderOverlay(); },
  'review-open':t=>{ S.rev={id:t.dataset.id,mode:'rate',stars:0,text:'',reason:''}; renderOverlay(); },
  'rev-close':()=>{ S.rev=null; renderOverlay(); },
  'rev-star':t=>{ S.rev.stars=+t.dataset.n; renderOverlay(); },
  'rev-to-dispute':()=>{ S.rev.mode='dispute'; renderOverlay(); },
  'rev-to-rate':()=>{ S.rev.mode='rate'; renderOverlay(); },
  'rev-rate':()=>{ const r=S.rev, x=QUESTIONS.find(q=>q.id===r.id); if(!x||!r.stars) return;
    x.review={stars:r.stars,text:r.text.trim(),date:new Date()}; saveRating(x); x.status='completed'; S.rev=null; renderOverlay(); renderPanel(); toast('Thank you. Your rating was saved and the question is completed.'); },
  'rev-dispute':()=>{ const r=S.rev, x=QUESTIONS.find(q=>q.id===r.id); if(!x||!r.reason.trim()) return;
    x.dispute={date:new Date(),reason:r.reason.trim()}; if(x.act) shared.save(x.act,{dispute:{raisedAt:Date.now(),simStart:Date.now(),reason:x.dispute.reason}}); x.status='disputed'; S.rev=null; renderOverlay(); renderPanel(); toast('Dispute raised. Support will review it.'); },
  'set-lang':t=>{ const wasOn=!!rec; if(wasOn) stopVoice(); S.form.lang=t.dataset.v; if(wasOn) startVoice(); t.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',b===t)); updateFormState(); },
  'set-who':t=>{
    const f=S.form, v=t.dataset.v; if(f.who===v) return;
    f.who=v; f.adding=false; f.npErr=''; f.np=blankNP();
    f.personId = v==='self' ? ME.id : null;
    t.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-checked',b===t));
    dropDuplicateAtt(); rerenderPeople();
  },
  'pick-person':t=>{ S.form.personId=t.dataset.id; dropDuplicateAtt(); rerenderPeople(); focusSame(`#qf-people [data-id="${t.dataset.id}"]`); },
  'addp-open':()=>{ S.form.adding=true; rerenderPeople(); const el=$id('np-name'); el&&el.focus(); },
  'addp-cancel':()=>{ const f=S.form; f.adding=false; f.np=blankNP(); f.npErr=''; rerenderPeople(); },
  'addp-save':()=>{
    const f=S.form, n=f.np;
    if(!n.name.trim()||!n.rel.trim()||!n.dob||(!n.time&&!n.unknown)||!n.place.trim()||!n.gender){ f.npErr='Fill in all details. Tick “Birth time unknown” if you don’t know the time.'; rerenderPeople(); return; }
    const h={id:'h'+(hSeq++),name:n.name.trim(),rel:n.rel.trim(),group:f.who,dob:n.dob,time:n.unknown?'':n.time,place:n.place.trim(),gender:n.gender};
    if(n.save) SAVED.push(h); else { h.temp=true; f.temp.push(h); }
    f.personId=h.id; f.adding=false; f.np=blankNP(); f.npErr='';
    rerenderPeople();
    toast(n.save?`${h.name} added to your saved horoscopes.`:`${h.name} added for this question only.`);
  },
  'att-upload':()=>{ S.form.replaceIdx=null; const i=$id('qf-file'); i&&i.click(); },
  'att-saved':()=>{ S.form.picker='new'; rerenderAtt(); },
  'att-picker-cancel':()=>{ S.form.picker=null; rerenderAtt(); },
  'att-pick':t=>{
    const f=S.form, h=personById(f,t.dataset.id), item={saved:true,hid:h.id,name:'Horoscope of '+h.name};
    if(typeof f.picker==='number') f.files[f.picker]=item; else if(f.files.length<2) f.files.push(item);
    f.picker=null; rerenderAtt();
  },
  'att-replace':t=>{
    const f=S.form, i=+t.dataset.i;
    if(f.files[i].saved){ f.picker=i; rerenderAtt(); }
    else { f.replaceIdx=i; const inp=$id('qf-file'); inp&&inp.click(); }
  },
  'att-remove':t=>{ S.form.files.splice(+t.dataset.i,1); S.form.picker=null; rerenderAtt(); },
  lightbox:t=>{ S.lb={i:+t.dataset.img,name:t.dataset.name}; renderOverlay(); },
  'lb-close':()=>{ S.lb=null; renderOverlay(); },
  'view-q':()=>{ const id=S.form.qid; S.form=null; S.batch=null; renderOverlay(); S.tab='questions'; S.mq={q:'',status:'',cat:'',date:''}; S.openQ.add(id); renderPanel(); const el=root.querySelector(`[data-row][data-id="${id}"]`); el&&el.scrollIntoView({behavior:'smooth',block:'center'}); }
};
function closeForm(){
  const f=S.form, sent=S.batch?S.batch.forms.filter(x=>x.qid).length:0, text=hasText(); S.form=null; S.batch=null; renderOverlay();
  if(f.step==='done') return;
  if(sent) toast(`${sent} question${sent>1?'s':''} submitted. The other slots are still in Purchased Slots.`);
  else if(text) toast('Not submitted. Your slots are still in Purchased Slots.');
}
function dropDuplicateAtt(){ const f=S.form; if(f.personId) f.files=f.files.filter(x=>!(x.saved&&x.hid===f.personId)); }
function afterCampChange(id,ctx,sel){
  if(ctx==='p'){ refreshApc(C(id).astro); focusSame(`#apc-buy ${sel}`); }
  else { refreshCamp(id); focusSame(`#camp-b-${id} ${sel}`); }
}
function focusSame(sel){ const el=root.querySelector(sel); el&&!el.disabled&&el.focus({preventScroll:true}); }
function toggleRow(t,set){
  const id=t.dataset.id, open=!set.has(id);
  open?set.add(id):set.delete(id);
  t.setAttribute('aria-expanded',open);
}
on('click',e=>{
  const t=e.target.closest('[data-action]');
  if(t){ if(t.disabled) return; const f=act[t.dataset.action]; if(f){ e.preventDefault(); f(t,e); } return; }
  if(e.target.dataset&&'lb' in e.target.dataset){ act['lb-close'](); return; }
  const scrim=e.target.dataset&&e.target.dataset.scrim;
  if(scrim && !S.confirm && !S.leave){
    if(scrim==='form-close' && S.form && S.form.step!=='done' && hasText()) return;
    const f=act[scrim]; f&&f(e.target);
  }
});
function npInput(el){
  const k=el.dataset.np, f=S.form;
  if(el.type==='checkbox'){ f.np[k]=el.checked; if(k==='unknown'){ const ti=$id('np-time'); if(ti){ ti.disabled=el.checked; if(el.checked){ ti.value=''; f.np.time=''; } } } }
  else f.np[k]=el.value;
}
on('input',e=>{
  const id=e.target.id;
  if(id==='rt-text'){ const qid=e.target.dataset.id; S.rt=S.rt&&S.rt.id===qid?S.rt:{id:qid,stars:0,text:''}; S.rt.text=e.target.value; return; }
  if(id==='rev-text'&&S.rev){ S.rev.text=e.target.value; return; }
  if(id==='rev-reason'&&S.rev){ S.rev.reason=e.target.value; const b=root.querySelector('[data-action="rev-dispute"]'); if(b) b.disabled=!e.target.value.trim(); return; }
  if(id==='mq-q'){ S.mq.page=1; S.mq.q=e.target.value; renderMQList(); }
  else if(id==='ps-q'){ S.ps.q=e.target.value; renderPSList(); }
  else if(id==='qf-text'){
    S.form.text=e.target.value.slice(0,1000);
    updateCounter();
    updateFormState();
  }
  else if(e.target.dataset.np && e.target.type!=='checkbox'){ npInput(e.target); }
});
on('change',e=>{
  const id=e.target.id, v=e.target.value;
  if(id==='bc-cat'){ S.cat=v; $id('camp-list').innerHTML=campList(); }
  else if(id==='mq-status'){S.mq.page=1;S.mq.status=v;renderMQList();}
  else if(id==='mq-cat'){S.mq.page=1;S.mq.cat=v;renderMQList();}
  else if(id==='mq-date'){S.mq.page=1;S.mq.date=v;renderMQList();}
  else if(id==='ps-status'){S.ps.status=v;renderPSList();}
  else if(id==='ps-type'){S.ps.type=v;renderPSList();}
  else if(id==='pay-fail'){ if(S.pay) S.pay.fail=e.target.checked; }
  else if(e.target.dataset.np){ npInput(e.target); }
  else if(id==='qf-file'){
    const f=S.form, file=e.target.files[0]; e.target.value='';
    if(!file) return;
    if(!/^image\/(jpeg|png|webp)$/.test(file.type)){ toast('Please choose a JPG, PNG or WebP image.'); return; }
    const usedB=sumBytes(f.files.filter((x,k)=>k!==f.replaceIdx)), tErr=totalErr(usedB,file); if(tErr){ toast(tErr); return; }
    const r=new FileReader();
    r.onload=()=>{
      const item={name:file.name,size:file.size>1048576?(file.size/1048576).toFixed(1)+' MB':Math.max(1,Math.round(file.size/1024))+' KB',src:r.result};
      if(f.replaceIdx!==null && f.files[f.replaceIdx]) f.files[f.replaceIdx]=item; else if(f.files.length<2) f.files.push(item);
      f.replaceIdx=null; rerenderAtt();
    };
    r.readAsDataURL(file);
  }
});
onDoc('keydown',e=>{
  if(e.key!=='Escape') return;
  if(S.leave){ act['leave-no'](); return; }
  if(S.pick){ act['pick-close'](); return; }
  if(S.rtOpen && !S.lb && !S.rev && !S.form && !S.pay){ act['rt-close'](); return; }
  if(S.pop && !S.lb && !S.rev && !S.form && !S.pay){ act['pop-close'](); return; }
  if(S.lb){ act['lb-close'](); }
  else if(S.rev){ act['rev-close'](); }
  else if(S.confirm){ S.confirm=false; renderOverlay(); }
  else if(S.pay && S.pay.status!=='processing'){ S.pay.status==='success'&&S.pay.kind==='slots'?act['pay-later']():closePay(); }
  else if(S.form && !(S.form.step==='form'&&hasText())){ act['form-close'](); }
});

/* Opened from a link such as /text?open=BQ-123456: show My Questions with that question expanded. */
if(shared.pick!=null && listed().some(a=>a.id==='x'+shared.pick)) S.selAstro='x'+shared.pick;
const kept=takeChoices('text');
if(kept) Object.assign(S,kept);
if(openId && QUESTIONS.some(q=>q.id===openId)){ S.tab='questions'; S.openQ.add(openId);
  /* the list shows 5 a page, newest first: go to the page that has this question */
  S.mq.page=Math.floor(QUESTIONS.slice().sort((a,b)=>b.submitted-a.submitted).findIndex(q=>q.id===openId)/5)+1;
  const x=QUESTIONS.find(q=>q.id===openId);
  if(shared.rate && canRate(x) && !x.rateSkipped){ S.rtOpen=S.rtAuto=openId; S.rt={id:openId,stars:0,text:''}; } }
/* ?open=P-80123: show Purchased Slots with that slot expanded. */
if(openId && P(openId)){ S.tab='slots'; S.openP.add(openId); }
renderPanel();
if(kept) renderOverlay();
if(openId){ setTimeout(()=>{ const el=root.querySelector(`[data-row][data-id="${openId}"]`); if(el) el.scrollIntoView({block:'start'}); },80); }

/* The app's subscriptions or slots changed while this page is open, for example after subscribing here. */
const sync=(astros,slots)=>{ PEOPLE=astros.map(toAstro); PURCHASES=slots.filter(x=>!P(x.pid)).map(toSlot).concat(PURCHASES).sort((a,b)=>b.date-a.date); renderPanel(); renderTabs(); };
const stop=()=>{ S.pay=null; /* leaving during "Processing" charges nothing */ cleanups.forEach(f=>f()); clearTimeout(toast.t); document.body.classList.remove('overflow-hidden'); };
stop.sync=sync;
/* The Wallet balance changed while the payment window is open. */
stop.payChanged=()=>{ if(S.pay && S.pay.status!=='success') renderOverlay(); };
/* Platform Complaints sent from the window: update the opened question. */
stop.complained=ids=>{ let ch=false; QUESTIONS.forEach(x=>{ if(x.act && !x.complained && ids.includes(x.act)){ x.complained=true; ch=true; } }); if(ch) renderPanel(); };
/* Show a tab when the browser history moves (Back / Forward); the page passes the tab of that step. */
stop.setTab=k=>{ if(k && k!==S.tab){ S.tab=k; renderPanel(); window.scrollTo({top:0,behavior:'smooth'}); } };
return stop;
}
