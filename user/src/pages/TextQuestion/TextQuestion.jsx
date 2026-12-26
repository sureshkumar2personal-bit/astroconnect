import React, { useEffect, useRef } from "react";
import { useLocation, useNavigate, useNavigationType, useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useRecharge } from "../../components/WalletPay/WalletPay";
import { mountAsk } from "./askEngine";
import "./AskAstrologer.css";
import { useGoBack, useStep } from "../../components/BackButton/BackButton";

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
    <div className="text-question-page page aa-page">
      <div>
        <button className="btn-g u-16" onClick={goBack}>← Back</button>
      </div>
      <div className="aa-root" ref={ref}>
        <div className="page-head">
          <h1>Text questions</h1>
          <p>Written answers from astrologers you follow, within 30 days.</p>
        </div>
        <nav className="tabs" aria-label="Ask an Astrologer sections"><div className="tabs-in" role="tablist" id="tabs"></div></nav>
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
