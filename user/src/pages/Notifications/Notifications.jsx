import React, { Fragment } from "react";
import { useApp, cssToStyle } from "../../context/AppContext";
import { useGoBack } from "../../components/BackButton/BackButton";

function Notifications() {
  const app = useApp();
  const goBack = useGoBack("/profile");
  return (
    <div className="page">
      <div><button className="btn-g px-[18px] py-[6px]" onClick={goBack}>← Back</button></div>
      <h1 className="m-0 font-heading text-[44px]/[1.1] font-semibold lining-nums">Notifications</h1>
      <div className="grid grid-cols-2 items-start gap-[20px] to-720:grid-cols-1">
        <section className="card px-[20px] py-[6px]">
          {app.notifs.map((n, i1) => (
            <Fragment key={i1}>
              <button className="flex min-h-[52px] w-full flex-wrap items-center gap-[12px] border-0 border-b border-b-[rgba(var(--ln),.15)] bg-transparent px-0 py-[14px] text-left" onClick={n.open}>
                <span className="pill bg-[color-mix(in_srgb,rgb(var(--gd))_18%,var(--glass-base))] text-gold">{n.cat}{n.crit ? " · Critical" : ""}</span>
                <span className="min-w-[160px] flex-1 text-[17px] to-720:min-w-0">{n.text}</span>
                <span className="text-subtle">›</span>
              </button>
            </Fragment>
          ))}
        </section>
        <section className="card flex flex-col gap-[16px] p-[20px]">
          <h2 className="m-0 font-heading text-[22px]/[normal] font-semibold lining-nums">Preferences</h2>
          {app.toggles.map((t, i1) => (
            <Fragment key={i1}>
              <div className="flex items-center gap-[12px]">
                <div className="flex-1">
                  <div className="text-[18px]">{t.label}</div>
                  <div className="text-[15px] text-subtle">{t.note}</div>
                </div>
                <button
                  className="tb"
                  role="switch"
                  aria-checked={t.on}
                  aria-label={t.label}
                  onClick={t.go}
                  style={cssToStyle(t.just)}>
                  <span className="kn" />
                </button>
              </div>
            </Fragment>
          ))}
          <p className="m-0 text-[15px]/[1.4] text-subtle">
            {"Critical: appointment, question, payment/wallet, subscription, security and account alerts are always on. Non-critical list — "}
          </p>
        </section>
      </div>
    </div>
  );
}

export default Notifications;
