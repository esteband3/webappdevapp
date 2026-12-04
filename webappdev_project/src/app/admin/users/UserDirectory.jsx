"use client";

import { useState } from "react";
import Link from "next/link";
import AdminNavBar from "../../../components/adminNavBar";
import { archiveUser } from "../../../actions/admin";

const FAILED = { error: "Something went wrong. Please try again." };

export default function UserDirectory({ users }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRole, setSelectedRole] = useState("All");
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [archivedNotice, setArchivedNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Pagination
  const [selectedPage, setCurrentPage] = useState(1);
  const usersPerPage = 5;

  // Archive/remove a user
  const handleDelete = async (user) => {
    setError("");
    setArchivedNotice("");
    setBusy(true);
    const result = await archiveUser(user.id).catch(() => FAILED);
    setBusy(false);
    setDeleteConfirmId(null);

    if (result.error) {
      setError(result.error);
    } else {
      setArchivedNotice(`${user.firstName} ${user.lastName} was moved to the archive.`);
    }
  };

  // Search and filter users
  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    const cleanSearchDigits = searchTerm.replace(/\D/g, "");

    const matchesSearch =
      user.firstName?.toLowerCase().includes(term) ||
      user.lastName?.toLowerCase().includes(term) ||
      user.username?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.phone?.toLowerCase().includes(term) ||
      (cleanSearchDigits.length > 0 &&
        user.phone?.replace(/\D/g, "").includes(cleanSearchDigits));

    const matchesRole =
      selectedRole === "All" || user.userType === selectedRole;

    return matchesSearch && matchesRole;
  });

  // User statistics
  const totalUsers = users.length;

  const totalCaretakers = users.filter(
    (u) => u.userType === "Caretaker"
  ).length;

  const totalStaff = users.filter(
    (u) => u.userType === "Staff Member"
  ).length;

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredUsers.length / usersPerPage)
  );

  // Stay on a valid page when users are removed
  const currentPage = Math.min(selectedPage, totalPages);

  const startIndex = (currentPage - 1) * usersPerPage;

  const currentUsers = filteredUsers.slice(
    startIndex,
    startIndex + usersPerPage
  );

  // Go to a specific page
  const goToPage = (page) => {
    setCurrentPage(page);
  };

  // Go to previous page
  const goToPreviousPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  // Go to next page
  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Reset pagination when search changes
  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  };

  // Reset pagination when role changes
  const handleRoleChange = (event) => {
    setSelectedRole(event.target.value);
    setCurrentPage(1);
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              User Directory
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Manage caretakers and staff accounts across the platform.
            </p>
          </div>

          {/* Add New User */}
          <Link
            href="/admin/users/add"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
          >
            {/* Plus SVG */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4" />
            </svg>

            Add New User
          </Link>
        </div>

        {error && (
          <div role="alert" className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">
            {error}
          </div>
        )}

        {/* Archived Feedback Notice */}
        {archivedNotice && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-900 shadow-sm">
            <div className="flex items-center gap-3">

              {/* Archive Box SVG */}
              <span className="rounded-full bg-amber-100 p-2 text-amber-700">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M14.5 3a.5.5 0 0 1 .5.5v8.662a1 1 0 0 1-.629.928l-5.5 2.2a1 1 0 0 1-.742 0l-5.5-2.2A1 1 0 0 1 2 12.162V3.5a.5.5 0 0 1 .314-.464l5.5-2.2a.5.5 0 0 1 .372 0l5.5 2.2A.5.5 0 0 1 14.5 3M8 1.83 3.154 3.769 8 5.708l4.846-1.939zM3 4.5v7.162l4.5 1.8V6.3zm5.5 2v6.962l4.5-1.8V4.5z" />
                </svg>
              </span>

              <span className="text-sm font-medium">
                {archivedNotice}
              </span>
            </div>

            <Link
              href="/admin/archive"
              className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-amber-800"
            >
              View Archive

              {/* Right Arrow SVG */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="12"
                height="12"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path
                  fillRule="evenodd"
                  d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8"
                />
              </svg>
            </Link>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-3">

          {/* Total Registered */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Registered
              </span>

              <span className="rounded-full bg-red-50 p-2 text-red-600">

                {/* People SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1zm-7.978-1L7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002-.014.002zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6.936 9.28a6 6 0 0 0-1.23-.247A7 7 0 0 0 5 9c-4 0-5 3-5 4q0 1 1 1h4.216A2.24 2.24 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816M4.92 10A5.5 5.5 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275ZM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
                </svg>

              </span>
            </div>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalUsers}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              All registered system users
            </p>
          </div>

          {/* Caretakers */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Caretakers
              </span>

              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600">

                {/* Caretaker SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4m-1-.004c-.001-.246-.154-.986-.832-1.664C11.492 10.664 10.32 10 8 10c-2.32 0-3.492.664-4.168 1.332C3.154 12.01 3.001 12.75 3 12.996z" />
                </svg>

              </span>
            </div>

            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {totalCaretakers}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Parents & primary guardians
            </p>
          </div>

          {/* Staff Members */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Staff Members
              </span>

              <span className="rounded-full bg-blue-50 p-2 text-blue-600">

                {/* File Person SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M12 1a1 1 0 0 1 1 1v10.755S12 11 8 11s-5 1.755-5 1.755V2a1 1 0 0 1 1-1zM4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2zm4 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6" />
                </svg>

              </span>
            </div>

            <p className="mt-2 text-3xl font-bold text-blue-700">
              {totalStaff}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Administrators & facility staff
            </p>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">

          {/* Search */}
          <div className="relative flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Search by name, username, email, or phone number..."
              className="w-full rounded-xl border border-slate-300 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />

            {/* Search SVG */}
            <span className="absolute left-3.5 top-3 text-slate-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                viewBox="0 0 16 16"
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </span>
          </div>

          {/* Role Filter */}
          <div className="flex items-center gap-3">
            <label className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-slate-500">
              Filter Role:
            </label>

            <select
              value={selectedRole}
              onChange={handleRoleChange}
              className="cursor-pointer rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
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

              {/* Search SVG */}
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="22"
                  height="22"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                </svg>
              </div>

              <h3 className="mt-3 text-lg font-bold text-slate-800">
                No users found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                {searchTerm || selectedRole !== "All"
                  ? "Try adjusting your search criteria or role filter."
                  : "No users exist yet. Click 'Add New User' to create one."}
              </p>

              {(searchTerm || selectedRole !== "All") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedRole("All");
                    setCurrentPage(1);
                  }}
                  className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-700">

                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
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

                    {currentUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-slate-50/70"
                      >

                        {/* User */}
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">

                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-bold text-red-700">
                              {user.firstName?.charAt(0)}
                              {user.lastName?.charAt(0)}
                            </div>

                            <div>
                              <p className="font-semibold text-slate-900">
                                {user.firstName} {user.lastName}
                              </p>

                              <p className="text-xs text-slate-400">
                                Added {user.createdAt || "Recently"}
                              </p>
                            </div>

                          </div>
                        </td>

                        {/* Username */}
                        <td className="px-6 py-4 font-mono font-medium text-slate-800">
                          {user.username}
                        </td>

                        {/* Contact */}
                        <td className="px-6 py-4">
                          <p className="text-slate-900">
                            {user.email}
                          </p>

                          <p className="text-xs text-slate-500">
                            {user.phone}
                          </p>
                        </td>

                        {/* Location */}
                        <td className="px-6 py-4 text-slate-600">
                          {user.city ? `${user.city}, ${user.state} ${user.zipCode}` : "—"}
                        </td>

                        {/* Role */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                              user.userType === "Staff Member"
                                ? "bg-blue-100 text-blue-800"
                                : "bg-emerald-100 text-emerald-800"
                            }`}
                          >
                            {user.userType}
                          </span>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-right">

                          {deleteConfirmId === user.id ? (
                            <div className="flex items-center justify-end gap-2">

                              <span className="text-xs font-medium text-red-600">
                                Are you sure you want to remove {user.firstName} {user.lastName}?
                              </span>

                              <button
                                onClick={() => handleDelete(user)}
                                disabled={busy}
                                className="rounded-lg bg-red-700 px-2.5 py-1 text-xs font-bold text-white transition hover:bg-red-800"
                              >
                                Yes
                              </button>

                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="rounded-lg bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-300"
                              >
                                Cancel
                              </button>

                            </div>
                          ) : (
                            <div className="flex items-center justify-end gap-2">

                              <Link
                                href={`/admin/users/edit/${user.id}`}
                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900"
                                title="Edit User Profile"
                              >
                                Edit Profile
                              </Link>

                              <button
                                onClick={() => setDeleteConfirmId(user.id)}
                                className="rounded-lg bg-red-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-800"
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

              {/* Pagination */}
              <div className="flex flex-col gap-4 border-t border-slate-200 px-6 py-4 sm:flex-row sm:items-center sm:justify-between">

                {/* Showing count */}
                <p className="text-sm text-slate-500">
                  Show{" "}
                  <span className="font-semibold text-slate-800">
                    {currentUsers.length}
                  </span>{" "}
                  of{" "}
                  <span className="font-semibold text-slate-800">
                    {filteredUsers.length}
                  </span>{" "}
                  users
                </p>

                {/* Page controls */}
                <div className="flex items-center gap-2">

                  {/* Previous */}
                  <button
                    onClick={goToPreviousPage}
                    disabled={currentPage === 1}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      currentPage === 1
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {/* Left Chevron SVG */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                    >
                      <path
                        fillRule="evenodd"
                        d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0"
                      />
                    </svg>

                    Previous
                  </button>

                  {/* Page Numbers */}
                  <div className="flex items-center gap-1">

                    {Array.from(
                      { length: totalPages },
                      (_, index) => index + 1
                    ).map((page) => (
                      <button
                        key={page}
                        onClick={() => goToPage(page)}
                        className={`h-9 min-w-9 rounded-lg px-3 text-sm font-semibold transition ${
                          currentPage === page
                            ? "bg-red-700 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}

                  </div>

                  {/* Next */}
                  <button
                    onClick={goToNextPage}
                    disabled={currentPage === totalPages}
                    className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      currentPage === totalPages
                        ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    Next

                    {/* Right Chevron SVG */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="12"
                      height="12"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                    >
                      <path
                        fillRule="evenodd"
                        d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                      />
                    </svg>
                  </button>

                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}