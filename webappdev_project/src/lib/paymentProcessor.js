import "server-only";
import { randomBytes } from "node:crypto";

// A simulated third-party card processor. A real one would be called over HTTPS
// here; the rest of the app only depends on what authorize() returns.
//
// Test cards: any 16-digit number is approved, except numbers ending in 0002
// (insufficient funds) and 0119 (reported lost or stolen). Expired cards are declined.
const DECLINED = {
  "0002": "The card was declined for insufficient funds.",
  "0119": "The card was declined by the bank. Please use a different card.",
};

// card is { name, number, expMonth, expYear, securityCode }. Returns
// { approved, reference, reason }. Nothing about the card is kept.
export async function authorize(card, amount) {
  await new Promise((resolve) => setTimeout(resolve, 300)); // the network round trip
  const reference = `SIM-${randomBytes(8).toString("hex").toUpperCase()}`;
  const now = new Date();
  const expired = card.expYear < now.getFullYear() || (card.expYear === now.getFullYear() && card.expMonth < now.getMonth() + 1);
  if (expired) return { approved: false, reference, reason: "The card has expired." };
  if (!(Number(amount) > 0)) return { approved: false, reference, reason: "The amount is not valid." };
  const reason = DECLINED[card.number.slice(-4)];
  return reason ? { approved: false, reference, reason } : { approved: true, reference, reason: null };
}
