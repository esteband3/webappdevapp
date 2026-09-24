"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { clearAuth, getAuth } from "../../utils/authStorage";
import {
  getChildrenForCaretaker,
  submitChildAddRequest,
  submitChildRemoveRequest,
  addSecondaryCaretaker,
  removeSecondaryCaretaker,
  getAttendanceForChild,
  getPaymentsForChild,
  makePayment,
} from "../../utils/caretakerStorage";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

export default function CaretakerHome() {
  const router = useRouter();
  const [auth] = useState(() => getAuth());
  const [children, setChildren] = useState(() => { const current = getAuth(); return current?.role === "caretaker" ? getChildrenForCaretaker(current) : []; });
  const [activeTab, setActiveTab] = useState("home");
  const [selectedChild, setSelectedChild] = useState(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null);
  const [secondary, setSecondary] = useState({ firstName: "", lastName: "", relationship: "", email: "", phone: "" });
  const [addChild, setAddChild] = useState({ firstName: "", lastName: "", dob: "", notes: "" });
  const [removeReason, setRemoveReason] = useState("");
  const [paymentId, setPaymentId] = useState("");
  const [paymentAmount, setPaymentAmount] = useState("");
  const [card, setCard] = useState({ name: "", number: "", expiration: "", security: "" });
  const [paymentMessage, setPaymentMessage] = useState("");

  const refresh = () => {
    if (auth) setChildren(getChildrenForCaretaker(auth));
  };

  const filteredChildren = useMemo(() => children.filter((child) => child?.id && `${child.firstName || ""} ${child.lastName || ""}`.toLowerCase().includes(search.toLowerCase().trim())), [children, search]);

  const selectChild = (child, tab = "child") => {
    setSelectedChild(child);
    setActiveTab(tab);
    setMessage("");
    setError("");
    setPaymentMessage("");
  };

  const submitAddChild = (event) => {
    event.preventDefault();
    setError("");
    if (!addChild.firstName || !addChild.lastName || !addChild.dob) {
      setError("Please complete the child's first name, last name, and date of birth.");
      return;
    }
    submitChildAddRequest({ ...addChild, primaryFirstName: auth.firstName, primaryLastName: auth.lastName, primaryEmail: auth.email });
    setMessage("Child admission request submitted. A staff member will review the request.");
    setAddChild({ firstName: "", lastName: "", dob: "", notes: "" });
  };

  const submitRemoveChild = () => {
    if (!selectedChild || !removeReason.trim()) return;
    submitChildRemoveRequest(selectedChild, removeReason);
    setModal(null);
    setRemoveReason("");
    setMessage("Child removal request submitted for staff review.");
  };

  const submitSecondary = (event) => {
    event.preventDefault();
    if (!selectedChild || !secondary.firstName || !secondary.lastName || !secondary.relationship) {
      setError("Please complete the required secondary caretaker fields.");
      return;
    }
    addSecondaryCaretaker(selectedChild?.id, secondary);
    refresh();
    const updated = getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id);
    setSelectedChild(updated);
    setSecondary({ firstName: "", lastName: "", relationship: "", email: "", phone: "" });
    setMessage("Secondary caretaker added successfully.");
  };

  const submitPayment = (event) => {
    event.preventDefault();
    setPaymentMessage("");
    const payment = getPaymentsForChild(selectedChild?.id).find((p) => p?.id === paymentId);
    const amount = Number(paymentAmount);
    const digits = card.number.replace(/\D/g, "");
    if (!payment || !amount || amount <= 0 || amount > Number(payment.balance) || !card.name || digits.length !== 16 || !/^\d{2}\/\d{2}$/.test(card.expiration) || card.security.replace(/\D/g, "").length !== 3) {
      setPaymentMessage("Please enter valid payment and credit card information. The card number must contain 16 digits.");
      return;
    }
    makePayment(paymentId, amount);
    setPaymentMessage("Payment submitted successfully. The payment record has been updated.");
    setPaymentId("");
    setPaymentAmount("");
    setCard({ name: "", number: "", expiration: "", security: "" });
  };

  if (!auth) return <main className="min-h-screen bg-slate-50 p-10 text-center">Loading...</main>;

  const attendance = selectedChild?.id ? getAttendanceForChild(selectedChild.id) : [];
  const payments = selectedChild?.id ? getPaymentsForChild(selectedChild.id) : [];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <nav className="bg-red-700 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div><h1 className="font-bold">Smart Children</h1><p className="text-xs text-red-100">Caretaker Portal</p></div>
          <div className="flex flex-wrap items-center gap-1">
            <button onClick={() => setActiveTab("home")} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800">Home</button>
            <button onClick={() => { setActiveTab("children"); setSelectedChild(null); }} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800">My Children</button>
            <button onClick={() => setActiveTab("add-child")} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800">Request Child</button>
            <span className="mx-2 hidden text-sm text-red-200 md:inline">{auth.name}</span>
            <button onClick={() => { clearAuth(); router.push("/login"); }} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800">Log Out</button>
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-6 py-10">
        {message && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{message}</div>}
        {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{error}</div>}

        {activeTab === "home" && (
          <>
            <div className="mb-8"><p className="text-sm font-semibold text-red-700">Caretaker Account</p><h2 className="text-3xl font-bold text-slate-900">Welcome, {auth.firstName} {auth.lastName}</h2><p className="mt-1 text-slate-500">Manage your child as the primary caretaker.</p></div>
            <div className="grid gap-5 md:grid-cols-3">
              <button onClick={() => setActiveTab("children")} className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm hover:border-red-300"><p className="text-sm text-slate-500">My Children</p><p className="mt-2 text-3xl font-bold">{children.length}</p><p className="mt-3 text-sm font-semibold text-red-700">Search and view profiles →</p></button>
              <button onClick={() => setActiveTab("add-child")} className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm hover:border-red-300"><p className="text-sm text-slate-500">New Enrollment</p><p className="mt-2 text-lg font-bold">Request to Add a Child</p><p className="mt-3 text-sm font-semibold text-red-700">Submit a request →</p></button>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><p className="text-sm text-slate-500">Account</p><p className="mt-2 font-bold">{auth.username}</p><p className="mt-1 text-sm text-slate-500">{auth.email}</p></div>
            </div>
          </>
        )}

        {activeTab === "add-child" && (
          <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900">Request to Add a Child</h2><p className="mt-1 text-sm text-slate-500">The request will be reviewed and accepted by a staff member.</p>
            <form onSubmit={submitAddChild} className="mt-6 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2"><div><label className="mb-2 block text-sm font-semibold">First Name</label><input value={addChild.firstName} onChange={(e) => setAddChild({ ...addChild, firstName: e.target.value })} required className="w-full rounded-xl border px-4 py-3" /></div><div><label className="mb-2 block text-sm font-semibold">Last Name</label><input value={addChild.lastName} onChange={(e) => setAddChild({ ...addChild, lastName: e.target.value })} required className="w-full rounded-xl border px-4 py-3" /></div></div>
              <div><label className="mb-2 block text-sm font-semibold">Date of Birth</label><input type="date" value={addChild.dob} onChange={(e) => setAddChild({ ...addChild, dob: e.target.value })} required className="w-full rounded-xl border px-4 py-3" /></div>
              <div><label className="mb-2 block text-sm font-semibold">Notes (optional)</label><textarea value={addChild.notes} onChange={(e) => setAddChild({ ...addChild, notes: e.target.value })} rows={4} className="w-full rounded-xl border px-4 py-3" placeholder="Additional enrollment information" /></div>
              <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Primary caretaker: <strong>{auth.firstName} {auth.lastName}</strong></div>
              <button className="rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">Submit Child Request</button>
            </form>
          </section>
        )}

        {activeTab === "children" && (
          <section>
            <div className="mb-6"><h2 className="text-3xl font-bold text-slate-900">My Children</h2><p className="mt-1 text-slate-500">Only children for whom you are the primary caretaker are shown.</p></div>
            <div className="mb-5"><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by child's first or last name..." className="w-full max-w-xl rounded-xl border border-slate-300 bg-white px-4 py-3" /></div>
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredChildren.map((child) => <button key={child.id} onClick={() => selectChild(child)} className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm hover:border-red-300"><p className="text-xl font-bold text-slate-900">{child.firstName} {child.lastName}</p><p className="mt-2 text-sm text-slate-500">DOB: {child.dob}</p><p className="mt-4 text-sm font-semibold text-red-700">View child profile →</p></button>)}
              {filteredChildren.length === 0 && <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">No children found.</div>}
            </div>
          </section>
        )}

        {selectedChild && activeTab === "child" && (
          <section>
            <button onClick={() => setActiveTab("children")} className="mb-5 text-sm font-semibold text-red-700">← Back to My Children</button>
            <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
              <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-semibold text-red-700">Child Profile</p><h2 className="text-3xl font-bold">{selectedChild.firstName} {selectedChild.lastName}</h2><p className="mt-1 text-slate-500">Date of birth: {selectedChild.dob}</p></div><button onClick={() => setModal("remove")} className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Request Child Removal</button></div>
              <div className="mt-6 grid gap-5 md:grid-cols-2"><div className="rounded-xl bg-slate-50 p-5"><p className="text-xs font-semibold uppercase text-slate-400">Primary Caretaker</p><p className="mt-2 font-bold">{auth.firstName} {auth.lastName}</p></div><div className="rounded-xl bg-slate-50 p-5"><p className="text-xs font-semibold uppercase text-slate-400">Secondary Caretakers</p><p className="mt-2">{selectedChild.otherCaretakers?.length || 0} associated</p></div></div>
              <div className="mt-6 grid gap-3 sm:grid-cols-4"><button onClick={() => setActiveTab("secondary")} className="rounded-xl border p-4 text-sm font-semibold hover:bg-slate-50">Manage Caretakers</button><button onClick={() => setActiveTab("attendance")} className="rounded-xl border p-4 text-sm font-semibold hover:bg-slate-50">Attendance</button><button onClick={() => setActiveTab("payments")} className="rounded-xl border p-4 text-sm font-semibold hover:bg-slate-50">Payment History</button><button onClick={() => setActiveTab("make-payment")} className="rounded-xl bg-red-700 p-4 text-sm font-semibold text-white hover:bg-red-800">Make Payment</button></div>
            </div>
          </section>
        )}

        {selectedChild && activeTab === "secondary" && (
          <section className="grid gap-6 lg:grid-cols-2"><div className="rounded-2xl border bg-white p-7 shadow-sm"><button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">← Back to Child Profile</button><h2 className="text-2xl font-bold">Secondary Caretakers</h2><div className="mt-5 space-y-3">{(selectedChild.otherCaretakers || []).map((person, index) => <div key={`${person.firstName}-${index}`} className="flex items-center justify-between rounded-xl border p-4"><div><p className="font-bold">{person.firstName} {person.lastName}</p><p className="text-sm text-slate-500">{person.relationship}</p><p className="text-xs text-slate-400">{person.email || "No email provided"}</p></div><button onClick={() => { removeSecondaryCaretaker(selectedChild?.id, index); refresh(); setSelectedChild(getChildrenForCaretaker(auth).find((c) => c?.id === selectedChild?.id) || null); setMessage("Secondary caretaker removed."); }} className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700">Remove</button></div>)}{(!selectedChild.otherCaretakers || selectedChild.otherCaretakers.length === 0) && <p className="text-sm text-slate-500">No secondary caretakers have been added.</p>}</div></div><form onSubmit={submitSecondary} className="rounded-2xl border bg-white p-7 shadow-sm"><h2 className="text-2xl font-bold">Add Secondary Caretaker</h2><p className="mt-1 text-sm text-slate-500">Secondary caretakers can be managed after the child has been admitted.</p><div className="mt-5 grid gap-4 sm:grid-cols-2"><input placeholder="First Name" required value={secondary.firstName} onChange={(e) => setSecondary({ ...secondary, firstName: e.target.value })} className="rounded-xl border px-4 py-3" /><input placeholder="Last Name" required value={secondary.lastName} onChange={(e) => setSecondary({ ...secondary, lastName: e.target.value })} className="rounded-xl border px-4 py-3" /><input placeholder="Relationship" required value={secondary.relationship} onChange={(e) => setSecondary({ ...secondary, relationship: e.target.value })} className="rounded-xl border px-4 py-3" /><input placeholder="Email (optional)" type="email" value={secondary.email} onChange={(e) => setSecondary({ ...secondary, email: e.target.value })} className="rounded-xl border px-4 py-3" /><input placeholder="Phone (optional)" value={secondary.phone} onChange={(e) => setSecondary({ ...secondary, phone: e.target.value })} className="rounded-xl border px-4 py-3 sm:col-span-2" /></div><button className="mt-5 rounded-xl bg-red-700 px-5 py-3 font-semibold text-white">Add Caretaker</button></form></section>
        )}

        {selectedChild && activeTab === "attendance" && <section className="rounded-2xl border bg-white shadow-sm"><div className="border-b p-7"><button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">← Back to Child Profile</button><h2 className="text-2xl font-bold">Attendance Records: {selectedChild.firstName} {selectedChild.lastName}</h2></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Time</th><th className="px-6 py-4">Activity</th><th className="px-6 py-4">Caretaker</th></tr></thead><tbody className="divide-y">{attendance.map((r) => <tr key={r.id}><td className="px-6 py-4">{r.date}</td><td className="px-6 py-4">{r.time}</td><td className="px-6 py-4">{r.action}</td><td className="px-6 py-4">{r.caretaker}</td></tr>)}{attendance.length === 0 && <tr><td colSpan="4" className="px-6 py-10 text-center text-slate-500">No attendance records found.</td></tr>}</tbody></table></div></section>}

        {selectedChild && activeTab === "payments" && <section className="rounded-2xl border bg-white shadow-sm"><div className="border-b p-7"><button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">← Back to Child Profile</button><h2 className="text-2xl font-bold">Payment History: {selectedChild.firstName} {selectedChild.lastName}</h2></div><div className="overflow-x-auto"><table className="w-full text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-6 py-4">Due Date</th><th className="px-6 py-4">Amount Due</th><th className="px-6 py-4">Paid Date</th><th className="px-6 py-4">Amount Paid</th><th className="px-6 py-4">Balance</th></tr></thead><tbody className="divide-y">{payments.map((p) => <tr key={p.id}><td className="px-6 py-4">{p.dueOn}</td><td className="px-6 py-4">{money(p.amountDue)}</td><td className="px-6 py-4">{p.paidOn || "Not paid"}</td><td className="px-6 py-4">{money(p.amountPaid)}</td><td className="px-6 py-4 font-semibold">{money(p.balance)}</td></tr>)}</tbody></table></div></section>}

        {selectedChild && activeTab === "make-payment" && <section className="max-w-2xl rounded-2xl border bg-white p-7 shadow-sm"><button onClick={() => setActiveTab("child")} className="mb-5 text-sm font-semibold text-red-700">← Back to Child Profile</button><h2 className="text-2xl font-bold">Make a Payment</h2><p className="mt-1 text-sm text-slate-500">Payments are available only for children for whom you are the primary caretaker.</p>{paymentMessage && <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{paymentMessage}</div>}<form onSubmit={submitPayment} className="mt-6 space-y-5"><div><label className="mb-2 block text-sm font-semibold">Payment Record</label><select value={paymentId} onChange={(e) => { setPaymentId(e.target.value); const p = payments.find((x) => x.id === e.target.value); setPaymentAmount(p ? p.balance : ""); }} className="w-full rounded-xl border px-4 py-3"><option value="">Select an outstanding payment</option>{payments.filter((p) => Number(p.balance) > 0).map((p) => <option key={p.id} value={p.id}>{p.dueOn} — Balance {money(p.balance)}</option>)}</select></div><div><label className="mb-2 block text-sm font-semibold">Amount to Pay</label><input type="number" min="0.01" step="0.01" value={paymentAmount} onChange={(e) => setPaymentAmount(e.target.value)} required className="w-full rounded-xl border px-4 py-3" /></div><div className="border-t pt-5"><h3 className="font-bold">Credit Card Information</h3><div className="mt-4 space-y-4"><input placeholder="Name on Card" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} required className="w-full rounded-xl border px-4 py-3" /><input placeholder="Card Number" type="password" inputMode="numeric" maxLength={16} value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value.replace(/\D/g, "") })} required className="w-full rounded-xl border px-4 py-3" /><div className="grid gap-4 sm:grid-cols-2"><input placeholder="MM/YY" maxLength={5} value={card.expiration} onChange={(e) => setCard({ ...card, expiration: e.target.value })} required className="rounded-xl border px-4 py-3" /><input placeholder="Security Code" type="password" maxLength={3} inputMode="numeric" value={card.security} onChange={(e) => setCard({ ...card, security: e.target.value.replace(/\D/g, "") })} required className="rounded-xl border px-4 py-3" /></div></div></div><button className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800">Submit Payment</button></form></section>}
      </div>

      {modal === "remove" && selectedChild && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6"><div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl"><h2 className="text-xl font-bold">Request Child Removal</h2><p className="mt-2 text-sm text-slate-500">Are you sure you want to request removal of {selectedChild.firstName} {selectedChild.lastName}? The record will be archived after staff approval.</p><label className="mt-5 block text-sm font-semibold">Reason</label><textarea value={removeReason} onChange={(e) => setRemoveReason(e.target.value)} rows={4} className="mt-2 w-full rounded-xl border px-4 py-3" placeholder="Reason for removal" /><div className="mt-5 flex justify-end gap-3"><button onClick={() => setModal(null)} className="rounded-xl border px-4 py-2 font-semibold">Cancel</button><button onClick={submitRemoveChild} disabled={!removeReason.trim()} className="rounded-xl bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50">Confirm Request</button></div></div></div>}
    </main>
  );
}
