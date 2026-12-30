import React from "react";
import { useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";

// Every service is paid from the Wallet (D-33). UPI, cards and banks are used only on the Wallet page, to recharge it.

// What the user had chosen, kept while they recharge. It is given back only to the same browser history step (the page they left).
const held = {}; // { page: { data, step } }
const stepKey = () => (window.history.state || {}).key || "";
export const holdChoices = (page, data) => { held[page] = { data, step: stepKey() }; };
export const takeChoices = (page) => {
  const h = held[page];
  if (!h || h.step !== stepKey()) return null;
  delete held[page];
  return h.data;
};

// The Wallet row and "Recharge now"; also used by the Text Questions payment window (askEngine.js)
const BOX = "flex min-h-[52px] flex-wrap items-center justify-between gap-x-[12px] gap-y-[4px] rounded-[14px] border bg-[color-mix(in_srgb,rgb(var(--gl))_16%,var(--glass-base))] px-[16px] py-[10px] text-ink ";
export const PAY = {
  all: "mx-0 my-[8px] flex flex-col gap-[8px]",
  box: (low) => BOX + (low ? "border-[rgba(var(--ln),.25)]" : "border-acc2"),
  balance: "text-[15px] text-muted",
  low: "m-0 text-[15px] text-red!",
  link: "min-h-[44px] cursor-pointer border-0 bg-transparent px-[4px] py-0 [font:inherit] font-bold! text-acc underline focus-visible:rounded-[6px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-acc",
};

const rs = (n) => "₹" + n.toLocaleString("en-IN");
export const balanceText = (wallet) => "Balance " + rs(wallet);
export const shortText = (wallet, price) => "Not enough balance. You need " + rs(Math.ceil(price - wallet)) + " more.";

// Opens Add Money on the Wallet page with the missing amount filled in (at least ₹100, the smallest recharge).
export function useRecharge() {
  const app = useApp();
  const navigate = useNavigate();
  return (price) => navigate("/wallet?add=" + Math.max(100, Math.ceil(price - app.walletNow)), { state: { toPay: true } });
}

// "Pay with" on every payment screen. onLeave runs just before the Wallet page opens (keep choices, close a window).
export default function WalletPay({ price, onLeave }) {
  const { walletNow } = useApp();
  const recharge = useRecharge();
  const low = walletNow < price;
  return (
    <div className={PAY.all}>
      <div className={PAY.box(low)}><b>AstroConnect Wallet</b><span className={PAY.balance}>{balanceText(walletNow)}</span></div>
      {low ? <p className={PAY.low} role="status">{shortText(walletNow, price) + " "}<button type="button" className={PAY.link} onClick={() => { if (onLeave) onLeave(); recharge(price); }}>Recharge now</button></p> : null}
    </div>
  );
}
