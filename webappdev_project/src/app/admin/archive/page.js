"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminNavBar from "../../../components/adminNavBar";
import { getArchivedUsers, restoreUser } from "../../../utils/userStorage";

export default function ArchivePage() {
  const [archivedUsers, setArchivedUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [restoreNotice, setRestoreNotice] = useState("");

  useEffect(() => {
    setArchivedUsers(getArchivedUsers());
  }, []);

  const handleRestore = (id) => {
    const target = archivedUsers.find((u) => u.id === id);
    const { archivedUsers: updatedArchived } = restoreUser(id);
    setArchivedUsers(updatedArchived);
    if (target) {
      setRestoreNotice(`${target.firstName} ${target.lastName} has been restored to the active User Directory.`);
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
            <span className="rounded-full bg-amber-50 p-2 text-amber-600 text-sm">📦</span>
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
            <span className="absolute left-3.5 top-2.5 text-slate-400">🔍</span>
          </div>
        </div>

        {/* Archive Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {filteredArchived.length === 0 ? (
            <div className="p-12 text-center">
              <span className="text-4xl">📦</span>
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
                          onClick={() => handleRestore(user.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition shadow-sm"
                          title="Restore user to active directory"
                        >
                          🔄 Restore User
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
