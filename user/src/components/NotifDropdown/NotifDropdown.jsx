import React, { useEffect, useRef } from "react";
import { useApp } from "../../context/AppContext";
import "./NotifDropdown.css";

// Bell preview: the latest few notifications from the same list as Activity > Notifications.
// Opening one marks it read there too; "View All" opens Activity on the Notifications tab.
function NotifDropdown() {
  const app = useApp();
  const ref = useRef(null);
  useEffect(() => {
    if (!app.notifOpen) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target) && !(e.target.closest && e.target.closest(".navbar-bell"))) app.toggleNotif(); };
    const onKey = (e) => { if (e.key === "Escape") app.toggleNotif(); };
    document.addEventListener("mousedown", onDown); document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [app.notifOpen]);
  if (!app.notifOpen) return null;
  return (
    <div className="notif-dropdown card" ref={ref} role="dialog" aria-label="Notifications">
      <div className="notif-dropdown-1">
        <strong className="notif-dropdown-2">Notifications{app.nfUnread ? <span className="nd-count">{app.nfUnread}</span> : null}</strong>
        <button className="ico u-46" onClick={app.toggleNotif} aria-label="Close">✕</button>
      </div>
      <div className="nd-list">
        {app.bellList.map((n) => (
          <button key={n.id} className={"nd-item" + (n.read ? "" : " unread")} onClick={n.open}>
            <span className={"nd-dot" + (n.read ? "" : " on")} role="img" aria-label={n.read ? "Read" : "Unread"} />
            <span className="nd-body"><span className="nd-title">{n.title}{n.pri === "Critical" ? <i className="nd-pri">Critical</i> : null}</span><span className="nd-msg">{n.text}</span><span className="nd-time">{n.when}</span></span>
          </button>
        ))}
        {app.bellList.length === 0 ? <p className="nd-empty">You have no notifications.</p> : null}
      </div>
      <button className="btn-p nd-all" onClick={app.goNotifCenter}>View All</button>
    </div>
  );
}

export default NotifDropdown;
