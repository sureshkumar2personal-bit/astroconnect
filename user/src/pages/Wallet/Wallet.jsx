import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SEED_TXNS, SEED_BANK, MIN_BALANCE, ICON, ST, PARTY_LABEL, inr, fmt, fmtD, rangeOf, inRange, txLine, fromLog, SETTLE_MS } from "./walletData";
import { useLocation, useNavigate } from "react-router-dom";
import { focusKeys, focusIndex } from "../../components/FocusRow/focusRow";
import { useApp } from "../../context/AppContext";
import { useCards, removeCard, cardLabel, rechargeMethods } from "../../data/cardStore";
import { PayFrom, ApproveStep, addedFrom } from "../../components/TopUpModal/TopUpModal";
import BackButton from "../../components/BackButton/BackButton";

const Svg = ({ d, size = 18, w = 1.8 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
const MIN_ROWS = 3; // rows per page on phones, and the least on wider screens
const TITLES = { add: "Add Money", withdraw: "Withdraw", txn: "Transaction details" };

// Styles used in more than one place. Buttons take the font of the text around them (see ROOT), so a button's own size needs "!".
const ROOT = "font-text text-ink [&_*]:box-border [&_button]:cursor-pointer [&_button]:[font:inherit] [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-acc2 [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-offset-2 [&_input:focus-visible]:outline-acc2 [&_select:focus-visible]:outline-2 [&_select:focus-visible]:outline-offset-2 [&_select:focus-visible]:outline-acc2 [&_button:disabled]:cursor-not-allowed [&_button:disabled]:opacity-50 [&_ul]:m-0 [&_ul]:list-none [&_ul]:p-0 [&_h1]:m-0 [&_h2]:m-0 [&_p]:m-0 [&_dl]:m-0 [&_dd]:m-0";
const GLASS = "bg-[color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] ";
const GLASS_12 = "bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] ";
const COL = "flex flex-col gap-[20px] min-w-0";
const CARD = GLASS + "rounded-[16px] border border-[rgba(var(--ln),.25)] px-[16px] pt-[16px] pb-[8px]";
const LINE = "border-0 border-t border-solid border-t-[rgba(var(--ln),.18)] ";
const LABEL = "text-[13px] font-semibold text-muted";
const HIDDEN = "absolute h-px w-px overflow-hidden whitespace-nowrap [clip:rect(0_0_0_0)]";
const NOTE = "text-[12px] text-muted";
const NOTE_BIG = "text-[13px] text-muted";
const BTN = "inline-flex items-center justify-center rounded-[12px] border border-solid py-0 ";
const PRI = "border-transparent bg-[#5a3cc0] text-white [&:hover]:brightness-110 ";
const SEC = GLASS + "border-[rgba(var(--ln),.4)] text-em [&:hover]:bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] ";
const SIZE = "min-h-[46px] gap-[8px] px-[16px]";
const SMALL = "min-h-[44px] flex-none gap-[8px] px-[14px]";
const TOP_SIZE = "min-h-[48px] gap-[8px] px-[22px] text-[15px]! to-560:min-h-[60px] to-560:min-w-0 to-560:flex-[1_1_0] to-560:flex-col to-560:gap-[4px] to-560:px-[6px] to-560:text-[14px]! to-560:whitespace-nowrap";
const LINK = "min-h-[44px] border-0 bg-none bg-transparent px-[10px] py-0 [&:hover]:underline ";
const HEAD = "flex flex-col gap-[2px] pb-[10px] [&_h2]:text-[16px] [&_h2]:font-bold";
const METHOD = "relative flex flex-wrap items-center gap-[14px] px-[4px] py-[14px] first:border-t-0 " + LINE;
const METHOD_ICON = "flex h-[46px] w-[46px] flex-none items-center justify-center rounded-[50%] ";
const METHOD_NAME = "flex flex-wrap items-center gap-[8px]";
const NAME = "text-[14px] font-semibold [overflow-wrap:anywhere]";
const GROW = "min-w-0 flex-1";
const MENU_BTN = "min-h-[44px] rounded-[10px] border-0 bg-transparent px-[12px] py-[11px] text-left text-[15px]! [&:hover]:bg-[rgba(var(--gl),.16)] ";
const ADD_ROW = LINE + "flex min-h-[60px] w-full items-center gap-[14px] bg-transparent px-[4px] py-[8px] text-left text-acc [&:hover]:bg-[rgba(var(--gl),.08)]";
const PLUS = "flex h-[46px] w-[46px] flex-none items-center justify-center rounded-[50%] border-[1.5px] border-solid border-[rgba(var(--ln),.45)]";
const REMOVE = "mt-[8px] flex flex-[0_1_100%] flex-wrap items-center gap-[8px] rounded-[12px] border border-solid border-[rgba(240,120,120,.4)] bg-[rgba(240,120,120,.1)] p-[10px] text-[13px] font-semibold";
const REMOVE_BTN = GLASS + "min-h-[40px] rounded-[999px] border border-solid px-[16px] py-0 ";
const PILL = "min-h-[44px] rounded-[10px] border border-solid px-[14px] py-0 aria-pressed:border-acc2 aria-pressed:bg-[#5a3cc0] aria-pressed:text-white border-[rgba(var(--ln),.4)] text-ink " + GLASS;
const PILLS = "flex flex-wrap gap-[8px]";
const TWO = "grid grid-cols-2 gap-[8px]";
const FIELD = "flex flex-col gap-[6px]";
const INPUT = "min-h-[46px] w-full rounded-[12px] border border-solid border-[rgba(var(--ln),.35)] bg-[color-mix(in_srgb,rgb(var(--bg0))_60%,var(--glass-base))] px-[12px] py-0 text-ink [font:inherit] placeholder:text-subtle placeholder:opacity-100 ";
const INPUT_TEXT = "text-[15px]!";
const ICON_BOX = "flex h-[36px] w-[36px] flex-none items-center justify-center rounded-[10px] ";
const ICON_IN = "bg-[rgba(var(--gn),.2)] text-green";
const ICON_OUT = "bg-[color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] ";
const TX_LINE = "flex justify-between gap-[8px] ";
const BADGE = "rounded-[999px] px-[8px] py-[2px] text-[11px] font-semibold whitespace-nowrap ";
const TONE = { ok: "bg-[rgba(var(--gn),.2)] text-green", pend: "bg-[rgba(var(--gd),.2)] text-gold", fail: "bg-[rgba(240,120,120,.18)] text-red", ref: "bg-[rgba(var(--gl),.2)] text-em" };
const SHEET_COL = "flex flex-col gap-[14px]";
const DONE = "flex flex-col items-center gap-[8px] pt-[8px] text-center";
const REVIEW_ROW = "flex justify-between gap-[12px] py-[10px]";
const ERROR = "text-[13px] text-red";
const amountTone = (cr, fail) => (fail ? "text-muted line-through" : cr ? "text-green" : "text-ink");

// Wallet: balance, add money, withdraw, payout methods, transaction history and statement download. Prototype data only: nothing is charged or sent.
function Wallet() {
  const { walletNow: balance, walletTxn, walletLog, openCard, modal } = useApp(); // the same balance the navbar and payments use
  // Opened by "Recharge now" on a payment screen: Add Money opens with the missing amount, and Back to payment returns there.
  const navigate = useNavigate();
  const { search, state: cameWith } = useLocation();
  const due = Math.floor(Number(new URLSearchParams(search).get("add"))) || 0;
  const toPay = !!(cameWith && cameWith.toPay);
  const [, tick] = useState(0);
  const txns = fromLog(walletLog, Date.now()).concat(SEED_TXNS); // real transactions, then the samples
  const [banks, setBanks] = useState([{ id: "b1", ...SEED_BANK }]); // a user can save many bank accounts
  const [editId, setEditId] = useState(null);
  const [upis, setUpis] = useState([]); // a user can also save many UPI IDs
  const [def, setDef] = useState("b1");
  const [pmMenu, setPmMenu] = useState(null);
  const cards = useCards();
  const [from, setFrom] = useState("upi"); // what the user adds money with
  const fromList = rechargeMethods(cards, banks);
  const payFrom = fromList.find((m) => m.k === from) || fromList[0];
  useEffect(() => {
    if (!pmMenu) return undefined;
    const close = () => setPmMenu(null);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [pmMenu]);
  const [removing, setRemoving] = useState(null);
  const [view, setView] = useState(due > 0 ? "add" : null); // add | withdraw | bank | upi | txn
  const [selRef, setSelRef] = useState(null);
  const [step, setStep] = useState("form");
  const [amt, setAmt] = useState(due > 0 ? String(due) : "");
  const [err, setErr] = useState("");
  const [payout, setPayout] = useState("b1");
  const [done, setDone] = useState({ ref: "", amt: 0 });
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ holder: "", bankName: "", acct: "", ifsc: "", upi: "" });
  const [upiV, setUpiV] = useState("idle");
  const [formErr, setFormErr] = useState("");
  const [fType, setFType] = useState("all");
  const [fStatus, setFStatus] = useState("all");
  const [fRange, setFRange] = useState("all");
  const [fFrom, setFFrom] = useState("");
  const [fTo, setFTo] = useState("");
  const [q, setQ] = useState("");
  // Rows per page follow the height of the left side (balance, payment methods, cards), so the two sides end level.
  const [perPage, setPerPage] = useState(MIN_ROWS);
  const [first, setFirst] = useState(0); // first row shown; kept when the number of rows changes
  const setPage = (p) => setFirst(p * perPage);
  const leftRef = useRef(null), rightRef = useRef(null), listRef = useRef(null), pmRef = useRef(null);
  const fitRows = () => {
    const L = leftRef.current, R = rightRef.current, ul = listRef.current;
    if (!L || !R || !ul) return;
    if (L.offsetTop !== R.offsetTop) { setPerPage(MIN_ROWS); return; } // one column: nothing to line up with
    if (!ul.children.length) return;
    const head = L.firstElementChild;
    L.style.alignSelf = R.style.alignSelf = "start"; head.style.flex = "none"; // natural heights, read before the next paint
    const room = L.offsetHeight - (R.offsetHeight - ul.offsetHeight);
    const rowH = Math.max(...Array.from(ul.children, (li) => li.getBoundingClientRect().height));
    L.style.alignSelf = R.style.alignSelf = head.style.flex = "";
    setPerPage(Math.max(MIN_ROWS, Math.floor(room / rowH + 0.25))); // a row that nearly fits is shown; the left side stretches by those few pixels
  };
  useLayoutEffect(fitRows); // after every change on the page; the same number again does not re-render
  useEffect(() => {
    const ro = new ResizeObserver(fitRows); // also when the fonts arrive or the window is resized
    ro.observe(pmRef.current);
    window.addEventListener("resize", fitRows);
    return () => { ro.disconnect(); window.removeEventListener("resize", fitRows); };
  }, []);
  const [pdfOpen, setPdfOpen] = useState(false);
  const [pdfPeriod, setPdfPeriod] = useState("this");
  const [pdfFrom, setPdfFrom] = useState("");
  const [pdfTo, setPdfTo] = useState("");
  const [pdfState, setPdfState] = useState("idle");
  const [toast, setToast] = useState("");
  const busyRef = useRef(false);
  const timers = useRef([]);
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); return t; };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  const flash = (msg) => { setToast(msg); later(() => setToast((t) => (t === msg ? "" : t)), 2600); };
  useEffect(() => {
    if (!view) return undefined;
    const onKey = (e) => { if (e.key === "Escape" && !modal) setView(null); }; // Add a card opens on top and closes first
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [view, modal]);

  // A withdrawal turns Successful after a few seconds, also when the page was reloaded in between.
  const waiting = txns.find((t) => t.kind === "withdraw" && t.status === "Pending");
  useEffect(() => {
    if (!waiting) return undefined;
    const t = setTimeout(() => { tick((n) => n + 1); flash("Withdrawal of " + inr(-waiting.amt) + " completed"); }, waiting.ts + SETTLE_MS - Date.now() + 20);
    return () => clearTimeout(t);
  }, [waiting && waiting.ref]);

  const hold = txns.filter((t) => t.kind === "appointment" && t.status === "Pending").reduce((a, t) => a + Math.abs(t.amt), 0);
  const wdable = Math.max(0, balance - hold - MIN_BALANCE); // D-32: keep at least ₹500 in the Wallet
  const num = parseFloat(amt) || 0;
  const isAdd = view === "add", isWd = view === "withdraw";
  const amtSheet = isAdd || isWd;

  // payment methods: any number of bank accounts, plus one optional UPI ID
  const last4 = (b) => b.acct.slice(-4);
  const bankRows = banks.map((b) => ({ key: b.id, isB: true, saved: true, item: b, title: b.bankName, label: b.bankName + " •••• " + last4(b), sub: "Account ending in " + last4(b) + " · " + b.holder }));
  const upiRows = upis.map((u) => ({ key: u.id, isB: false, saved: true, item: u, title: u.vpa, label: u.vpa, sub: "UPI ID · Verified" }));
  const methods = bankRows.concat(upiRows);
  const savedMethods = methods.filter((m) => m.saved);
  const payLabel = (savedMethods.find((m) => m.key === payout) || {}).label || "";
  const openForm = (kind, edit, id) => {
    setEditing(edit); setFormErr(""); setEditId(edit ? id : null);
    if (kind === "bank") { const b = edit ? banks.find((x) => x.id === id) : null; setForm((f) => ({ ...f, holder: b ? b.holder : "", bankName: b ? b.bankName : "", acct: "", ifsc: b ? b.ifsc : "" })); }
    else { const u = edit ? upis.find((x) => x.id === id) : null; setForm((f) => ({ ...f, upi: u ? u.vpa : "" })); setUpiV(u ? "ok" : "idle"); }
    setView(kind);
  };
  const confirmRemove = (key) => {
    const rest = savedMethods.filter((m) => m.key !== key);
    const next = rest.length ? rest[0].key : null;
    if (upis.some((u) => u.id === key)) setUpis((l) => l.filter((u) => u.id !== key)); else setBanks((l) => l.filter((b) => b.id !== key));
    if (def === key) setDef(next); if (payout === key) setPayout(next);
    setRemoving(null); flash((upis.some((u) => u.id === key) ? "UPI ID" : "Bank account") + " removed");
  };

  // history
  const r = rangeOf(fRange, fFrom, fTo);
  const ql = q.trim().toLowerCase();
  const list = txns.slice().sort((a, b) => b.ts - a.ts).filter((t) =>
    (fType === "all" || (fType === "credit" ? t.amt > 0 : t.amt < 0)) && (fStatus === "all" || t.status === fStatus) && inRange(t.ts, r) &&
    (!ql || [t.title, t.ref, t.party, t.purpose].some((x) => (x || "").toLowerCase().includes(ql))));
  // Rows answer to ?focus= keys from notifications: the reference, the kind, or kind + amount (e.g. w-refund-349).
  const txKeys = (t) => [t.ref, "w-" + t.kind, "w-" + t.kind + "-" + Math.abs(t.amt)];
  const [focusDone, setFocusDone] = useState(false);
  useEffect(() => {
    if (focusDone) return;
    setFocusDone(true);
    const i = focusIndex(list, txKeys, focusKeys());
    if (i >= 0) setFirst(i);
  }); // runs once, after the first render, so the matching row is on the visible page
  const pages = Math.max(1, Math.ceil(list.length / perPage));
  const pg = Math.min(Math.floor(first / perPage), pages - 1);
  const rows = list.slice(pg * perPage, pg * perPage + perPage);
  const resetPage = () => setPage(0);
  const clearFilters = () => { setFType("all"); setFStatus("all"); setFRange("all"); setFFrom(""); setFTo(""); setQ(""); setPage(0); };

  // statement
  const pr = rangeOf(pdfPeriod, pdfFrom, pdfTo);
  const pl = txns.filter((t) => inRange(t.ts, pr) && t.status !== "Failed");
  const pCr = pl.filter((t) => t.amt > 0).reduce((a, t) => a + t.amt, 0);
  const pDb = pl.filter((t) => t.amt < 0).reduce((a, t) => a - t.amt, 0);
  const pdfLabel = pdfPeriod === "custom" && pr[0] === null && pr[1] === null ? "Pick a start and end date" : (pr[0] !== null ? fmtD(pr[0]) : "Beginning") + " – " + (pr[1] !== null ? fmtD(pr[1]) : "Today");
  const nowD = new Date();
  const lastD = new Date(nowD.getFullYear(), nowD.getMonth() - 1, 1);
  const ym = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  const pdfFile = "AstroConnect-Statement-" + (pdfPeriod === "this" ? ym(nowD) : pdfPeriod === "last" ? ym(lastD) : "custom") + ".pdf";
  const downloadPdf = () => {
    if (pdfState === "busy") return;
    setPdfState("busy");
    later(() => { setPdfState("done"); flash("Statement downloaded"); }, 1200);
  };

  // amount sheets
  const openAdd = () => { setView("add"); setStep("form"); setAmt(""); setErr(""); };
  const openWd = () => { setView("withdraw"); setStep("form"); setAmt(""); setErr(""); setPayout(def || (savedMethods[0] ? savedMethods[0].key : null)); };
  const amtNext = () => {
    if (!(num > 0)) return setErr("Enter an amount to continue.");
    if (isAdd) {
      if (num < 100) return setErr("Minimum amount is ₹100.");
      if (num > 50000) return setErr("Maximum per recharge is ₹50,000.");
    } else {
      if (!payLabel) return setErr("Select a payout method to continue.");
      if (num < 100) return setErr("Minimum withdrawal is ₹100.");
      if (num > wdable) return setErr("Amount exceeds your withdrawable balance of " + inr(wdable) + ". The Wallet must keep at least ₹" + MIN_BALANCE + ".");
    }
    setStep("confirm"); setErr("");
  };
  const doConfirm = () => {
    if (busyRef.current) return; // a double tap must not add or withdraw twice
    busyRef.current = true;
    setStep("busy");
    later(() => {
      busyRef.current = false;
      if (isAdd) {
        setDone({ ref: walletTxn(num, { label: "Money added", ...addedFrom(payFrom) }), amt: num });
      } else {
        setDone({ ref: walletTxn(-num, { label: "Withdrawal", party: payLabel, method: "Bank / UPI transfer" }), amt: num });
      }
      setStep("done"); setPage(0);
    }, 900);
  };
  const doneTxn = txns.find((t) => t.ref === done.ref);
  const doneStatus = isWd && doneTxn ? doneTxn.status : "Successful";

  const saveBank = () => {
    const old = editing ? banks.find((b) => b.id === editId) : null;
    const acct = form.acct || (old ? old.acct : "");
    if (!/^[A-Za-z][A-Za-z .'-]{2,}$/.test(form.holder.trim())) return setFormErr("Enter the account holder name as on the bank record.");
    if (form.bankName.trim().length < 2) return setFormErr("Enter the bank name.");
    if (!/^\d{9,18}$/.test(acct)) return setFormErr("Account number should be 9 to 18 digits.");
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc)) return setFormErr("IFSC should look like HDFC0001234.");
    if (!old && banks.some((b) => b.acct === acct)) return setFormErr("This account number is already saved.");
    const rec = { id: old ? old.id : "b" + Date.now(), holder: form.holder.trim(), bankName: form.bankName.trim(), acct, ifsc: form.ifsc };
    setBanks((l) => (old ? l.map((b) => (b.id === old.id ? rec : b)) : l.concat([rec])));
    setDef((d) => d || rec.id); setPayout((p) => p || rec.id); setView(null); setFormErr(""); flash(old ? "Bank account updated" : "Bank account added");
  };
  const verifyUpi = () => {
    if (!/^[\w.-]{2,}@[A-Za-z]{2,}$/.test(form.upi)) return setUpiV("bad");
    setUpiV("checking"); later(() => setUpiV("ok"), 1000);
  };
  const saveUpi = () => {
    if (upiV !== "ok") return setFormErr("Verify the UPI ID before saving.");
    const old = editing ? upis.find((u) => u.id === editId) : null;
    if (upis.some((u) => u.vpa.toLowerCase() === form.upi.toLowerCase() && (!old || u.id !== old.id))) return setFormErr("This UPI ID is already saved.");
    const rec = { id: old ? old.id : "u" + Date.now(), vpa: form.upi };
    setUpis((l) => (old ? l.map((u) => (u.id === old.id ? rec : u)) : l.concat([rec])));
    setDef((d) => d || rec.id); setPayout((p) => p || rec.id); setView(null); setFormErr(""); flash(old ? "UPI ID updated" : "UPI ID added");
  };
  const upiMsgs = { idle: "Enter your UPI ID and tap Verify", checking: "Verifying…", ok: "✓ Verified", bad: "Enter a valid UPI ID, like name@bank" };
  const sheetTitle = view === "bank" ? (editing ? "Edit Bank Account" : "Add Bank Account") : view === "upi" ? (editing ? "Edit UPI ID" : "Add UPI ID") : TITLES[view] || "";
  const selTxn = view === "txn" ? txns.find((x) => x.ref === selRef) : null;
  const openTxn = (x) => { setSelRef(x.ref); setView("txn"); };
  const setF = (k, v) => { setForm((f) => ({ ...f, [k]: v })); setFormErr(""); };

  return (
    <div className="page">
      <div className={ROOT}>
        <main className="flex flex-col gap-[20px] pb-[40px]">
          <BackButton fallback="/" />
          <h1 className="font-heading text-[32px]/[1.1] font-bold">Wallet</h1>
          <div className="grid grid-cols-2 items-stretch gap-[20px] to-900:grid-cols-1">
          <div className={COL} ref={leftRef}>
          <header className="flex flex-1 flex-col gap-[14px]">
            <div className={GLASS + "flex w-full flex-1 flex-wrap items-center justify-between gap-x-[24px] gap-y-[16px] rounded-[20px] border border-solid border-[rgba(var(--ln),.25)] px-[24px] py-[20px]"}>
            <section aria-label="Available balance" className="flex min-w-[min(100%,280px)] flex-col gap-[4px]">
              <span className={LABEL}>Available Balance</span>
              <div className="flex items-baseline gap-[3px] tabular-nums"><span className="text-[26px] font-medium text-gold">₹</span><span className="text-[40px]/[1.15] font-bold tracking-[-.02em]">{inr(balance).slice(1)}</span></div>
              <p className="flex items-start gap-[8px] text-[14px]/[1.35] font-semibold text-red" role="note"><svg className="mt-px flex-none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3.5 2.5 20h19z" /><path d="M12 10v4.5M12 17.5v.01" /></svg><span>{"Maintain a minimum balance of ₹" + MIN_BALANCE + ". It can't be withdrawn."}</span></p>
            </section>
            <section aria-label="Wallet actions" className="flex flex-none gap-[12px] to-560:w-full to-560:gap-[8px]">
              <button className={BTN + PRI + TOP_SIZE} onClick={openAdd}><Svg size={22} d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2zM4 7l2-3h10M15 14h2" />Add Money</button>
              <button className={BTN + SEC + TOP_SIZE} onClick={openWd}><Svg size={22} d={ICON.withdraw} />Withdraw</button>
            </section>
            </div>
          </header>


          <section aria-labelledby="wx-pm-h" className={CARD} ref={pmRef}>
            <div className={HEAD}><h2 id="wx-pm-h">Payment Methods</h2></div>
            <ul aria-label="Linked payment methods">
              {methods.filter((m) => m.saved).map((m) => (
                <li key={m.key} className={METHOD}>
                  <span className={METHOD_ICON + (m.isB ? "bg-[rgba(var(--gl),.16)] text-acc" : "bg-[rgba(var(--gn),.18)] text-green")}><Svg size={22} d={m.isB ? ICON.withdraw : ICON.upi} /></span>
                  <div className={GROW}>
                    <div className={METHOD_NAME}><span className={NAME}>{m.title}</span>
                      {def === m.key ? <span className={BADGE + TONE.pend}>Default</span> : null}
                      {!m.isB ? <span className={BADGE + TONE.ok}>Verified</span> : null}
                    </div>
                    <p className={NOTE}>{m.isB ? "•••• " + last4(m.item) + " · " + m.item.holder : "UPI ID"}</p>
                  </div>
                  <button className="flex h-[44px] w-[44px] flex-none items-center justify-center rounded-[50%] border-0 bg-transparent text-muted aria-expanded:bg-[rgba(var(--gl),.16)] aria-expanded:text-ink [&:hover]:bg-[rgba(var(--gl),.16)] [&:hover]:text-ink" aria-label={"Options for " + m.title} aria-haspopup="menu" aria-expanded={pmMenu === m.key} onClick={(e) => { e.stopPropagation(); setPmMenu(pmMenu === m.key ? null : m.key); }}>
                    <Svg size={20} w={2.4} d="M12 5.5v.01M12 12v.01M12 18.5v.01" />
                  </button>
                  {pmMenu === m.key ? (
                    <div className="absolute top-[60px] right-[4px] z-[6] flex min-w-[210px] flex-col rounded-[14px] border border-solid border-[rgba(var(--ln),.3)] bg-(--surf) p-[6px] shadow-[0_12px_32px_rgba(0,0,0,.28)]" role="menu" onClick={(e) => e.stopPropagation()}>
                      {def !== m.key ? <button role="menuitem" className={MENU_BTN + "text-ink"} onClick={() => { setPmMenu(null); setDef(m.key); flash((m.isB ? "Bank account" : "UPI ID") + " set as default payout"); }}>Set as default payout</button> : null}
                      <button role="menuitem" className={MENU_BTN + "text-ink"} onClick={() => { setPmMenu(null); openForm(m.isB ? "bank" : "upi", true, m.key); }}>Edit</button>
                      <button role="menuitem" className={MENU_BTN + "text-red"} onClick={() => { setPmMenu(null); setRemoving(m.key); }}>Remove</button>
                    </div>
                  ) : null}
                  {removing === m.key ? (
                    <div className={REMOVE} role="alert"><span>Remove this method?</span><button className={REMOVE_BTN + "border-red text-red"} onClick={() => confirmRemove(m.key)}>Yes, remove</button><button className={REMOVE_BTN + "border-[rgba(var(--ln),.45)] text-acc"} onClick={() => setRemoving(null)}>Keep</button></div>
                  ) : null}
                </li>
              ))}
              <li><button className={ADD_ROW} aria-label="Add a bank account" onClick={() => openForm("bank", false)}><span className={PLUS}><Svg size={18} w={2.2} d="M12 5v14M5 12h14" /></span>Add bank account</button></li>
              <li><button className={ADD_ROW} aria-label="Add a UPI ID" onClick={() => openForm("upi", false)}><span className={PLUS}><Svg size={18} w={2.2} d="M12 5v14M5 12h14" /></span>Add UPI ID</button></li>
            </ul>
            <div className={HEAD + " mt-[18px]"}><h2>Saved Cards</h2></div>
            <ul aria-label="Saved cards">
              {cards.map((c) => (
                <li key={c.id} className={METHOD}>
                  <span className={METHOD_ICON + "bg-[rgba(var(--gl),.16)] text-acc"}><Svg size={22} d="M3 6h18v12H3zM3 10h18M7 15h4" /></span>
                  <div className={GROW}><div className={METHOD_NAME}><span className={NAME}>{cardLabel(c)}</span></div><p className={NOTE}>{"Expires " + c.exp + " · " + c.name}</p></div>
                  <button className={LINK + "text-red"} aria-label={"Remove " + cardLabel(c)} onClick={() => setRemoving("card:" + c.id)}>Remove</button>
                  {removing === "card:" + c.id ? (
                    <div className={REMOVE} role="alert"><span>Remove this card?</span><button className={REMOVE_BTN + "border-red text-red"} onClick={() => { removeCard(c.id); setRemoving(null); flash("Card removed"); }}>Yes, remove</button><button className={REMOVE_BTN + "border-[rgba(var(--ln),.45)] text-acc"} onClick={() => setRemoving(null)}>Keep</button></div>
                  ) : null}
                </li>
              ))}
              <li><button className={ADD_ROW} onClick={openCard}><span className={PLUS}><Svg size={18} w={2.2} d="M12 5v14M5 12h14" /></span>Add a card</button></li>
            </ul>
            <p className={LINE + "pt-[10px] pb-[12px] text-[11px] text-muted"}>Never share your UPI PIN, banking password or OTP. We never ask for them.</p>
          </section>


          </div>
          <div className={COL} ref={rightRef}>
          <section aria-labelledby="wx-th-h" className={CARD + " flex flex-1 flex-col"}>
            <div className="flex items-center justify-between gap-[8px] [&_h2]:text-[16px] [&_h2]:font-bold">
              <h2 id="wx-th-h">Transaction History</h2>
              <button className={BTN + SEC + SMALL} aria-expanded={pdfOpen} onClick={() => { setPdfOpen(!pdfOpen); setPdfState("idle"); }}><Svg size={16} w={1.9} d="M12 4v11M7 11l5 5 5-5M5 20h14" />Download PDF</button>
            </div>
            {pdfOpen ? (
              <div className="mt-[12px] flex flex-col gap-[10px] rounded-[12px] bg-[color-mix(in_srgb,rgb(var(--gl))_10%,var(--glass-base))] p-[12px]">
                <span className={LABEL}>Statement period</span>
                <div className={PILLS}>
                  {[["this", "This Month"], ["last", "Last Month"], ["custom", "Custom Range"]].map(([k, label]) => (
                    <button key={k} className={PILL} aria-pressed={pdfPeriod === k} onClick={() => { setPdfPeriod(k); setPdfState("idle"); }}>{label}</button>
                  ))}
                </div>
                {pdfPeriod === "custom" ? (
                  <div className={TWO}>
                    <div className={FIELD}><label className={LABEL} htmlFor="wx-pdf-from">From</label><input id="wx-pdf-from" className={INPUT + INPUT_TEXT} type="date" value={pdfFrom} onChange={(e) => { setPdfFrom(e.target.value); setPdfState("idle"); }} /></div>
                    <div className={FIELD}><label className={LABEL} htmlFor="wx-pdf-to">To</label><input id="wx-pdf-to" className={INPUT + INPUT_TEXT} type="date" value={pdfTo} onChange={(e) => { setPdfTo(e.target.value); setPdfState("idle"); }} /></div>
                  </div>
                ) : null}
                <div className="text-[13px] tabular-nums"><div className="font-semibold">{pdfLabel}</div><div className="text-muted">{pl.length + " transactions · Credits " + inr(pCr) + " · Debits " + inr(pDb)}</div></div>
                <button className={BTN + PRI + SMALL} onClick={downloadPdf} disabled={pdfState === "busy"}>{pdfState === "busy" ? "Preparing statement…" : pdfState === "done" ? "Download again" : "Download PDF Statement"}</button>
                {pdfState === "done" ? <p role="status" className="text-[12px] font-semibold text-green">{pdfFile + " is ready."}</p> : null}
              </div>
            ) : null}

            <div className="mt-[12px] mb-[4px] flex flex-col gap-[10px]">
              <div role="group" aria-label="Filter by type" className={GLASS_12 + "grid grid-cols-3 gap-[4px] rounded-[12px] p-[4px]"}>
                {[["all", "All"], ["credit", "Credit"], ["debit", "Debit"]].map(([k, label]) => (
                  <button key={k} className="min-h-[40px] rounded-[9px] border-0 bg-transparent text-[13px]! font-semibold! text-muted aria-pressed:bg-[#5a3cc0] aria-pressed:text-white" aria-pressed={fType === k} onClick={() => { setFType(k); resetPage(); }}>{label}</button>
                ))}
              </div>
              <div>
                <label className={LABEL + " " + HIDDEN} htmlFor="wx-q">Search transactions</label>
                <input id="wx-q" className={INPUT + INPUT_TEXT} type="search" placeholder="Search title or reference ID" value={q} onChange={(e) => { setQ(e.target.value); resetPage(); }} />
              </div>
              <div className={TWO}>
                <div><label className={LABEL + " " + HIDDEN} htmlFor="wx-st">Status</label>
                  <select id="wx-st" className={INPUT + INPUT_TEXT} value={fStatus} onChange={(e) => { setFStatus(e.target.value); resetPage(); }}>
                    <option value="all">All statuses</option><option value="Successful">Successful</option><option value="Pending">Pending</option><option value="Failed">Failed</option><option value="Refunded">Refunded</option>
                  </select></div>
                <div><label className={LABEL + " " + HIDDEN} htmlFor="wx-rg">Date range</label>
                  <select id="wx-rg" className={INPUT + INPUT_TEXT} value={fRange} onChange={(e) => { setFRange(e.target.value); resetPage(); }}>
                    <option value="all">All dates</option><option value="this">This month</option><option value="last">Last month</option><option value="custom">Custom range</option>
                  </select></div>
              </div>
              {fRange === "custom" ? (
                <div className={TWO}>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-f-from">From</label><input id="wx-f-from" className={INPUT + INPUT_TEXT} type="date" value={fFrom} onChange={(e) => { setFFrom(e.target.value); resetPage(); }} /></div>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-f-to">To</label><input id="wx-f-to" className={INPUT + INPUT_TEXT} type="date" value={fTo} onChange={(e) => { setFTo(e.target.value); resetPage(); }} /></div>
                </div>
              ) : null}
            </div>

            <ul ref={listRef} className={rows.length === perPage ? "flex flex-[1_0_auto] flex-col [&>li]:flex-[1_0_auto]" : ""}>
              {rows.map((t) => {
                const cr = t.amt > 0, fail = t.status === "Failed";
                return (
                  <li key={t.ref} className={LINE} data-focus={txKeys(t).join(" ")}>
                    <button className="flex w-full items-start gap-[12px] border-0 bg-transparent px-0 py-[12px] text-start text-inherit focus-visible:rounded-[8px]" onClick={() => openTxn(t)} aria-label={t.title + ", " + (cr ? "plus " : "minus ") + inr(Math.abs(t.amt)) + ". View details"}>
                      <span className={ICON_BOX + (cr ? ICON_IN : ICON_OUT + "text-ink")}><Svg size={18} d={ICON[t.kind]} /></span>
                      <div className={GROW}>
                        <div className={TX_LINE + "items-baseline"}><span className="text-[14px] font-semibold [button:hover_&]:underline">{t.title}</span><span className={"text-[14px] font-bold whitespace-nowrap tabular-nums " + amountTone(cr, fail)}>{(cr ? "+" : "−") + inr(Math.abs(t.amt))}</span></div>
                        {txLine(t) ? <div className="mt-[2px] text-[13px] text-muted [overflow-wrap:anywhere]">{txLine(t)}</div> : null}
                        <div className={TX_LINE + "mt-[3px] flex-wrap items-center"}><span className={NOTE}>{fmt(t.ts) + " · " + t.ref}</span><span className={BADGE + TONE[ST[t.status]]}>{t.status}</span></div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
            {rows.length === 0 ? (
              <div className={LINE + "flex flex-col items-center gap-[6px] py-[24px] text-center"}><p className="font-semibold">No transactions found</p><p className={NOTE}>Try changing the filters or search.</p><button className={LINK + "text-acc"} onClick={clearFilters}>Clear filters</button></div>
            ) : null}
            <div className={LINE + "mt-auto flex flex-wrap items-center justify-between gap-[10px] pt-[10px] pb-[4px]"}><span className={NOTE}>{list.length ? "Showing " + (pg * perPage + 1) + "–" + (pg * perPage + rows.length) + " of " + list.length : "Showing 0 of 0"}</span>{pages > 1 ? <nav className="flex items-center gap-[10px]" aria-label="Transaction pages"><button className={BTN + SEC + SMALL} disabled={pg === 0} onClick={() => setPage(pg - 1)}>Previous</button><span className={NOTE}>{"Page " + (pg + 1) + " of " + pages}</span><button className={BTN + SEC + SMALL} disabled={pg >= pages - 1} onClick={() => setPage(pg + 1)}>Next</button></nav> : null}</div>
          </section>
          </div>
          </div>
        </main>

        {toast ? <div role="status" className="fixed bottom-[20px] left-[50%] z-80 max-w-[calc(100%-24px)] rounded-[12px] border border-solid border-[rgba(var(--ln),.35)] bg-(--surf) px-[16px] py-[12px] text-[13px] font-medium text-ink shadow-[0_8px_24px_rgba(8,4,30,.5)] [transform:translateX(-50%)]">{toast}</div> : null}

        {view ? (
          <div className="fixed inset-0 z-70 flex items-end justify-center bg-[rgba(10,6,30,.6)] min-[640px]:items-center" onMouseDown={(e) => { if (e.target === e.currentTarget) setView(null); }}>
            <div className="flex max-h-[92vh] w-full max-w-[480px] flex-col gap-[14px] overflow-auto rounded-t-[20px] border border-solid border-[rgba(var(--ln),.3)] bg-(--surf) px-[18px] pt-[18px] pb-[24px] text-ink min-[640px]:rounded-[20px]" role="dialog" aria-modal="true" aria-label={sheetTitle}>
              <div className="flex items-center justify-between"><h2 className="font-heading text-[24px] font-bold">{sheetTitle}</h2><button aria-label="Close" className="flex h-[44px] w-[44px] items-center justify-center rounded-[12px] border-0 bg-transparent text-muted" onClick={() => setView(null)}><Svg size={20} w={2} d="M6 6l12 12M18 6L6 18" /></button></div>

              {amtSheet && step === "form" ? (
                <div className={SHEET_COL}>
                  {isWd ? (
                    <div className={GLASS_12 + "flex justify-between rounded-[10px] px-[12px] py-[10px] text-[13px] tabular-nums"}><span className="text-muted">Available <strong className="text-ink">{inr(balance)}</strong></span><span className="text-muted">Withdrawable <strong className="text-acc">{inr(wdable)}</strong></span></div>
                  ) : <p className={NOTE_BIG + " tabular-nums"}>Current balance <strong>{inr(balance)}</strong></p>}
                  {isWd ? <p className={NOTE}>The Wallet must keep at least ₹{MIN_BALANCE} after a withdrawal.</p> : null}
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-amt">Amount (₹)</label>
                    <input id="wx-amt" className={INPUT + "text-[18px]! font-semibold!"} inputMode="decimal" placeholder="0.00" value={amt} onChange={(e) => { setAmt(e.target.value.replace(/[^0-9.]/g, "")); setErr(""); }} /></div>
                  {isAdd ? (
                    <div className={PILLS}>
                      {[500, 1000, 2000, 5000].map((n) => (<button key={n} className={PILL} aria-pressed={num === n} onClick={() => { setAmt(String(n)); setErr(""); }}>{"₹" + n.toLocaleString("en-IN")}</button>))}
                    </div>
                  ) : null}
                  {isAdd ? <PayFrom list={fromList} value={payFrom.k} onPick={setFrom} onAddCard={openCard} /> : (
                    <div className="flex flex-col gap-[8px]">
                      <div className="flex items-center justify-between"><span className={LABEL}>Payout method</span><button className={LINK + "text-acc"} onClick={() => { setAmt(wdable > 0 ? String(wdable) : ""); setErr(""); }}>Withdraw all</button></div>
                      {savedMethods.length === 0 ? (
                        <div className="flex flex-col items-start gap-[8px]"><p className={NOTE_BIG}>Add a bank account or UPI ID to receive withdrawals.</p><div className={PILLS}><button className={BTN + SEC + SMALL} onClick={() => openForm("bank", false)}>Add Bank Account</button><button className={BTN + SEC + SMALL} onClick={() => openForm("upi", false)}>Add UPI ID</button></div></div>
                      ) : null}
                      {savedMethods.map((m) => (
                        <button key={m.key} className={GLASS + "flex min-h-[56px] w-full items-center gap-[10px] rounded-[12px] border-[1.5px] border-solid border-[rgba(var(--ln),.4)] px-[12px] py-[8px] text-left text-ink aria-pressed:border-acc2 aria-pressed:bg-[color-mix(in_srgb,rgb(var(--gl))_18%,var(--glass-base))]"} aria-pressed={payout === m.key} onClick={() => { setPayout(m.key); setErr(""); }}>
                          <span className="flex h-[20px] w-[20px] flex-none items-center justify-center rounded-[50%] border-2 border-solid border-[rgba(var(--ln),.5)] [[aria-pressed=true]>&]:border-acc2"><span className="h-[10px] w-[10px] rounded-[50%] [[aria-pressed=true]_&]:bg-acc2" /></span>
                          <span className="flex min-w-0 flex-1 flex-col"><span className={NAME}>{m.label}</span><span className={NOTE}>{m.isB ? "Bank account · " + m.item.holder : "UPI ID"}</span></span>
                        </button>
                      ))}
                    </div>
                  )}
                  {err ? <p className={ERROR} role="alert">{err}</p> : null}
                  <button className={BTN + PRI + SIZE} onClick={amtNext}>Continue</button>
                </div>
              ) : null}

              {amtSheet && step === "confirm" ? (
                <div className={SHEET_COL}>
                  <p className={NOTE_BIG}>Please review before you confirm.</p>
                  <dl className="flex flex-col text-[14px] tabular-nums">
                    <div className={REVIEW_ROW}><dt className="text-muted">Amount</dt><dd className="font-bold">{inr(num)}</dd></div>
                    <div className={LINE + REVIEW_ROW}><dt className="text-muted">{isAdd ? "Pay with" : "Send to"}</dt><dd className="text-right font-semibold [overflow-wrap:anywhere]">{isAdd ? payFrom.name : payLabel}</dd></div>
                    <div className={LINE + REVIEW_ROW}><dt className="text-muted">Balance after</dt><dd className="font-semibold">{inr(isAdd ? balance + num : balance - num)}</dd></div>
                  </dl>
                  <div className={TWO}><button className={BTN + SEC + SIZE} onClick={() => setStep("form")}>Back</button><button className={BTN + PRI + SIZE} onClick={isAdd ? () => setStep("approve") : doConfirm}>{isAdd ? "Pay " + inr(num) : "Confirm Withdrawal"}</button></div>
                </div>
              ) : null}

              {isAdd && step === "approve" ? <ApproveStep from={payFrom} amount={num} onApprove={doConfirm} onCancel={() => { setErr("Payment cancelled. No money was added."); setStep("form"); }} /> : null}

              {amtSheet && step === "busy" ? (
                <div role="status" className="flex flex-col items-center gap-[12px] py-[28px]"><div className="h-[28px] w-[28px] animate-[in-spin_.8s_linear_infinite] rounded-[50%] border-[3px] border-solid border-[rgba(var(--ln),.3)] border-t-acc2 motion-reduce:animate-none" /><p className="font-semibold">Processing…</p><p className={NOTE}>Please wait a moment.</p></div>
              ) : null}

              {amtSheet && step === "done" ? (
                <>
                  <div className={DONE}>
                    <span className="flex h-[48px] w-[48px] items-center justify-center rounded-[50%] bg-[rgba(var(--gn),.2)] text-green"><Svg size={24} w={2.4} d="M5 12.5l4.5 4.5L19 7.5" /></span>
                    <p className="text-[16px] font-bold">{isAdd ? inr(done.amt) + " added to wallet" : "Withdrawal requested"}</p>
                    <p className={NOTE_BIG + " tabular-nums"}>{isAdd ? "New balance " + inr(balance) : inr(done.amt) + " to " + payLabel}</p>
                    <div className="flex flex-wrap items-center justify-center gap-[8px]"><span className={NOTE}>{"Ref " + done.ref}</span><span className={BADGE + TONE[ST[doneStatus]]}>{doneStatus}</span></div>
                  </div>
                  {isAdd && toPay ? <button className={BTN + PRI + SIZE} onClick={() => navigate(-1)}>Back to payment</button> : null}
                  <button className={BTN + (isAdd && toPay ? SEC : PRI) + SIZE} onClick={() => setView(null)}>Done</button>
                </>
              ) : null}

              {selTxn ? (
                <>
                  <div className={DONE}>
                    <span className={ICON_BOX + (selTxn.amt > 0 ? ICON_IN : ICON_OUT + "text-muted")}><Svg size={22} d={ICON[selTxn.kind]} /></span>
                    <p className="text-[16px] font-bold">{selTxn.title}</p>
                    <p className={"text-[26px] font-bold tabular-nums " + amountTone(selTxn.amt > 0, selTxn.status === "Failed")}>{(selTxn.amt > 0 ? "+" : "−") + inr(Math.abs(selTxn.amt))}</p>
                    <span className={BADGE + TONE[ST[selTxn.status]]}>{selTxn.status}</span>
                  </div>
                  <dl className="flex flex-col">
                    {[
                      [PARTY_LABEL[selTxn.kind] || "Paid to", selTxn.party],
                      ["Purpose", selTxn.purpose],
                      ["Payment method", selTxn.method],
                      ["Date and time", fmtD(selTxn.ts) + " · " + fmt(selTxn.ts).split(", ")[1]],
                      ["Reference", selTxn.ref],
                      selTxn.refOf ? ["Refund for", selTxn.refOf] : null,
                    ].filter((r) => r && r[1]).map((r) => (<div key={r[0]} className="flex justify-between gap-[16px] border-0 border-t border-dashed border-t-[rgba(var(--ln),.25)] py-[10px] text-[14px]"><dt className="shrink-0 text-muted">{r[0]}</dt><dd className={"text-right font-semibold [overflow-wrap:anywhere]" + (r[0] === "Reference" || r[0] === "Refund for" ? " tabular-nums" : "")}>{r[1]}</dd></div>))}
                  </dl>
                  <button className={BTN + PRI + SIZE} onClick={() => setView(null)}>Close</button>
                </>
              ) : null}

              {view === "bank" ? (
                <div className={SHEET_COL}>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-b-h">Account holder name</label><input id="wx-b-h" className={INPUT + INPUT_TEXT} autoComplete="off" value={form.holder} onChange={(e) => setF("holder", e.target.value)} /></div>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-b-n">Bank name</label><input id="wx-b-n" className={INPUT + INPUT_TEXT} autoComplete="off" value={form.bankName} onChange={(e) => setF("bankName", e.target.value)} /></div>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-b-a">Account number</label><input id="wx-b-a" className={INPUT + INPUT_TEXT} inputMode="numeric" autoComplete="off" placeholder={editing && banks.find((b) => b.id === editId) ? "•••• " + last4(banks.find((b) => b.id === editId)) + " (leave blank to keep)" : "Enter account number"} value={form.acct} onChange={(e) => setF("acct", e.target.value.replace(/\D/g, ""))} /><span className="text-[11px] text-muted">Only the last 4 digits are shown after saving.</span></div>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-b-i">IFSC code</label><input id="wx-b-i" className={INPUT + INPUT_TEXT} autoComplete="off" placeholder="e.g. HDFC0001234" value={form.ifsc} onChange={(e) => setF("ifsc", e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 11))} /></div>
                  {formErr ? <p className={ERROR} role="alert">{formErr}</p> : null}
                  <button className={BTN + PRI + SIZE} onClick={saveBank}>Save Bank Account</button>
                </div>
              ) : null}

              {view === "upi" ? (
                <div className={SHEET_COL}>
                  <div className={FIELD}><label className={LABEL} htmlFor="wx-u-i">UPI ID</label>
                    <div className="flex gap-[8px]"><input id="wx-u-i" className={INPUT + INPUT_TEXT} autoComplete="off" placeholder="name@bank" value={form.upi} onChange={(e) => { setForm((f) => ({ ...f, upi: e.target.value.trim() })); setUpiV("idle"); setFormErr(""); }} /><button className={BTN + SEC + SMALL} onClick={verifyUpi}>Verify</button></div>
                    <span className={"text-[12px] font-semibold " + (upiV === "ok" ? "text-green" : upiV === "bad" ? "text-red" : "text-muted")}>{upiMsgs[upiV]}</span></div>
                  <p className="text-[11px] text-muted">We never ask for your UPI PIN or OTP.</p>
                  {formErr ? <p className={ERROR} role="alert">{formErr}</p> : null}
                  <button className={BTN + PRI + SIZE} onClick={saveUpi} disabled={upiV !== "ok"}>Save UPI ID</button>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default Wallet;
