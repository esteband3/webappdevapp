"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ChildNotFound from "../../../../../../components/caretaker/ChildNotFound";
import { getAuth } from "../../../../../../utils/authStorage";
import { money } from "../../../../../../utils/caretakerFormat";
import {
  createDirectPayment,
  getChildForCaretaker,
  getPaymentsForChild,
  makePayment,
} from "../../../../../../utils/caretakerStorage";

const EMPTY_CARD = { name: "", number: "", expiration: "", security: "" };

export default function MakePayment() {
  const { id } = useParams();
  const [auth] = useState(() => getAuth());
  const [child] = useState(() => getChildForCaretaker(auth, id));
  const [payments, setPayments] = useState(() => getPaymentsForChild(id));
  const [paymentId, setPaymentId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [card, setCard] = useState(EMPTY_CARD);
  const [paymentMessage, setPaymentMessage] = useState("");
  const [paymentError, setPaymentError] = useState("");

  const submitPayment = (event) => {
    event.preventDefault();
    setPaymentMessage("");
    setPaymentError("");
    const amount = Number(paymentAmount);
    const digits = card.number.replace(/\D/g, "");

    if (
      !amount ||
      amount <= 0 ||
      !card.name ||
      digits.length !== 16 ||
      !/^\d{2}\/\d{2}$/.test(card.expiration) ||
      card.security.replace(/\D/g, "").length !== 3
    ) {
      setPaymentError("Please enter valid payment and credit card information. The card number must contain 16 digits.");
      return;
    }

    if (paymentId) {
      const payment = payments.find((p) => p.id === paymentId);
      if (!payment || amount > Number(payment.balance)) {
        setPaymentError("Payment amount cannot exceed the selected payment balance.");
        return;
      }
      makePayment(paymentId, amount);
    } else {
      createDirectPayment(child, auth, amount);
    }

    setPayments(getPaymentsForChild(id));
    setPaymentMessage("Payment submitted successfully and recorded in Payment History.");
    setPaymentId("");
    setPaymentAmount("");
    setCard(EMPTY_CARD);
  };

  if (!child) return <ChildNotFound />;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="max-w-2xl rounded-2xl border bg-white p-7 shadow-sm">
        <Link href={`/caretaker/children/${child.id}`} className="mb-5 inline-block text-sm font-semibold text-red-700">
          ← Back to Child Profile
        </Link>
        <h2 className="text-2xl font-bold">Make a Payment</h2>
        <p className="mt-1 text-sm text-slate-500">Payments are available only for children for whom you are the primary caretaker.</p>
        {paymentError && (
          <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
            {paymentError}
          </div>
        )}
        {paymentMessage && (
          <div className="mt-5 flex flex-col gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-900 sm:flex-row sm:items-center sm:justify-between">
            <span>{paymentMessage}</span>
            <Link
              href={`/caretaker/children/${child.id}/payments`}
              className="shrink-0 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-800"
            >
              View Payment History →
            </Link>
          </div>
        )}
        <form onSubmit={submitPayment} className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-semibold">Payment Record</label>
            <select
              value={paymentId}
              onChange={(e) => {
                setPaymentId(e.target.value);
                const p = payments.find((x) => x.id === e.target.value);
                setPaymentAmount(p ? p.balance : "");
              }}
              className="w-full rounded-xl border px-4 py-3"
            >
              <option value="">Select an outstanding payment</option>
              {payments
                .filter((p) => Number(p.balance) > 0)
                .map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.dueOn} — Balance {money(p.balance)}
                  </option>
                ))}
            </select>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold">Amount to Pay</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={paymentAmount}
              onChange={(e) => setPaymentAmount(e.target.value)}
              required
              className="w-full rounded-xl border px-4 py-3"
            />
          </div>
          <div className="border-t pt-5">
            <h3 className="font-bold">Credit Card Information</h3>
            <div className="mt-4 space-y-4">
              <input
                placeholder="Name on Card"
                value={card.name}
                onChange={(e) => setCard({ ...card, name: e.target.value })}
                required
                className="w-full rounded-xl border px-4 py-3"
              />
              <input
                placeholder="Card Number"
                type="text"
                inputMode="numeric"
                maxLength={16}
                value={card.number}
                onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "") })}
                style={{ WebkitTextSecurity: "disc" }}
                required
                className="w-full rounded-xl border px-4 py-3 font-mono"
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  placeholder="MM/YY"
                  maxLength={5}
                  value={card.expiration}
                  onChange={(e) => setCard({ ...card, expiration: e.target.value })}
                  required
                  className="rounded-xl border px-4 py-3"
                />
                <input
                  placeholder="Security Code"
                  type="password"
                  maxLength={3}
                  inputMode="numeric"
                  value={card.security}
                  onChange={(e) => setCard({ ...card, security: e.target.value.replace(/\D/g, "") })}
                  required
                  className="rounded-xl border px-4 py-3"
                />
              </div>
            </div>
          </div>
          <button className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800">
            Submit Payment
          </button>
        </form>
      </section>
    </main>
  );
}
