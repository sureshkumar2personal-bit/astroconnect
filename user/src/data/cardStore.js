// Saved debit and credit cards, used on the Wallet page to recharge the Wallet.
// Only the card type, last 4 digits, expiry and name are kept; the full number is never stored and the CVV is never asked for.
// Prototype data: nothing here is a real card or payment.
import { useSyncExternalStore } from "react";

const KEY = "ac-cards-v1";
const SEED = [{ id: "c1", brand: "Visa", last4: "2290", exp: "08/29", name: "Priya Raman" }];
const load = () => {
  try { const l = JSON.parse(localStorage.getItem(KEY) || "null"); if (Array.isArray(l)) return l; } catch (e) { /* unreadable storage */ }
  return SEED;
};
let cards = load();
const listeners = new Set();
const commit = (next) => { cards = next; try { localStorage.setItem(KEY, JSON.stringify(cards)); } catch (e) { /* storage unavailable */ } listeners.forEach((f) => f()); };
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const useCards = () => useSyncExternalStore(subscribe, () => cards);
export const removeCard = (id) => commit(cards.filter((c) => c.id !== id));

export const brandOf = (n) => (/^4/.test(n) ? "Visa" : /^(5[1-5]|2[2-7])/.test(n) ? "Mastercard" : /^3[47]/.test(n) ? "Amex" : /^(60|65|81|82|508)/.test(n) ? "RuPay" : "Card");
// The check digit every real card number carries (Luhn); catches typing mistakes.
const luhn = (n) => n.split("").reverse().reduce((t, d, i) => { let v = Number(d); if (i % 2) { v *= 2; if (v > 9) v -= 9; } return t + v; }, 0) % 10 === 0;

// Checks the form and saves the card. Returns { err } or { card }.
export const addCard = ({ number, name, exp }) => {
  const n = number.replace(/\D/g, "");
  if (n.length < 13 || n.length > 19 || !luhn(n)) return { err: "Enter a valid card number." };
  if (name.trim().length < 3) return { err: "Enter the name on the card." };
  const m = /^(0[1-9]|1[0-2])\/(\d\d)$/.exec(exp);
  if (!m) return { err: "Enter the expiry as MM/YY." };
  if (new Date(2000 + Number(m[2]), Number(m[1]), 1).getTime() <= Date.now()) return { err: "This card has expired." };
  const last4 = n.slice(-4), brand = brandOf(n);
  if (cards.some((c) => c.last4 === last4 && c.brand === brand && c.exp === exp)) return { err: "This card is already saved." };
  const card = { id: "c" + Date.now(), brand, last4, exp, name: name.trim() };
  commit(cards.concat([card]));
  return { card };
};

// ---- Ways to recharge the Wallet: "upi", "card:<id>" or "bank:<id>". Services are paid only from the Wallet (see components/WalletPay).
export const cardLabel = (c) => c.brand + " •••• " + c.last4;
// With no saved bank account, one "Net banking" row lets the user choose the bank on the next page.
export const rechargeMethods = (list, banks) => [{ k: "upi", name: "UPI", sub: "Pay with any UPI app" }]
  .concat(list.map((c) => ({ k: "card:" + c.id, name: cardLabel(c), sub: "Card · Expires " + c.exp })))
  .concat(banks.length ? banks.map((b) => ({ k: "bank:" + b.id, name: b.bankName + " •••• " + b.acct.slice(-4), sub: "Net banking" })) : [{ k: "bank:any", name: "Net banking", sub: "Choose your bank on the next page" }]);
