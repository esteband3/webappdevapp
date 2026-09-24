"use client";

import { useState } from "react";
import { addPayment, getChildren, getPayments } from "../../../utils/staffStorage";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function Payments() {
  const [children] = useState(() => getChildren());
  const [payments, setPayments] = useState(() => getPayments());
  const [childId, setChildId] = useState("");
  const [form, setForm] = useState({ dueOn: "", amountDue: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const selected = children.find((c) => c.id === childId);
  const visible = childId ? payments.filter((p) => p.childId === childId) : [];

  const submit = (e) => {
    e.preventDefault(); setError(""); setMessage("");
    if (!selected || !form.dueOn || !form.amountDue || Number(form.amountDue) <= 0) {
      setError("Select a child and enter a valid payment amount and due date."); return;
    }
    addPayment({ childId, childName: `${selected.firstName} ${selected.lastName}`, primaryCaretaker: `${selected.primaryCaretaker.firstName} ${selected.primaryCaretaker.lastName}`, ...form });
    setPayments(getPayments());
    setForm({ dueOn: "", amountDue: "" });
    setMessage("Payment record created. Paid amount and paid date will be updated when the primary caretaker makes a payment.");
  };

  return <main className="min-h-screen bg-slate-50 px-6 py-10 text-slate-800">
      <div className="mx-auto max-w-7xl">
        <div className="mb-7"><h1 className="text-3xl font-bold text-slate-900">Payment Records</h1><p className="mt-1 text-slate-500">Select a child to view payment records or create a new payment amount record.</p></div>
        {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{message}</div>}
        {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</div>}
        <div className="grid gap-6 lg:grid-cols-5">
          <section className="rounded-2xl border bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-bold">Create Payment Record</h2><p className="mt-1 text-sm text-slate-500">Staff enters only the amount due and due date.</p>
            <form onSubmit={submit} className="mt-5 space-y-4">
              <div><label className="mb-2 block text-sm font-semibold">Child</label><select value={childId} onChange={(e) => setChildId(e.target.value)} className="w-full rounded-xl border px-4 py-3"><option value="">Select child</option>{children.map((c) => <option key={c.id} value={c.id}>{c.firstName} {c.lastName}</option>)}</select></div>
              <div><label className="mb-2 block text-sm font-semibold">Payment Amount</label><input type="number" min="0.01" step="0.01" value={form.amountDue} onChange={(e) => setForm({ ...form, amountDue: e.target.value })} className="w-full rounded-xl border px-4 py-3" /></div>
              <div><label className="mb-2 block text-sm font-semibold">Payment Due Date</label><input type="date" value={form.dueOn} onChange={(e) => setForm({ ...form, dueOn: e.target.value })} className="w-full rounded-xl border px-4 py-3" /></div>
              <div className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">Paid amount and paid date are not entered by staff. They are updated automatically when the caretaker makes the payment.</div>
              <button className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800">Add Payment Record</button>
            </form>
          </section>
          <section className="overflow-hidden rounded-2xl border bg-white shadow-sm lg:col-span-3">
            <div className="border-b p-6"><h2 className="text-lg font-bold">Selected Child&apos;s Payment Records</h2><p className="mt-1 text-sm text-slate-500">Choose a child before records are displayed.</p></div>
            {!childId ? <div className="p-10 text-center text-slate-500">Select a child to view payment records.</div> : <div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-5 py-4">Due Date</th><th className="px-5 py-4">Amount Due</th><th className="px-5 py-4">Paid Date</th><th className="px-5 py-4">Amount Paid</th><th className="px-5 py-4">Balance</th></tr></thead><tbody className="divide-y">{visible.map((p) => <tr key={p.id}><td className="px-5 py-4">{p.dueOn}</td><td className="px-5 py-4">{money(p.amountDue)}</td><td className="px-5 py-4">{p.paidOn || "Not paid"}</td><td className="px-5 py-4">{money(p.amountPaid)}</td><td className="px-5 py-4 font-semibold">{money(p.balance)}</td></tr>)}{visible.length === 0 && <tr><td colSpan="5" className="px-5 py-10 text-center text-slate-500">No payment records for this child.</td></tr>}</tbody></table></div>}
          </section>
        </div>
      </div>
    </main>;
}
