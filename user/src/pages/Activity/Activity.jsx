import React from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import NotificationsTab from "./NotificationsTab";
import MyActivityTab from "./MyActivityTab";
import BackButton from "../../components/BackButton/BackButton";

const TAB = "inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-[8px] rounded-[10px] border-0 px-[20px] py-0 font-text text-[15px]/[normal] font-semibold to-720:px-[8px] ";

// Activity: one page with two tabs. Notifications = alerts and updates (the same list as the header bell).
// My Activity = history of what happened. /activity?tab=notifications opens Notifications; /activity opens My Activity.
function Activity() {
  const app = useApp();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "notifications" ? "notifications" : "activity";
  const pick = (t) => { if (t !== tab) setParams(t === "notifications" ? { tab: "notifications" } : {}); }; // each tab change is a Back step
  const tabs = [["notifications", "Notifications"], ["activity", "My Activity"]];
  return (
    <div className="page">
      <div className="font-text text-[14px]/[1.45] text-ink [&_*]:box-border [&_:is(button,a,input,select):focus-visible]:[outline:3px_solid_var(--acc2)] [&_:is(button,a,input,select):focus-visible]:outline-offset-[2px]">
        <main className="mx-auto my-0 max-w-[980px] px-0 pt-0 pb-[48px] to-720:px-[14px] to-720:pt-[16px] to-720:pb-[24px]">
          <BackButton fallback="/" />
          <div className="mb-[16px]"><h1 className="m-0 font-heading text-[28px] font-semibold text-em to-720:text-[24px]">Activity</h1></div>
          <div className="mx-0 mt-[4px] mb-[14px] flex w-full max-w-full gap-[6px] rounded-[14px] bg-[color-mix(in_srgb,rgb(var(--gl))_12%,var(--glass-base))] p-[4px]" role="tablist" aria-label="Activity">
            {tabs.map(([k, l]) => (
              <button key={k} className={TAB + (tab === k ? "bg-[#5a3cc0] text-white" : "bg-transparent text-muted")} role="tab" id={"axt-" + k} aria-selected={tab === k} aria-controls={"axp-" + k} onClick={() => pick(k)}>{l}{k === "notifications" && app.nfUnread ? <span className="inline-flex h-[20px] min-w-[20px] items-center justify-center rounded-[999px] bg-[#f6c244] px-[6px] py-0 text-[12px] font-bold text-[#26175c]" aria-label={app.nfUnread + " unread"}>{app.nfUnread}</span> : null}{k === "notifications" && app.nfUnread ? <span role="button" tabIndex={0} className="cursor-pointer rounded-[999px] border border-current px-[8px] py-[2px] text-[11.5px] font-semibold no-underline opacity-90 focus-visible:[outline:2px_solid_currentColor] focus-visible:outline-offset-[2px]" onClick={(e) => { e.stopPropagation(); app.nfMarkAll(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); app.nfMarkAll(); } }}>Mark all as read</span> : null}</button>
            ))}
          </div>
          <div role="tabpanel" id="axp-notifications" aria-labelledby="axt-notifications" hidden={tab !== "notifications"}><NotificationsTab /></div>
          <div role="tabpanel" id="axp-activity" aria-labelledby="axt-activity" hidden={tab !== "activity"}><MyActivityTab /></div>
        </main>
      </div>
    </div>
  );
}

export default Activity;
