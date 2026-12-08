"use client";

import { useState } from "react";
import { addPayment, updatePayment } from "../../../controllers/staff";
import { money } from "../../../utils/caretakerFormat";

const INPUT = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm";
const SMALL_INPUT = "w-24 rounded-lg border border-slate-300 px-2 py-1.5 text-sm";
const FAILED = { error: "Something went wrong. Please try again." };
const EMPTY = { dueOn: "", amountDue: "", paidOn: "", amountPaid: "" };
const paidText = (record) => (Number(record.amountPaid) > 0 ? `, ${money(record.amountPaid)} paid on ${record.paidOn}` : "");

export default function PaymentRecords({ child, payments }) {
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState(null); // { id, dueOn, amountDue, paidOn, amountPaid }
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const childName = `${child.firstName} ${child.lastName}`;
  const primary = `${child.primaryCaretaker.firstName} ${child.primaryCaretaker.lastName}`;

  const run = async (action, message, done) => {
    setFeedback(null);
    setBusy(true);
    const result = await action().catch(() => FAILED);
    setBusy(false);
    setFeedback(result.error ? { error: result.error } : { message });
    if (!result.error) done();
  };

  const handleAdd = (event) => {
    event.preventDefault();
    run(
      () => addPayment({ childId: child.id, ...form }),
      `Payment record added for ${childName}: ${money(form.amountDue)} due on ${form.dueOn}${paidText(form)}.`,
      () => setForm(EMPTY)
    );
  };

  const handleUpdate = (event) => {
    event.preventDefault();
    run(
      () => updatePayment(editing.id, editing),
      `Payment record updated: ${money(editing.amountDue)} due on ${editing.dueOn}${paidText(editing)}.`,
      () => setEditing(null)
    );
  };

  return (
    <>
      {feedback?.message && (
        <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{feedback.message}</div>
      )}
      {feedback?.error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{feedback.error}</div>
      )}

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold">Add Payment Record</h2>
          {child.removedOn ? (
            <p className="mt-3 text-sm text-slate-500">{childName} was removed on {child.removedOn}, so no new payment records can be added.</p>
          ) : (
            <form onSubmit={handleAdd} className="mt-5 space-y-4">
              <div>
                <label htmlFor="bill-amount" className="mb-2 block text-sm font-semibold">Amount Due</label>
                <input id="bill-amount" inputMode="decimal" placeholder="0.00" value={form.amountDue} onChange={(e) => setForm({ ...form, amountDue: e.target.value })} required className={INPUT} />
              </div>
              <div>
                <label htmlFor="bill-due" className="mb-2 block text-sm font-semibold">Due On</label>
                <input id="bill-due" type="date" value={form.dueOn} onChange={(e) => setForm({ ...form, dueOn: e.target.value })} required className={INPUT} />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="bill-paid" className="mb-2 block text-sm font-semibold">Amount Paid (optional)</label>
                  <input id="bill-paid" inputMode="decimal" placeholder="0.00" value={form.amountPaid} onChange={(e) => setForm({ ...form, amountPaid: e.target.value })} className={INPUT} />
                </div>
                <div>
                  <label htmlFor="bill-paid-on" className="mb-2 block text-sm font-semibold">Paid On (optional)</label>
                  <input id="bill-paid-on" type="date" value={form.paidOn} onChange={(e) => setForm({ ...form, paidOn: e.target.value })} className={INPUT} />
                </div>
              </div>
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-500">
                Leave the amount paid and paid date empty for a new bill. They are filled in when {primary} pays by credit card,
                or you can enter a payment that was already made.
              </p>
              <button disabled={busy} className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-60">
                Add Payment Record
              </button>
            </form>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border bg-white shadow-sm lg:col-span-3">
          <div className="border-b p-6">
            <h2 className="text-lg font-bold">{childName}</h2>
            <p className="mt-1 text-sm text-slate-500">
              Primary caretaker: {primary} · {payments.length} record{payments.length === 1 ? "" : "s"} · Balance to be paid:{" "}
              <strong className="text-slate-900">{money(payments.at(-1)?.balance ?? 0)}</strong>
            </p>
          </div>
          <form onSubmit={handleUpdate} className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Due On</th>
                  <th className="px-5 py-3">Amount Due</th>
                  <th className="px-5 py-3">Paid On</th>
                  <th className="px-5 py-3">Amount Paid</th>
                  <th className="px-5 py-3">Balance</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {payments.map((p) =>
                  editing?.id === p.id ? (
                    <tr key={p.id} className="bg-red-50/40">
                      <td className="px-5 py-3">
                        <input type="date" aria-label="Due on" value={editing.dueOn} onChange={(e) => setEditing({ ...editing, dueOn: e.target.value })} required className={SMALL_INPUT + " w-40"} />
                      </td>
                      <td className="px-5 py-3">
                        <input inputMode="decimal" aria-label="Amount due" value={editing.amountDue} onChange={(e) => setEditing({ ...editing, amountDue: e.target.value })} required className={SMALL_INPUT} />
                      </td>
                      <td className="px-5 py-3">
                        <input type="date" aria-label="Paid on" value={editing.paidOn} onChange={(e) => setEditing({ ...editing, paidOn: e.target.value })} className={SMALL_INPUT + " w-40"} />
                      </td>
                      <td className="px-5 py-3">
                        <input inputMode="decimal" aria-label="Amount paid" value={editing.amountPaid} onChange={(e) => setEditing({ ...editing, amountPaid: e.target.value })} className={SMALL_INPUT} />
                      </td>
                      <td className="px-5 py-3 font-semibold">{money(p.balance)}</td>
                      <td className="whitespace-nowrap px-5 py-3 text-right">
                        {/* The keys keep React from turning the Update button into this submit button
                            in the middle of a click, which would save the row before anything was changed. */}
                        <button key="save" type="submit" disabled={busy} className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-60">Save</button>
                        <button key="cancel" type="button" onClick={() => setEditing(null)} className="ml-2 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold hover:bg-slate-50">Cancel</button>
                      </td>
                    </tr>
                  ) : (
                    <tr key={p.id}>
                      <td className="px-5 py-3">{p.dueOn}</td>
                      <td className="px-5 py-3">{money(p.amountDue)}</td>
                      <td className="px-5 py-3">{p.paidOn || "Not paid"}</td>
                      <td className="px-5 py-3">{money(p.amountPaid)}</td>
                      <td className="px-5 py-3 font-semibold">{money(p.balance)}</td>
                      <td className="px-5 py-3 text-right">
                        <button
                          key="edit"
                          type="button"
                          onClick={() => {
                            setFeedback(null);
                            setEditing({ id: p.id, dueOn: p.dueOn, amountDue: p.amountDue, paidOn: p.paidOn ?? "", amountPaid: Number(p.amountPaid) > 0 ? p.amountPaid : "" });
                          }}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  )
                )}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-5 py-10 text-center text-slate-500">No payment records for this child.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </form>
        </section>
      </div>
    </>
  );
}
