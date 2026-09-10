"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminNavBar from "../../../../components/adminNavBar";
import { getRequestHistory } from "../../../../utils/requestStorage";

export default function RequestHistoryPage() {
  const [history, setHistory] = useState([]);
  const [filterAction, setFilterAction] = useState("All");

  useEffect(() => {
    setHistory(getRequestHistory());
  }, []);

  const filteredHistory = history.filter((item) => {
    if (filterAction === "All") return true;
    return item.action === filterAction;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header section */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Request History</h2>
            <p className="mt-1 text-sm text-slate-500">
              Audit log of approved and rejected user addition and removal requests.
            </p>
          </div>

          <Link
            href="/admin/requests"
            className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800"
          >
            ← View Pending Requests
          </Link>
        </div>

        {/* Filter Controls */}
        <div className="mb-6 flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Total Logged Decisions: <span className="text-slate-900 font-bold">{history.length}</span>
          </span>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Decision Filter:
            </label>
            <select
              value={filterAction}
              onChange={(e) => setFilterAction(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm text-slate-800 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 cursor-pointer"
            >
              <option value="All">All Decisions</option>
              <option value="Approved">Approved Only</option>
              <option value="Rejected">Rejected Only</option>
            </select>
          </div>
        </div>

        {/* History Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {filteredHistory.length === 0 ? (
            <div className="p-12 text-center">
              <span className="text-4xl">📜</span>
              <h3 className="mt-3 text-lg font-bold text-slate-800">No request history found</h3>
              <p className="mt-1 text-sm text-slate-500">
                {history.length === 0
                  ? "When pending requests are approved or rejected, decision records will appear here."
                  : "No decisions match your current filter."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">Request Type</th>
                    <th className="px-6 py-4">User Name</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4">Decision</th>
                    <th className="px-6 py-4">Processed Date</th>
                    <th className="px-6 py-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredHistory.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-bold ${
                            item.type === "ADD"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {item.type === "ADD" ? "➕ Add User" : "➖ Remove User"}
                        </span>
                      </td>

                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {item.userName}
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {item.role}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-md px-2.5 py-1 text-xs font-bold ${
                            item.action === "Approved"
                              ? "bg-green-100 text-green-800"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {item.action === "Approved" ? "✓ Approved" : "✕ Rejected"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {item.processedAt}
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-600">
                        {item.details}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
