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
              <span className="text-xl">📦</span>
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
              <span className="rounded-full bg-slate-100 p-2 text-slate-600">👥</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-slate-900">{totalUsers}</p>
            <p className="mt-1 text-xs text-slate-500">All registered system users</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Caretakers</span>
              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600">🏡</span>
            </div>
            <p className="mt-2 text-3xl font-bold text-emerald-700">{totalCaretakers}</p>
            <p className="mt-1 text-xs text-slate-500">Parents & primary guardians</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Staff Members</span>
              <span className="rounded-full bg-blue-50 p-2 text-blue-600">📋</span>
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
            <span className="absolute left-3.5 top-2.5 text-slate-400">🔍</span>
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
              <span className="text-4xl">🔍</span>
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
