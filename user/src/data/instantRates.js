// Each astrologer sets their own Instant Call and Instant Chat price (₹ per minute). Sample values, deliberately different.
// The minimum prepaid duration is 5 minutes, so the minimum total is 5 x the astrologer's own rate.
export const MIN_PREPAID = 5;
export const PACKAGE_MINS = [5, 10, 15];
const RATES = {
  0: { call: 42, chat: 28 }, 1: { call: 55, chat: 36 }, 2: { call: 30, chat: 20 }, 3: { call: 48, chat: 32 }, 4: { call: 25, chat: 18 },
  5: { call: 35, chat: 24 }, 6: { call: 38, chat: 25 }, 7: { call: 45, chat: 30 }, 8: { call: 22, chat: 15 }, 9: { call: 60, chat: 40 },
  10: { call: 52, chat: 34 }, 11: { call: 28, chat: 19 }, 12: { call: 33, chat: 22 }, 13: { call: 40, chat: 26 }, 14: { call: 58, chat: 38 },
  15: { call: 50, chat: 33 }, 16: { call: 36, chat: 23 }, 17: { call: 27, chat: 17 }, 18: { call: 20, chat: 12 },
};
export const rateOf = (id, kind) => (RATES[id] || RATES[0])[kind === "chat" ? "chat" : "call"];
export const minTotal = (id, kind) => rateOf(id, kind) * MIN_PREPAID;
export const pkgPrice = (id, kind, mins) => rateOf(id, kind) * mins;
// Services each astrologer takes right now. Sample values: anyone not listed takes both calls and chats.
const ONLY = { 7: "call", 9: "chat", 17: "call" };
export const offersService = (id, kind) => !ONLY[id] || ONLY[id] === kind;
