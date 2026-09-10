"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminNavBar from "../../../components/adminNavBar";
import {
  getPendingRequests,
  approveAddRequest,
  rejectAddRequest,
  approveRemoveRequest,
  rejectRemoveRequest
} from "../../../utils/requestStorage";

export default function PendingRequestsPage() {
  const [requests, setRequests] = useState({ addRequests: [], removeRequests: [] });
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    setRequests(getPendingRequests());
  }, []);

  const handleApproveAdd = (id) => {
    const result = approveAddRequest(id);
    setRequests(result.pending || getPendingRequests());
    if (result.createdUser) {
      setFeedback({
        type: "success",
        message: `${result.createdUser.firstName} ${result.createdUser.lastName} was added to active directory with username: `,
        highlight: result.createdUser.username,
        link: "/admin/users",
        linkText: "View in Active Directory →"
      });
    }
  };

  const handleRejectAdd = (id) => {
    const updated = rejectAddRequest(id);
    setRequests(updated);
    setFeedback({
      type: "info",
      message: "Add user request rejected and logged to Request History.",
      link: "/admin/requests/history",
      linkText: "View History →"
    });
  };

  const handleApproveRemove = (id) => {
    const updated = approveRemoveRequest(id);
    setRequests(updated);
    setFeedback({
      type: "amber",
      message: "Removal approved. Account transferred to Archived Users.",
      link: "/admin/archive",
      linkText: "View Archive →"
    });
  };

  const handleRejectRemove = (id) => {
    const updated = rejectRemoveRequest(id);
    setRequests(updated);
    setFeedback({
      type: "info",
      message: "Removal request rejected; user remains active.",
      link: "/admin/users",
      linkText: "View Active Users →"
    });
  };

  const addCount = requests.addRequests.length;
  const removeCount = requests.removeRequests.length;
  const totalPending = addCount + removeCount;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header section */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Pending User Requests</h2>
            <p className="mt-1 text-sm text-slate-500">
              Review and manage user account additions and removal requests.
            </p>
          </div>

          <Link
            href="/admin/requests/history"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
          >
            📋 View Request History
          </Link>
        </div>

        {/* Action Feedback Banner */}
        {feedback && (
          <div
            className={`mb-8 rounded-2xl border p-5 shadow-sm flex items-center justify-between transition ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                : feedback.type === "amber"
                ? "border-amber-200 bg-amber-50 text-amber-950"
                : "border-blue-200 bg-blue-50 text-blue-950"
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xl">
                {feedback.type === "success" ? "✓" : feedback.type === "amber" ? "📦" : "ℹ️"}
              </span>
              <p className="text-sm font-medium">
                {feedback.message}
                {feedback.highlight && (
                  <span className="font-mono font-bold ml-1 px-2 py-0.5 rounded bg-white/80 border border-emerald-300">
                    {feedback.highlight}
                  </span>
                )}
              </p>
            </div>
            {feedback.link && (
              <Link
                href={feedback.link}
                className="rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                {feedback.linkText}
              </Link>
            )}
          </div>
        )}

        {/* Metrics Grid */}
        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Pending</span>
              <span className="rounded-full bg-slate-100 p-2 text-slate-600">⌛</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{totalPending}</p>
            <p className="mt-1 text-xs text-slate-500">Requests requiring administrator decision</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Waiting to be Added</span>
              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600">➕</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{addCount}</p>
            <p className="mt-1 text-xs text-slate-500">New user account applications</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Waiting to be Removed</span>
              <span className="rounded-full bg-red-50 p-2 text-red-600">➖</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-red-700">{removeCount}</p>
            <p className="mt-1 text-xs text-slate-500">Accounts pending removal to archive</p>
          </div>
        </div>

        {/* Two-Column Side-by-Side Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* LEFT SIDE: Users Waiting to be Added */}
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 font-bold text-sm">
                  +
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  Users Waiting to be Added
                </h3>
              </div>
              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                {addCount} Pending
              </span>
            </div>

            {addCount === 0 ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center">
                <span className="text-3xl">🎉</span>
                <p className="mt-2 font-bold text-slate-800">No pending add user requests</p>
                <p className="text-xs text-slate-500">All new user registrations have been processed.</p>
              </div>
            ) : (
              requests.addRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4 hover:border-emerald-200 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">
                        {req.firstName} {req.lastName}
                      </h4>
                      <span
                        className={`inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          req.userType === "Staff Member"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        Requested: {req.userType}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      Submitted {req.submittedAt}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl text-slate-700">
                    <div>
                      <span className="text-slate-400 block uppercase font-semibold text-[10px]">Email</span>
                      <span className="font-medium text-slate-900">{req.email}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block uppercase font-semibold text-[10px]">Phone</span>
                      <span className="font-medium text-slate-900">{req.phone}</span>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-400 block uppercase font-semibold text-[10px]">Address</span>
                      <span className="font-medium text-slate-900">
                        {req.street}, {req.city}, {req.state} {req.zipCode}
                      </span>
                    </div>
                    {req.notes && (
                      <div className="sm:col-span-2 pt-1 border-t border-slate-200/60 text-slate-600 italic">
                        "{req.notes}"
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => handleApproveAdd(req.id)}
                      className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 text-center"
                    >
                      ✓ Approve & Add User
                    </button>
                    <button
                      onClick={() => handleRejectAdd(req.id)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* RIGHT SIDE: Users Waiting to be Removed */}
          <div className="space-y-5">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100 text-red-800 font-bold text-sm">
                  -
                </span>
                <h3 className="text-xl font-bold text-slate-900">
                  Users Waiting to be Removed
                </h3>
              </div>
              <span className="rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold text-red-800">
                {removeCount} Pending
              </span>
            </div>

            {removeCount === 0 ? (
              <div className="rounded-2xl border border-slate-200/80 bg-white p-8 text-center">
                <span className="text-3xl">✨</span>
                <p className="mt-2 font-bold text-slate-800">No pending remove user requests</p>
                <p className="text-xs text-slate-500">No active accounts marked for removal.</p>
              </div>
            ) : (
              requests.removeRequests.map((req) => (
                <div
                  key={req.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4 hover:border-red-200 transition"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">
                        {req.firstName} {req.lastName}
                      </h4>
                      <span className="font-mono text-xs text-slate-500 block">
                        @{req.username}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400">
                      Requested {req.submittedAt}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs bg-slate-50 p-3.5 rounded-xl text-slate-700">
                    <div className="flex justify-between">
                      <span className="text-slate-400 uppercase font-semibold text-[10px]">User Role:</span>
                      <span className="font-medium text-slate-900">{req.userType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400 uppercase font-semibold text-[10px]">Email:</span>
                      <span className="font-medium text-slate-900">{req.email}</span>
                    </div>
                    <div className="pt-2 border-t border-slate-200/60">
                      <span className="text-slate-400 block uppercase font-semibold text-[10px]">Reason for Removal:</span>
                      <p className="mt-0.5 text-slate-800 font-medium">"{req.reason || "Account removal requested by administrator."}"</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-3 pt-2">
                    <button
                      onClick={() => handleApproveRemove(req.id)}
                      className="flex-1 rounded-xl bg-red-700 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-800 text-center"
                    >
                      ✓ Approve & Archive User
                    </button>
                    <button
                      onClick={() => handleRejectRemove(req.id)}
                      className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      ✕ Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
