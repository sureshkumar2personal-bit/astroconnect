import React, { useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import { useRecharge } from "../../components/WalletPay/WalletPay";
import { mountAsk } from "./askEngine";
import "./AskAstrologer.css";
import { useGoBack, useStep } from "../../components/BackButton/BackButton";

// "Ask an Astrologer": My Questions, Ask New and Purchased Slots.
// The screen follows the approved prototype and keeps its own sample data.
function TextQuestion() {
  const app = useApp();
  const goBack = useGoBack("/services");
  const ref = useRef(null);
  const { tab } = useParams();
  const [query] = useSearchParams();
  const open = query.get("open");
  const astroId = query.get("astro"); // from an astrologer's profile: Ask New opens with this astrologer selected
  const first = { new: "new", purchased: "slots" }[tab] || "questions";
  // Each tab change is a step in the browser history, so Back returns to the earlier tab.
  const [tabStep, setTabStep] = useStep("tqTab", first);
  const api = useRef(null);
  // The payment window inside the engine reads the live Wallet balance through these.
  const recharge = useRecharge();
  const live = useRef({});
  live.current = { app, recharge };
  const pay = useRef({
    balance: () => live.current.app.walletNow,
    charge: (amount, label) => live.current.app.instantPay(amount, label, "wallet"),
    recharge: (price) => live.current.recharge(price),
  });
  const setTabRef = useRef(setTabStep);
  setTabRef.current = setTabStep;
  useEffect(() => {
    const stop = mountAsk(ref.current, first, open, (k) => setTabRef.current(k), pay.current, { list: app.textAnswers, save: (id, patch) => live.current.app.textSave(id, patch), slots: app.textSlots, people: app.textPeople, astro: astroId ? app.textAstroOf(Number(astroId)) : null, useSlot: (id) => live.current.app.textUseSlot(id) });
    api.current = stop;
    return () => { api.current = null; stop(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (api.current) api.current.setTab(tabStep); }, [tabStep]);
  useEffect(() => { if (api.current) api.current.payChanged(); }, [app.walletNow]);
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

export default TextQuestion;
