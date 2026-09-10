"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminNavBar from "../../../components/adminNavBar";
import { getStoredUsers, archiveUser } from "../../../utils/userStorage";

export default function UsersDirectoryPage() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [archivedNotice, setArchivedNotice] = useState("");

  useEffect(() => {
    setUsers(getStoredUsers());
  }, []);

  const handleDelete = (id) => {
    const target = users.find((u) => u.id === id);
    const { activeUsers } = archiveUser(id);
    setUsers(activeUsers);
    setDeleteConfirmId(null);
    if (target) {
      setArchivedNotice(`${target.firstName} ${target.lastName} was moved to the archive.`);
    }
  };

  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    const cleanSearchDigits = searchTerm.replace(/\D/g, "");

    const matchesSearch =
      user.firstName?.toLowerCase().includes(term) ||
      user.lastName?.toLowerCase().includes(term) ||
      user.username?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.phone?.toLowerCase().includes(term) ||
      (cleanSearchDigits.length > 0 && user.phone?.replace(/\D/g, "").includes(cleanSearchDigits));

    const matchesRole =
      selectedRole === "All" || user.userType === selectedRole;

    return matchesSearch && matchesRole;
  });

  const totalUsers = users.length;
  const totalCaretakers = users.filter((u) => u.userType === "Caretaker").length;
  const totalStaff = users.filter((u) => u.userType === "Staff Member").length;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Header section */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">User Directory</h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage caretakers and staff accounts across the platform.
            </p>
          </div>

          <Link
            href="/admin/users/add"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
          >
            <span className="text-lg">+</span> Add New User
          </Link>
        </div>

        {/* Archived Feedback Notice */}
        {archivedNotice && (
          <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-3">
              <span className="text-xl">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-box-seam" viewBox="0 0 16 16"> <path d="M8.186 1.113a.5.5 0 0 0-.372 0L1.846 3.5l2.404.961L10.404 2zm3.564 1.426L5.596 5 8 5.961 14.154 3.5zm3.25 1.7-6.5 2.6v7.922l6.5-2.6V4.24zM7.5 14.762V6.838L1 4.239v7.923zM7.443.184a1.5 1.5 0 0 1 1.114 0l7.129 2.852A.5.5 0 0 1 16 3.5v8.662a1 1 0 0 1-.629.928l-7.185 2.874a.5.5 0 0 1-.372 0L.63 13.09a1 1 0 0 1-.63-.928V3.5a.5.5 0 0 1 .314-.464z" /> </svg></span>
              <span className="text-sm font-medium">{archivedNotice}</span>
            </div>
            <Link
              href="/admin/archive"
              className="rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 transition"
            >
              View Archive →
            </Link>
          </div>
        )}

        {/* Stats Grid */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Registered</span>
              <span className="rounded-full bg-slate-100 p-2 text-slate-600"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-people" viewBox="0 0 16 16">
                <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1zm-7.978-1L7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002-.014.002zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6.936 9.28a6 6 0 0 0-1.23-.247A7 7 0 0 0 5 9c-4 0-5 3-5 4q0 1 1 1h4.216A2.24 2.24 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816M4.92 10A5.5 5.5 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275ZM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
              </svg></span>
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{totalUsers}</p>
            <p className="mt-1 text-xs text-slate-500">All registered system users</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Caretakers</span>
              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-bluesky" viewBox="0 0 16 16">
                <path d="M3.468 1.948C5.303 3.325 7.276 6.118 8 7.616c.725-1.498 2.698-4.29 4.532-5.668C13.855.955 16 .186 16 2.632c0 .489-.28 4.105-.444 4.692-.572 2.04-2.653 2.561-4.504 2.246 3.236.551 4.06 2.375 2.281 4.2-3.376 3.464-4.852-.87-5.23-1.98-.07-.204-.103-.3-.103-.218 0-.081-.033.014-.102.218-.379 1.11-1.855 5.444-5.231 1.98-1.778-1.825-.955-3.65 2.28-4.2-1.85.315-3.932-.205-4.503-2.246C.28 6.737 0 3.12 0 2.632 0 .186 2.145.955 3.468 1.948" />
              </svg></span>
            </div>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{totalCaretakers}</p>
            <p className="mt-1 text-xs text-slate-500">Parents & primary guardians</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Staff Members</span>
              <span className="rounded-full bg-blue-50 p-2 text-blue-600"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-file-person" viewBox="0 0 16 16"> <path d="M12 1a1 1 0 0 1 1 1v10.755S12 11 8 11s-5 1.755-5 1.755V2a1 1 0 0 1 1-1zM4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z" /> <path d="M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6" /> </svg>
              </span>
            </div>
            <p className="mt-2 text-3xl font-bold text-blue-700">{totalStaff}</p>
            <p className="mt-1 text-xs text-slate-500">Administrators & facility staff</p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, username, email, or phone number..."
              className="w-full rounded-xl border border-slate-300 pl-10 pr-4 py-2.5 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
            <span className="absolute left-3.5 top-2.5 text-slate-400"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-search" viewBox="0 0 16 16"> <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" /> </svg>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500 whitespace-nowrap">
              Filter Role:
            </label>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 cursor-pointer"
            >
              <option value="All">All Roles</option>
              <option value="Caretaker">Caretaker</option>
              <option value="Staff Member">Staff Member</option>
            </select>
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
          {filteredUsers.length === 0 ? (
            <div className="p-12 text-center">
              <span className="text-4xl"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-search" viewBox="0 0 16 16"> <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" /> </svg>
              </span>
              <h3 className="mt-3 text-lg font-bold text-slate-800">No users found</h3>
              <p className="mt-1 text-sm text-slate-500">
                {searchTerm || selectedRole !== "All"
                  ? "Try adjusting your search criteria or role filter."
                  : "No users exist yet. Click '+ Add New User' to create one."}
              </p>
              {(searchTerm || selectedRole !== "All") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedRole("All");
                  }}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
                >
                  Clear Filters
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
                    <th className="px-6 py-4">Location</th>
                    <th className="px-6 py-4">Role</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50/70 transition">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-700 font-bold text-sm">
                            {user.firstName?.charAt(0)}{user.lastName?.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-slate-400">Added {user.createdAt || "Recently"}</p>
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

                      <td className="px-6 py-4 text-slate-600">
                        {user.city}, {user.state} {user.zipCode}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${user.userType === "Staff Member"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-emerald-100 text-emerald-800"
                            }`}
                        >
                          {user.userType}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        {deleteConfirmId === user.id ? (
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs font-medium text-red-600">Remove user?</span>
                            <button
                              onClick={() => handleDelete(user.id)}
                              className="rounded-lg px-2.5 py-1 text-xs font-bold bg-red-700 text-white hover:bg-red-800 transition"
                            >
                              Yes
                            </button>
                            <button
                              onClick={() => setDeleteConfirmId(null)}
                              className="rounded-lg px-2.5 py-1 text-xs font-medium bg-slate-200 text-slate-700 hover:bg-slate-300 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center justify-end gap-2">
                            <Link
                              href={`/admin/users/edit/${user.id}`}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition"
                              title="Edit User Profile"
                            >
                              Edit Profile
                            </Link>
                            <button
                              onClick={() => setDeleteConfirmId(user.id)}
                              className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-red-800 shadow-sm"
                              title="Remove user"
                            >
                              Remove User
                            </button>
                          </div>
                        )}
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
