import React from "react";
import { useSearchParams } from "react-router-dom";
import { useApp } from "../../context/AppContext";
import NotificationsTab from "./NotificationsTab";
import MyActivityTab from "./MyActivityTab";
import "./Activity.css";
import BackButton from "../../components/BackButton/BackButton";

// Activity: one page with two tabs. Notifications = alerts and updates (the same list as the header bell).
// My Activity = history of what happened. /activity?tab=notifications opens Notifications; /activity opens My Activity.
function Activity() {
  const app = useApp();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") === "notifications" ? "notifications" : "activity";
  const pick = (t) => { if (t !== tab) setParams(t === "notifications" ? { tab: "notifications" } : {}); }; // each tab change is a Back step
  const tabs = [["notifications", "Notifications"], ["activity", "My Activity"]];
  return (
    <div className="activity-page page">
      <div className="axp">
        <main className="ax-wrap">
          <BackButton fallback="/" />
          <div className="ax-pagehead"><h1>Activity</h1></div>
          <div className="ax-top" role="tablist" aria-label="Activity">
            {tabs.map(([k, l]) => (
              <button key={k} role="tab" id={"axt-" + k} aria-selected={tab === k} aria-controls={"axp-" + k} onClick={() => pick(k)}>{l}{k === "notifications" && app.nfUnread ? <span className="ax-ubadge" aria-label={app.nfUnread + " unread"}>{app.nfUnread}</span> : null}{k === "notifications" && app.nfUnread ? <span role="button" tabIndex={0} className="ax-markmini" onClick={(e) => { e.stopPropagation(); app.nfMarkAll(); }} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); app.nfMarkAll(); } }}>Mark all as read</span> : null}</button>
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
