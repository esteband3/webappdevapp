"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getChildren, getAttendance, getPayments } from "../../../../utils/staffStorage";

export default function ChildProfile() {
  const { id } = useParams();
  const [child, setChild] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [payments, setPayments] = useState([]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  useEffect(() => {
    setChild(getChildren().find((c) => c.id === id) || null);
    setAttendance(getAttendance());
    setPayments(getPayments());
  }, [id]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowPaymentModal(false);
      }
    };
    if (showPaymentModal) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showPaymentModal]);

  const childRecords = useMemo(() => {
    if (!child) return [];
    const fullName = `${child.firstName} ${child.lastName}`.toLowerCase();
    return attendance.filter(
      (r) => r.childId === id || (r.childName && r.childName.toLowerCase() === fullName)
    );
  }, [attendance, child, id]);

  const childPayments = useMemo(() => {
    if (!child) return [];
    const fullName = `${child.firstName} ${child.lastName}`.toLowerCase();
    return payments.filter(
      (p) => p.childId === id || (p.childName && p.childName.toLowerCase() === fullName)
    );
  }, [payments, child, id]);

  if (!child) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-slate-500">Child not found.</p>
          <Link
            href="/staff/children"
            className="mt-4 inline-block rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            ← Back to Children
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <Link href="/staff/children" className="text-sm font-semibold text-red-700 hover:underline">
        ← Back to Children
      </Link>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {/* Profile Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-xl font-bold text-red-700">
              {child.firstName[0]}
              {child.lastName[0]}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-900">
                {child.firstName} {child.lastName}
              </h1>
              <p className="text-slate-500">Child Profile</p>
            </div>
          </div>

          {/* Button to pull up payment records */}
          <div>
            <button
              onClick={() => setShowPaymentModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M4 10.781c.148 1.667 1.513 2.85 3.591 3.003V15h1.686v-1.216c1.97-.144 3.44-1.274 3.44-3.003 0-1.536-1.042-2.457-3.003-2.924l-.84-.199c-1.373-.326-1.808-.752-1.808-1.42 0-.752.617-1.3 1.705-1.3 1.135 0 1.745.544 1.83 1.37h1.696c-.156-1.637-1.492-2.709-3.526-2.857V2H7.604v1.208c-1.927.156-3.376 1.258-3.376 2.88 0 1.545 1.05 2.457 2.946 2.9l.867.207c1.393.326 1.876.786 1.876 1.488 0 .848-.718 1.38-1.848 1.38-1.23 0-1.884-.573-1.977-1.465z" />
              </svg>
              <span>View Payment Records</span>
              <span className="rounded-full bg-red-900/40 px-2 py-0.5 text-xs font-bold text-white">
                {childPayments.length}
              </span>
            </button>
          </div>
        </div>

        {/* Personal and Primary Caretaker Info */}
        <div className="mt-8 grid gap-6 sm:grid-cols-2">
          <section className="rounded-xl bg-slate-50 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Personal Information
            </h2>
            <p className="mt-3 text-slate-800">
              <b className="font-semibold text-slate-600">Date of birth:</b> {child.dob}
            </p>
          </section>
          <section className="rounded-xl bg-slate-50 p-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Primary Caretaker
            </h2>
            <p className="mt-3 font-medium text-slate-800">
              {child.primaryCaretaker?.firstName} {child.primaryCaretaker?.lastName}
            </p>
          </section>
        </div>

        {/* Other Caretakers */}
        <section className="mt-8">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Other Authorized Caretakers
          </h2>
          {child.otherCaretakers && child.otherCaretakers.length ? (
            <ul className="mt-3 space-y-2">
              {child.otherCaretakers.map((c, i) => (
                <li key={i} className="flex flex-col gap-1 rounded-xl bg-slate-50 p-3.5 text-slate-800 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="font-semibold text-slate-900">{c.firstName} {c.lastName}</span>
                    <div className="mt-1 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-500">
                      {c.email && <span>Email: {c.email}</span>}
                      {(c.address || c.street || c.city) && (
                        <span>
                          Address: {[c.address || c.street, [c.city, c.state].filter(Boolean).join(", ") + (c.zipCode ? ` ${c.zipCode}` : "")].filter(Boolean).join(", ")}
                        </span>
                      )}
                      {c.phone && <span>Phone: {c.phone}</span>}
                    </div>
                  </div>
                  <span className="self-start sm:self-auto rounded-md bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-600">
                    {c.relationship || "Authorized"}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No other caretakers recorded.</p>
          )}
        </section>

        {/* Quick Recent Attendance Summary */}
        <section className="mt-8 border-t border-slate-100 pt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Recent Attendance Summary
            </h2>
            <Link
              href="/staff/attendance"
              className="text-xs font-semibold text-red-700 hover:underline"
            >
              Manage Attendance →
            </Link>
          </div>

          {childRecords.length > 0 ? (
            <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Date</th>
                    <th className="px-4 py-2.5">Activity</th>
                    <th className="px-4 py-2.5">Time</th>
                    <th className="px-4 py-2.5">Caretaker</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {childRecords.slice(0, 3).map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="px-4 py-2.5 font-medium text-slate-700">{r.date}</td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${
                            r.action === "Drop-off"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {r.action}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-slate-600">{r.time}</td>
                      <td className="px-4 py-2.5 text-slate-600">{r.caretaker}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-sm text-slate-500">
              No attendance records logged yet for {child.firstName}.
            </div>
          )}
        </section>
      </div>

      {/* Payment Records Modal */}
      {showPaymentModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs animate-fadeIn"
          onClick={() => setShowPaymentModal(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-5">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-bold text-slate-900">Payment Records</h2>
                  <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-bold text-red-800">
                    {childPayments.length} {childPayments.length === 1 ? "record" : "records"}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Showing payment history for {child.firstName} {child.lastName}
                </p>
              </div>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                aria-label="Close modal"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Modal Body / Table */}
            <div className="flex-1 overflow-y-auto p-6">
              {childPayments.length > 0 ? (
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-4 py-3">Due Date</th>
                        <th className="px-4 py-3">Amount Due</th>
                        <th className="px-4 py-3">Amount Paid</th>
                        <th className="px-4 py-3">Date Paid</th>
                        <th className="px-4 py-3 font-semibold">Balance</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {childPayments.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/50">
                          <td className="px-4 py-3 font-medium text-slate-700">{p.dueOn}</td>
                          <td className="px-4 py-3 text-slate-900">${Number(p.amountDue).toFixed(2)}</td>
                          <td className="px-4 py-3 text-emerald-700">${Number(p.amountPaid || 0).toFixed(2)}</td>
                          <td className="px-4 py-3 text-slate-600">{p.paidOn || "Not paid"}</td>
                          <td className="px-4 py-3 font-bold text-slate-900">
                            ${Number(p.balance || 0).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50 p-10 text-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    className="text-slate-400"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M4 10.781c.148 1.667 1.513 2.85 3.591 3.003V15h1.686v-1.216c1.97-.144 3.44-1.274 3.44-3.003 0-1.536-1.042-2.457-3.003-2.924l-.84-.199c-1.373-.326-1.808-.752-1.808-1.42 0-.752.617-1.3 1.705-1.3 1.135 0 1.745.544 1.83 1.37h1.696c-.156-1.637-1.492-2.709-3.526-2.857V2H7.604v1.208c-1.927.156-3.376 1.258-3.376 2.88 0 1.545 1.05 2.457 2.946 2.9l.867.207c1.393.326 1.876.786 1.876 1.488 0 .848-.718 1.38-1.848 1.38-1.23 0-1.884-.573-1.977-1.465z" />
                  </svg>
                  <p className="mt-3 text-sm font-semibold text-slate-700">No Payment Records Found</p>
                  <p className="mt-1 text-xs text-slate-500">
                    No payment records have been logged for {child.firstName} yet.
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50 px-6 py-4">
              <Link
                href="/staff/payments"
                className="text-xs font-semibold text-red-700 hover:underline"
              >
                Go to Payment Management →
              </Link>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
