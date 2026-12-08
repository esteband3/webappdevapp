"use client";

import { useState } from "react";
import Link from "next/link";
import { makePayment } from "../../../../../../controllers/caretaker";
import { cleanCard, getCardError, parseAmount } from "../../../../../../lib/validation";
import { money } from "../../../../../../utils/caretakerFormat";

const EMPTY_CARD = { name: "", number: "", expiration: "", securityCode: "" };
const INPUT = "w-full rounded-xl border px-4 py-3";

// The oldest bill that has not been paid in full, or the newest bill.
const pickBill = (payments) => payments.find((p) => Number(p.amountPaid) < Number(p.amountDue)) ?? payments.at(-1);

export default function PaymentForm({ child, payments }) {
  const balance = Number(payments.at(-1)?.balance ?? 0);
  const [paymentId, setPaymentId] = useState(() => String(pickBill(payments)?.id ?? ""));
  const [amount, setAmount] = useState(() => (balance > 0 ? balance.toFixed(2) : ""));
  const [card, setCard] = useState(EMPTY_CARD);
  const [paid, setPaid] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const credit = Number(amount) - Math.max(balance, 0);

  const submitPayment = async (event) => {
    event.preventDefault();
    setPaid(null);
    const problem = (!parseAmount(amount) && "Enter an amount between $0.01 and $9,999.99.") || getCardError(cleanCard(card));
    setError(problem || "");
    if (problem) return;

    setBusy(true);
    const result = await makePayment(paymentId, { amount, card }).catch(() => ({ error: "Something went wrong. You were not charged. Please try again." }));
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    setPaid(result);
    setCard(EMPTY_CARD);
    setAmount("");
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="max-w-2xl rounded-2xl border bg-white p-7 shadow-sm">
        <Link href={`/caretaker/children/${child.id}`} className="mb-5 inline-block text-sm font-semibold text-red-700">
          ← Back to Child Profile
        </Link>
        <h2 className="text-2xl font-bold">Make a Payment: {child.firstName} {child.lastName}</h2>
        <p className="mt-1 text-sm text-slate-500">
          {balance > 0 ? `Balance to be paid: ${money(balance)}.` : balance < 0 ? `Nothing is owed. Credit: ${money(-balance)}.` : "Nothing is owed right now."}{" "}
          Only credit card payments are accepted.
        </p>

        {error && (
          <div role="alert" className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{error}</div>
        )}
        {paid && (
          <div role="status" className="mt-5 flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
            <span>Payment of {money(paid.amount)} for {paid.childName} was approved. Confirmation number: {paid.reference}</span>
            <Link
              href={`/caretaker/children/${child.id}/payments`}
              className="shrink-0 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
            >
              View Payment History →
            </Link>
          </div>
        )}

        {payments.length === 0 ? (
          <p className="mt-6 rounded-xl bg-slate-50 p-5 text-sm text-slate-600">
            There are no payment records for {child.firstName} yet. Staff create a record when a payment is due.
          </p>
        ) : (
          <form onSubmit={submitPayment} className="mt-6 space-y-5">
            <div>
              <label htmlFor="pay-bill" className="mb-2 block text-sm font-semibold">Payment Record</label>
              <select id="pay-bill" value={paymentId} onChange={(e) => setPaymentId(e.target.value)} required className={INPUT}>
                {payments.map((p) => (
                  <option key={p.id} value={p.id}>
                    Due {p.dueOn}: {money(p.amountDue)} due, {money(p.amountPaid)} paid
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="pay-amount" className="mb-2 block text-sm font-semibold">Amount to Pay</label>
              <input
                id="pay-amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                placeholder="0.00"
                className={INPUT}
              />
              <p className="mt-1 text-xs text-slate-500">
                {parseAmount(amount) && credit > 0
                  ? `This is ${money(credit)} more than you owe. The extra is kept as credit toward the next payment.`
                  : "You can pay part of the balance, all of it, or more. Any difference carries over to the next payment."}
              </p>
            </div>
            <fieldset className="border-t pt-5">
              <legend className="font-bold">Credit Card Information</legend>
              <div className="mt-4 space-y-4">
                <div>
                  <label htmlFor="card-name" className="mb-1 block text-xs font-semibold text-slate-700">Name on Card</label>
                  <input
                    id="card-name"
                    autoComplete="cc-name"
                    value={card.name}
                    onChange={(e) => setCard({ ...card, name: e.target.value })}
                    required
                    maxLength={50}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label htmlFor="card-number" className="mb-1 block text-xs font-semibold text-slate-700">Card Number (16 digits)</label>
                  <input
                    id="card-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    maxLength={16}
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "") })}
                    required
                    className={`${INPUT} font-mono`}
                  />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="card-exp" className="mb-1 block text-xs font-semibold text-slate-700">Expiration Date (MM/YY)</label>
                    <input
                      id="card-exp"
                      autoComplete="cc-exp"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={card.expiration}
                      onChange={(e) => setCard({ ...card, expiration: e.target.value })}
                      required
                      className={INPUT}
                    />
                  </div>
                  <div>
                    <label htmlFor="card-code" className="mb-1 block text-xs font-semibold text-slate-700">Security Code (3 digits)</label>
                    <input
                      id="card-code"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      maxLength={3}
                      value={card.securityCode}
                      onChange={(e) => setCard({ ...card, securityCode: e.target.value.replace(/\D/g, "") })}
                      required
                      className={INPUT}
                    />
                  </div>
                </div>
              </div>
            </fieldset>
            <button disabled={busy} className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-60">
              {busy ? "Contacting the card processor..." : "Submit Payment"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
