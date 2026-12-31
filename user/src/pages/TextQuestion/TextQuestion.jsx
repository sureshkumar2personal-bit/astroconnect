import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useRecharge } from "../../components/WalletPay/WalletPay";
import { mountAsk } from "./askEngine";
import { useGoBack, useStep } from "../../components/BackButton/BackButton";

// The wrapper of everything askEngine.js draws. First the colours used there: they come from the app theme, so dark and light both match the rest of the app.
// The ":where" ones are only starting points (headings, small text, form controls, focus ring): any class on the element itself wins over them.
const ROOT =
  "[--surface:color-mix(in_srgb,rgb(var(--gl))_8%,var(--glass-base))] [--surface-2:color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] [--line:rgba(var(--ln),.22)] [--line-2:rgba(var(--ln2),.45)] " +
  "[--hero:color-mix(in_srgb,var(--acc2)_16%,var(--glass-base))] [--gold-soft:color-mix(in_srgb,var(--acc2)_20%,var(--glass-base))] [--teal-soft:color-mix(in_srgb,var(--green)_16%,var(--glass-base))] [--grey-soft:color-mix(in_srgb,rgb(var(--gl))_14%,var(--glass-base))] " +
  "[--amber:#f6c244] [--amber-soft:color-mix(in_srgb,#f6c244_16%,var(--glass-base))] [--red:#ff9f92] [--red-soft:color-mix(in_srgb,#ff6b5a_16%,var(--glass-base))] [--blue:#aebcff] [--blue-soft:color-mix(in_srgb,#7b8cff_18%,var(--glass-base))] " +
  "light:[--amber:#7a4f00] light:[--amber-soft:color-mix(in_srgb,#c98a00_16%,var(--glass-base))] light:[--red:#a8372c] light:[--red-soft:color-mix(in_srgb,#d9483a_14%,var(--glass-base))] light:[--blue:#3b4fa8] light:[--blue-soft:color-mix(in_srgb,#4b63d8_14%,var(--glass-base))] " +
  "box-border text-ink antialiased [font:15px/1.5_var(--font-body)] [.app-shell:has(&)]:overflow-clip motion-reduce:[&_*]:animate-none! motion-reduce:[&_*]:transition-none! " +
  "[:where(&_*)]:[box-sizing:inherit] [:where(&_button,&_input,&_select,&_textarea)]:[color:inherit] [:where(&_button,&_input,&_select,&_textarea)]:[font:inherit] [:where(&_p)]:m-0 [:where(&_small)]:text-[12.5px] [:where(&_small)]:text-muted " +
  "[:where(&_h1,&_h2,&_h3,&_h4)]:m-0 [:where(&_h1,&_h2,&_h3,&_h4)]:font-heading [:where(&_h1,&_h2,&_h3,&_h4)]:font-semibold [:where(&_h1,&_h2,&_h3,&_h4)]:text-em [:where(&_h1,&_h2,&_h3,&_h4)]:lining-nums " +
  "[:where(&_:focus-visible)]:rounded-[6px] [:where(&_:focus-visible)]:[outline:2px_solid_var(--acc2)] [:where(&_:focus-visible)]:[outline-offset:2px]";

// "Ask an Astrologer": My Questions, Ask New and Purchased Slots.
// The screen follows the approved prototype and keeps its own sample data.
function TextQuestionPage() {
  const app = useApp();
  const goBack = useGoBack("/services");
  const ref = useRef(null);
  const { tab } = useParams();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const open = query.get("open");
  const rate = query.get("rate") === "1"; // from the "Question answered" notification
  const astroId = query.get("astro"); // from an astrologer's profile: Ask New opens with this astrologer selected
  const first = { new: "new", purchased: "slots" }[tab] || "questions";
  // Each tab change is a step in the browser history, so Back returns to the earlier tab.
  const [tabStep, setTabStep] = useStep("tqTab", first);
  const api = useRef(null);
  // The payment window inside the engine reads the live Wallet balance through these.
  const recharge = useRecharge();
  const live = useRef({});
  live.current = { app, recharge, navigate };
  const pay = useRef({
    balance: () => live.current.app.walletNow,
    charge: (amount, label, items) => live.current.app.instantPay(amount, label, "wallet", items),
    recharge: (price) => live.current.recharge(price),
  });
  const setTabRef = useRef(setTabStep);
  setTabRef.current = setTabStep;
  useEffect(() => {
    const stop = mountAsk(ref.current, first, open, (k) => setTabRef.current(k), pay.current, { list: app.textAnswers, save: (id, patch) => live.current.app.textSave(id, patch), slots: app.textSlots, astros: app.textAstros, pick: astroId === null ? null : Number(astroId), subFrom: app.textSubFrom, subscribe: (id) => live.current.app.subscribeAstro(id), useSlot: (id) => live.current.app.textUseSlot(id), rate, complain: (id) => live.current.app.textComplain(id), remedy: (id) => live.current.navigate("/remedy/" + id) });
    api.current = stop;
    return () => { api.current = null; stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (api.current) api.current.setTab(tabStep); }, [tabStep]);
  useEffect(() => { if (api.current) api.current.payChanged(); }, [app.walletNow]);
  // Subscribed here, or got new slots: show it at once.
  const subsKey = app.textAstros.filter((a) => a.sub).map((a) => a.id + a.tier).join() + "|" + app.textSlots.map((x) => x.id).join();
  const lastSubs = useRef(subsKey);
  useEffect(() => { if (api.current && lastSubs.current !== subsKey) { lastSubs.current = subsKey; api.current.sync(app.textAstros, app.textSlots); } }, [subsKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const complained = app.textAnswers.filter((x) => x.complaint).map((x) => x.id).join();
  useEffect(() => { if (api.current) api.current.complained(complained ? complained.split(",").map(Number) : []); }, [complained]);
  return (
    <div className="page max-w-[1160px]">
      <div>
        <button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button>
      </div>
      <div className={ROOT} ref={ref}>
        <div className="mb-[14px] flex flex-wrap items-baseline gap-x-[14px] gap-y-[4px]">
          <h1 className="text-[38px] leading-[1.15] to-640:text-[30px]">Text questions</h1>
          <p className="text-[16px] text-muted">Written answers from astrologers you follow.</p>
        </div>
        <nav className="sticky top-[var(--nav-h,76px)] z-15 mb-[6px] px-0 pt-[6px] pb-[10px] [transition:top_.25s_ease]" aria-label="Ask an Astrologer sections"><div className="flex gap-[4px] rounded-[12px] border border-(color:--line) bg-(--surface-2) p-[4px] [backdrop-filter:blur(12px)_saturate(1.15)] to-480:overflow-x-auto to-480:[scrollbar-width:none]" role="tablist" id="tabs"></div></nav>
        <section id="panel" role="tabpanel"></section>
        <div id="overlay"></div>
        <div id="toast-host" aria-live="polite"></div>
      </div>
    </div>
  );
}

// A link to one question (?open=…) starts the page fresh, also when Text Questions is already open or the same link is clicked again.
// Tab changes and Back keep the page as it is.
function TextQuestion() {
  const { key, state } = useLocation();
  const type = useNavigationType();
  const [query] = useSearchParams();
  const open = query.get("open") || "";
  const seen = useRef({ key, n: 0 });
  if (seen.current.key !== key) {
    const isLink = open && type === "PUSH" && !(state && "tqTab" in state);
    seen.current = { key, n: seen.current.n + (isLink ? 1 : 0) };
  }
  return <TextQuestionPage key={open + "|" + seen.current.n} />;
}

export default TextQuestion;
