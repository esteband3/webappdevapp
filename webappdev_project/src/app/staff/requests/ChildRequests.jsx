"use client";

import { useState } from "react";
import {
  approveChildRemoval,
  approveChildRequest,
  rejectChildRemoval,
  rejectChildRequest,
} from "../../../controllers/staff";
import { formatSecondaryAddress } from "../../../utils/caretakerFormat";

const PER_PAGE = 5;
const FAILED = { error: "Something went wrong. Please try again." };
const fullName = (request) => `${request.firstName} ${request.lastName}`;

const KINDS = {
  add: {
    title: "Add Child Requests",
    badge: "ADD CHILD",
    dot: "bg-emerald-500",
    pill: "bg-emerald-100 text-emerald-800",
    placeholder: "Search add requests by child or caretaker name...",
    empty: "No pending add child requests.",
  },
  remove: {
    title: "Remove Child Requests",
    badge: "REMOVE CHILD",
    dot: "bg-red-500",
    pill: "bg-red-100 text-red-800",
    placeholder: "Search remove requests by child, caretaker, or reason...",
    empty: "No pending remove child requests.",
  },
};

function Field({ label, wide, children }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>
      <div className="mt-1 font-medium text-slate-800">{children}</div>
    </div>
  );
}

// One of the two queues, with its own search box and pages.
function Queue({ kind, requests, busy, onView, onApprove, onReject }) {
  const style = KINDS[kind];
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);

  const needle = term.trim().toLowerCase();
  const matches = requests.filter((r) =>
    [r.firstName, r.lastName, r.primaryFirstName, r.primaryLastName, r.primaryEmail, r.notes, r.reason]
      .some((value) => value?.toLowerCase().includes(needle))
  );
  const totalPages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
  const current = Math.min(page, totalPages);
  const visible = matches.slice((current - 1) * PER_PAGE, current * PER_PAGE);

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2">
          <span className={`h-3 w-3 rounded-full ${style.dot}`}></span>
          <h2 className="text-xl font-bold text-slate-900">{style.title}</h2>
        </div>
        <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${style.pill}`}>{requests.length} pending</span>
      </div>

      <input
        type="search"
        value={term}
        onChange={(e) => {
          setTerm(e.target.value);
          setPage(1);
        }}
        placeholder={style.placeholder}
        aria-label={style.placeholder}
        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
      />

      {visible.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          {needle ? `No requests matching "${term.trim()}".` : style.empty}
        </div>
      )}

      {visible.map((r) => (
        <div key={r.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${style.pill}`}>{style.badge}</span>
                <span className="text-xs text-slate-400">Submitted {r.submittedAt}</span>
              </div>
              <h3 className="mt-3 text-lg font-bold text-slate-900">{fullName(r)}</h3>
              <p className="text-xs text-slate-500">
                Requested by {r.primaryFirstName} {r.primaryLastName}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap justify-end gap-2">
              <button
                onClick={() => onView(r)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                View Details
              </button>
              <button
                onClick={() => onApprove(r)}
                disabled={busy}
                className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                Approve
              </button>
              <button
                onClick={() => onReject(r)}
                disabled={busy}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50 disabled:opacity-60"
              >
                Reject
              </button>
            </div>
          </div>
        </div>
      ))}

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-500">
            Showing {visible.length} of {matches.length} (Page {current} of {totalPages})
          </p>
          <div className="flex gap-1.5">
            <button
              onClick={() => setPage(current - 1)}
              disabled={current === 1}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Prev
            </button>
            <button
              onClick={() => setPage(current + 1)}
              disabled={current === totalPages}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChildRequests({ requests }) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [viewing, setViewing] = useState(null);

  // Runs a server action, then shows its error or the given confirmation.
  const review = async (action, request, message) => {
    setFeedback(null);
    setBusy(true);
    const result = await action(request.id).catch(() => FAILED);
    setBusy(false);
    setFeedback(result.error ? { error: result.error } : { message });
  };

  const approveAdd = (r) => {
    if (!window.confirm(`Admit ${fullName(r)} with ${r.primaryFirstName} ${r.primaryLastName} as primary caretaker?`)) return;
    review(approveChildRequest, r, `${fullName(r)} was admitted. ${r.primaryFirstName} ${r.primaryLastName} is the primary caretaker.`);
  };
  const approveRemove = (r) => {
    if (!window.confirm(`Are you sure you want to remove ${fullName(r)}? The child's record will be archived.`)) return;
    review(approveChildRemoval, r, `${fullName(r)} was removed. The record is kept in the archive.`);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Child Requests</h1>
        <p className="mt-1 text-slate-500">Review caretaker requests before adding or removing a child.</p>
      </div>

      {feedback?.message && (
        <div role="status" className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {feedback.message}
        </div>
      )}
      {feedback?.error && (
        <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
          {feedback.error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <Queue
          kind="add"
          requests={requests.addRequests}
          busy={busy}
          onView={(r) => setViewing({ kind: "add", request: r })}
          onApprove={approveAdd}
          onReject={(r) => review(rejectChildRequest, r, `The request to admit ${fullName(r)} was rejected.`)}
        />
        <Queue
          kind="remove"
          requests={requests.removeRequests}
          busy={busy}
          onView={(r) => setViewing({ kind: "remove", request: r })}
          onApprove={approveRemove}
          onReject={(r) => review(rejectChildRemoval, r, `The request to remove ${fullName(r)} was rejected. The child stays enrolled.`)}
        />
      </div>

      {viewing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={() => setViewing(null)}>
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Request details"
            className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="border-b border-slate-200 p-6">
              <p className={`text-xs font-bold ${viewing.kind === "add" ? "text-emerald-700" : "text-red-700"}`}>
                {KINDS[viewing.kind].badge} REQUEST
              </p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">{fullName(viewing.request)}</h2>
            </div>

            <div className="grid gap-4 p-6 text-sm sm:grid-cols-2">
              <Field label="Date of Birth">{viewing.request.dob}</Field>
              <Field label="Submitted">{viewing.request.submittedAt}</Field>
              <Field label="Primary Caretaker">
                {viewing.request.primaryFirstName} {viewing.request.primaryLastName}
              </Field>
              {viewing.kind === "add" ? (
                <>
                  <Field label="Caretaker Contact">
                    {viewing.request.primaryEmail}
                    <br />
                    {viewing.request.primaryPhone}
                  </Field>
                  <Field label="Other Caretakers" wide>
                    {viewing.request.otherCaretakers.length === 0 ? "None" : (
                      <ul className="space-y-2">
                        {viewing.request.otherCaretakers.map((c, i) => (
                          <li key={i} className="rounded-lg bg-slate-50 p-3">
                            <p>{c.firstName} {c.lastName}{c.relationship ? ` (${c.relationship})` : ""}</p>
                            <p className={`text-xs font-semibold ${c.registered ? "text-emerald-700" : "text-amber-700"}`}>
                              {c.registered
                                ? "Registered caretaker: will be linked to their account."
                                : "Not a registered caretaker. Check the spelling: approving creates a new person without a login."}
                            </p>
                            <p className="text-xs font-normal text-slate-500">{c.phone} · {c.email}</p>
                            <p className="text-xs font-normal text-slate-500">{formatSecondaryAddress(c)}</p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Field>
                  {viewing.request.notes && <Field label="Notes" wide>{viewing.request.notes}</Field>}
                </>
              ) : (
                <>
                  <Field label="Requested By">
                    {viewing.request.byPrimary ? "The primary caretaker" : "Someone who is not the primary caretaker"}
                  </Field>
                  <Field label="Reason for Removal" wide>{viewing.request.reason || "No reason provided."}</Field>
                </>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-200 p-4">
              <button
                onClick={() => setViewing(null)}
                className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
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
