"use client";

import { useState } from "react";
import Link from "next/link";
import { requestAccountRemoval } from "../../controllers/account";

export default function RemovalRequestForm({ role, home, pending }) {
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(pending);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!window.confirm("Are you sure you want to request removal of your account?")) return;
    setError("");
    setBusy(true);
    const result = await requestAccountRemoval(role, reason).catch(() => ({ error: "Something went wrong. Please try again." }));
    setBusy(false);
    if (result.error) setError(result.error);
    else setSubmitted(true);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Request Account Removal</h1>
        {submitted ? (
          <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            Your removal request is waiting for an administrator to review it. You can keep using your account until then.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-2 space-y-5">
            <p className="text-sm text-slate-500">
              An administrator will review your request. Primary caretakers must have their children removed first.
            </p>
            {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
            <div>
              <label htmlFor="reason" className="mb-2 block text-sm font-semibold text-slate-700">Reason (optional)</label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={4}
                maxLength={500}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>
            <button disabled={busy} className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-60">
              {busy ? "Submitting..." : "Submit Request"}
            </button>
          </form>
        )}
        <Link href={home} className="mt-5 inline-block text-sm font-semibold text-slate-500 hover:text-slate-800">← Back</Link>
      </div>
    </main>
  );
}
