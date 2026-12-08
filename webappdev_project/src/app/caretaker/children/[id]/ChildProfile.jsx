"use client";

import { useState } from "react";
import Link from "next/link";
import StatusMessage from "../../../../components/caretaker/StatusMessage";
import { requestChildRemoval } from "../../../../actions/caretaker";

// `child` belongs to the signed-in caretaker; the server has already checked.
export default function ChildProfile({ child, primaryName }) {
  const [showRemove, setShowRemove] = useState(false);
  const [removeReason, setRemoveReason] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submitRemoveChild = async () => {
    setBusy(true);
    const result = await requestChildRemoval(child.id, removeReason).catch(() => ({ error: "Something went wrong. Please try again." }));
    setBusy(false);
    setShowRemove(false);
    setRemoveReason("");
    setError(result.error || "");
    setMessage(result.error ? "" : `Removal request for ${child.firstName} ${child.lastName} submitted for staff review.`);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <StatusMessage message={message} error={error} />
      <section>
        <Link href="/caretaker/children" className="mb-5 inline-block text-sm font-semibold text-red-700">
          ← Back to My Children
        </Link>
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold text-red-700">Child Profile</p>
              <h2 className="text-3xl font-bold">
                {child.firstName} {child.lastName}
              </h2>
              <p className="mt-1 text-slate-500">Date of birth: {child.dob}</p>
            </div>
            {child.pendingRemoval ? (
              <span className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800">
                Removal request waiting for staff review
              </span>
            ) : (
              <button
                onClick={() => setShowRemove(true)}
                className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Request Child Removal
              </button>
            )}
          </div>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Link
              href="/caretaker/profile"
              className="rounded-xl bg-slate-50 p-5 transition hover:bg-slate-100"
            >
              <p className="text-xs font-semibold uppercase text-slate-400">Primary Caretaker</p>
              <p className="mt-2 font-bold text-slate-900">{primaryName}</p>
              <p className="mt-1 text-xs text-red-700 font-medium">View My Profile →</p>
            </Link>
            <div className="rounded-xl bg-slate-50 p-5">
              <p className="text-xs font-semibold uppercase text-slate-400">Secondary Caretakers</p>
              <p className="mt-2 font-bold text-slate-900">{child.otherCaretakers} associated</p>
            </div>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-4">
            <Link
              href={`/caretaker/children/${child.id}/caretakers`}
              className="rounded-xl border p-4 text-center text-sm font-semibold hover:bg-slate-50"
            >
              Manage Caretakers
            </Link>
            <Link
              href={`/caretaker/children/${child.id}/attendance`}
              className="rounded-xl border p-4 text-center text-sm font-semibold hover:bg-slate-50"
            >
              Attendance
            </Link>
            <Link
              href={`/caretaker/children/${child.id}/payments`}
              className="rounded-xl border p-4 text-center text-sm font-semibold hover:bg-slate-50"
            >
              Payment History
            </Link>
            <Link
              href={`/caretaker/children/${child.id}/payments/add`}
              className="rounded-xl bg-red-700 p-4 text-center text-sm font-semibold text-white hover:bg-red-800"
            >
              Make Payment
            </Link>
          </div>
        </div>
      </section>

      {showRemove && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6">
          <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
            <h2 className="text-xl font-bold">Request Child Removal</h2>
            <p className="mt-2 text-sm text-slate-500">
              Are you sure you want to request removal of {child.firstName} {child.lastName}? The record will be archived after staff approval.
            </p>
            <label htmlFor="remove-reason" className="mt-5 block text-sm font-semibold">Reason</label>
            <textarea
              id="remove-reason"
              value={removeReason}
              onChange={(e) => setRemoveReason(e.target.value)}
              rows={4}
              maxLength={500}
              className="mt-2 w-full rounded-xl border px-4 py-3"
              placeholder="Reason for removal"
            />
            <div className="mt-5 flex justify-end gap-3">
              <button onClick={() => setShowRemove(false)} className="rounded-xl border px-4 py-2 font-semibold">
                Cancel
              </button>
              <button
                onClick={submitRemoveChild}
                disabled={busy || !removeReason.trim()}
                className="rounded-xl bg-red-700 px-4 py-2 font-semibold text-white disabled:opacity-50"
              >
                Confirm Request
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
