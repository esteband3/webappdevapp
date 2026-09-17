"use client";

import { useEffect, useState, useRef } from "react";
import {
  addPayment,
  getChildren,
  getPayments,
  updatePayment
} from "../../../utils/staffStorage";

const money = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function Payments() {
  const [children, setChildren] = useState([]);
  const [payments, setPayments] = useState([]);
  const [childId, setChildId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [message, setMessage] = useState("");

  const dropdownRef = useRef(null);

  const blank = { dueOn: "", amountDue: "", paidOn: "", amountPaid: "0" };
  const [form, setForm] = useState(blank);

  useEffect(() => {
    setChildren(getChildren());
    setPayments(getPayments());
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = children.find((c) => c.id === childId);

  const selectChild = (id) => {
    setChildId(id);
    const c = children.find((ch) => ch.id === id);
    setSearchQuery(c ? `${c.firstName} ${c.lastName}` : "");
    setIsDropdownOpen(false);
    setEditing(null);
    setForm(blank);
  };

  const clearSelection = () => {
    setChildId("");
    setSearchQuery("");
    setIsDropdownOpen(false);
    setEditing(null);
    setForm(blank);
  };

  const filteredChildren = children.filter((c) => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;
    const name = `${c.firstName} ${c.lastName}`.toLowerCase();
    return name.includes(term);
  });

  const submit = (e) => {
    e.preventDefault();
    setMessage("");
    if (
      !childId ||
      !form.dueOn ||
      form.amountDue === "" ||
      Number(form.amountDue) < 0 ||
      Number(form.amountPaid || 0) < 0
    ) {
      setMessage("Please complete all required payment fields with valid amounts.");
      return;
    }
    if (Number(form.amountPaid) > Number(form.amountDue)) {
      setMessage("Amount paid cannot be greater than amount due for this demo record.");
      return;
    }
    const base = {
      childId,
      childName: `${selected.firstName} ${selected.lastName}`,
      primaryCaretaker: `${selected.primaryCaretaker.firstName} ${selected.primaryCaretaker.lastName}`,
      ...form
    };
    if (editing) updatePayment(editing, form);
    else addPayment(base);

    setPayments(getPayments());
    setMessage(
      editing
        ? "Payment record updated successfully."
        : "Payment record added successfully."
    );
    setEditing(null);
    setForm(blank);
  };

  const startEdit = (p) => {
    setChildId(p.childId);
    const c = children.find((ch) => ch.id === p.childId);
    setSearchQuery(c ? `${c.firstName} ${c.lastName}` : p.childName || "");
    setEditing(p.id);
    setForm({
      dueOn: p.dueOn,
      amountDue: p.amountDue,
      paidOn: p.paidOn,
      amountPaid: p.amountPaid
    });
  };

  const visible = childId
    ? payments.filter((p) => p.childId === childId)
    : searchQuery.trim()
    ? payments.filter((p) =>
        p.childName.toLowerCase().includes(searchQuery.toLowerCase().trim())
      )
    : payments;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Payment Records</h1>
        <p className="mt-1 text-slate-500">
          View, add, and update payment records for a child.
        </p>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}

      {/* Searchable Child Selection */}
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="mb-2 block text-sm font-semibold text-slate-900">
          Select Child
        </label>
        <div className="relative max-w-md" ref={dropdownRef}>
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsDropdownOpen(true);
                if (selected && `${selected.firstName} ${selected.lastName}` !== e.target.value) {
                  setChildId("");
                }
              }}
              onFocus={() => setIsDropdownOpen(true)}
              placeholder="Type to search child by name..."
              className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
            {/* Search SVG Icon */}
            <span className="absolute left-3.5 text-slate-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </span>
            {searchQuery && (
              <button
                type="button"
                onClick={clearSelection}
                className="absolute right-3.5 text-slate-400 hover:text-slate-600"
                title="Clear selection"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                </svg>
              </button>
            )}
          </div>

          {/* Floating Filter Dropdown List */}
          {isDropdownOpen && (
            <div className="absolute z-20 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-2 shadow-lg animate-fadeIn">
              <button
                type="button"
                onClick={clearSelection}
                className={`w-full px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition hover:bg-slate-50 ${
                  !childId ? "bg-red-50 text-red-700" : "text-slate-500"
                }`}
              >
                All Children (Show All Records)
              </button>
              <div className="my-1 border-t border-slate-100" />
              {filteredChildren.length === 0 ? (
                <div className="px-4 py-3 text-xs text-slate-400">
                  No children match "{searchQuery}"
                </div>
              ) : (
                filteredChildren.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectChild(c.id)}
                    className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition hover:bg-slate-50 ${
                      childId === c.id ? "bg-red-50 font-bold text-red-700" : "text-slate-700"
                    }`}
                  >
                    <span>
                      {c.firstName} {c.lastName}
                    </span>
                    <span className="text-xs text-slate-400">
                      Primary: {c.primaryCaretaker?.firstName} {c.primaryCaretaker?.lastName}
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
          <div className="border-b px-6 py-5">
            <h2 className="text-lg font-bold text-slate-900">
              {childId && selected
                ? `${selected.firstName} ${selected.lastName} Payments`
                : "All Payment Records"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-4">Child</th>
                  <th className="px-5 py-4">Due</th>
                  <th className="px-5 py-4">Paid</th>
                  <th className="px-5 py-4">Balance</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="px-5 py-4">
                      <b>{p.childName}</b>
                      <div className="text-xs text-slate-500">
                        Primary: {p.primaryCaretaker}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      {money(p.amountDue)}
                      <div className="text-xs text-slate-500">{p.dueOn}</div>
                    </td>
                    <td className="px-5 py-4">
                      {money(p.amountPaid)}
                      <div className="text-xs text-slate-500">
                        {p.paidOn || "Not paid"}
                      </div>
                    </td>
                    <td className="px-5 py-4 font-semibold text-slate-900">
                      {money(p.balance)}
                    </td>
                    <td className="px-5 py-4">
                      <button
                        onClick={() => startEdit(p)}
                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
                {!visible.length && (
                  <tr>
                    <td colSpan="5" className="px-5 py-10 text-center text-slate-500">
                      No payment records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">
            {editing ? "Update Payment" : "Add Payment Record"}
          </h2>
          {!childId && (
            <p className="mt-2 text-sm text-slate-500">
              Select or search for a child above before adding a payment.
            </p>
          )}
          <form onSubmit={submit} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Due date
              </label>
              <input
                type="date"
                value={form.dueOn}
                onChange={(e) => setForm({ ...form, dueOn: e.target.value })}
                required
                disabled={!childId}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Amount due
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amountDue}
                onChange={(e) => setForm({ ...form, amountDue: e.target.value })}
                required
                disabled={!childId}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Paid on
              </label>
              <input
                type="date"
                value={form.paidOn}
                onChange={(e) => setForm({ ...form, paidOn: e.target.value })}
                disabled={!childId}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50 disabled:opacity-50"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Amount paid
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.amountPaid}
                onChange={(e) => setForm({ ...form, amountPaid: e.target.value })}
                required
                disabled={!childId}
                placeholder="0.00"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-slate-50 disabled:opacity-50"
              />
            </div>
            <button
              disabled={!childId}
              className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {editing ? "Save Update" : "Add Payment"}
            </button>
            {editing && (
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(blank);
                }}
                className="w-full rounded-xl border border-slate-300 py-3 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
