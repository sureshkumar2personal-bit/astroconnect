import React from "react";
import { useApp } from "../../context/AppContext";

// Also used by askEngine.js (Text Questions) and Appointment.jsx
export const TOAST = "fixed bottom-[32px] left-[50%] z-40 max-w-[90%] rounded-[999px] bg-(--toastbg) px-[22px] py-[12px] text-center text-[16px] font-semibold text-(--toastfg) shadow-[0_10px_30px_rgba(8,4,30,.5)] [transform:translateX(-50%)]";

function Toast() {
  const app = useApp();
  if (!app.toast) return null;
  return (
    <div className={TOAST} role="status">{app.toast}</div>
  );
}

export default Toast;
