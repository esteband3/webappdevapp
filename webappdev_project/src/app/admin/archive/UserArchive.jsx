"use client";

import { useState } from "react";
import Link from "next/link";
import AdminNavBar from "../../../components/adminNavBar";
import { restoreUser } from "../../../actions/admin";

const FAILED = { error: "Something went wrong. Please try again." };

export default function UserArchive({ archivedUsers }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [restoreNotice, setRestoreNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleRestore = async (user) => {
    setError("");
    setRestoreNotice("");
    setBusy(true);
    const result = await restoreUser(user.id).catch(() => FAILED);
    setBusy(false);
    if (result.error) {
      setError(result.error);
    } else {
      setRestoreNotice(`${user.firstName} ${user.lastName} has been restored to the active User Directory.`);
    }
  };

  const filteredArchived = archivedUsers.filter((user) => {
    const term = searchTerm.toLowerCase();
    const cleanSearchDigits = searchTerm.replace(/\D/g, "");

    return (
      user.firstName?.toLowerCase().includes(term) ||
      user.lastName?.toLowerCase().includes(term) ||
      user.username?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.phone?.toLowerCase().includes(term) ||
      (cleanSearchDigits.length > 0 && user.phone?.replace(/\D/g, "").includes(cleanSearchDigits))
    );
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header section */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Archived Users</h2>
            <p className="mt-1 text-sm text-slate-500">
              Accounts removed from active status. You can restore users back to the active directory anytime.
            </p>
          </div>

          <Link
            href="/admin/users"
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
          >
            ← Back to Active Users
          </Link>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        {/* Restore Notification Banner */}
        {restoreNotice && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-600 text-white font-bold text-xs">✓</span>
              <span className="text-sm font-medium">{restoreNotice}</span>
            </div>
            <Link
              href="/admin/users"
              className="rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition"
            >
              View Active Directory →
            </Link>
          </div>
        )}

        {/* Stats Card */}
        <div className="mb-8 max-w-sm rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Archived Accounts</span>
            <span className="rounded-full bg-amber-50 p-2 text-amber-600 text-sm">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-box-seam" viewBox="0 0 16 16"> <path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2zm3.564 1.426L5.596 5 8 5.961 14.154 3.5zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.838L1 4.239v7.923zM7.443.184a1.5 1.5 0 0 1 1.114 0l7.129 2.852A.5.5 0 0 1 16 3.5v8.662a1 1 0 0 1-.629.928l-7.185 2.874a.5.5 0 0 1-.372 0L.63 13.09a1 1 0 0 1-.63-.928V3.5a.5.5 0 0 1 .314-.464z" /> </svg></span>
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{archivedUsers.length}</p>
          <p className="mt-1 text-xs text-slate-500">Preserved accounts stored in archive</p>
        </div>

        {/* Search Bar */}
        <div className="mb-6 bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search archive by name, username, email, or phone number..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
            <span className="absolute left-3.5 top-2.5 text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-search" viewBox="0 0 16 16"> <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" /> </svg>
            </span>
          </div>
        </div>

        {/* Archive Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {filteredArchived.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <span className="inline-flex items-center justify-center text-slate-500">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" className="bi bi-box-seam" viewBox="0 0 16 16"> <path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2zm3.564 1.426L5.596 5 8 5.961 14.154 3.5zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.838L1 4.239v7.923zM7.443.184a1.5 1.5 0 0 1 1.114 0l7.129 2.852A.5.5 0 0 1 16 3.5v8.662a1 1 0 0 1-.629.928l-7.185 2.874a.5.5 0 0 1-.372 0L.63 13.09a1 1 0 0 1-.63-.928V3.5a.5.5 0 0 1 .314-.464z" /> </svg></span>
              <h3 className="mt-3 text-lg font-bold text-slate-800">
                {archivedUsers.length === 0 ? "Archive is empty" : "No matching archived users"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                {archivedUsers.length === 0
                  ? "When users are removed from the active directory, they will be preserved here."
                  : "Try searching with a different name, username, email, or phone number."}
              </p>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
                >
                  Clear Search Filter
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-700">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4">User</th>
                    <th className="px-6 py-4">Username</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Original Role</th>
                    <th className="px-6 py-4">Archived Date</th>
                    <th className="px-6 py-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredArchived.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/70 transition opacity-90">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700 font-bold text-sm">
                            {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {user.firstName} {user.lastName}
                            </p>
                            <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 uppercase tracking-wider">
                              Archived
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 font-mono font-medium text-slate-800">
                        {user.username}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-slate-900">{user.email}</p>
                        <p className="text-xs text-slate-500">{user.phone}</p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-block rounded-full px-3 py-1 text-xs font-semibold bg-slate-100 text-slate-700">
                          {user.userType}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-xs text-slate-500">
                        {user.archivedAt || "Recently"}
                      </td>

                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleRestore(user)}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition shadow-sm"
                          title="Restore user to active directory"
                        >
                          Restore User
                        </button>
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
