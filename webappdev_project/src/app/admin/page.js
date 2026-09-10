"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminNavBar from "../../components/adminNavBar";
import { getStoredUsers } from "../../utils/userStorage";

export default function AdminPage() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    setUsers(getStoredUsers());
  }, []);

  const totalUsers = users.length;
  const caretakers = users.filter((u) => u.userType === "Caretaker").length;
  const staff = users.filter((u) => u.userType === "Staff Member").length;

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      {/* Shared Administrator Navigation */}
      <AdminNavBar />

      {/* Dashboard Content */}
      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Welcome Section */}
        <div className="mb-10">
          <h2 className="text-3xl font-bold text-slate-900">
            Administrator Dashboard
          </h2>
          <p className="mt-1 text-slate-500">
            Welcome back, Admin!
          </p>
        </div>

        {/* User Statistics Cards */}
        <div className="mb-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Users</span>
              <span className="rounded-full bg-red-50 p-2 text-red-600 font-bold text-sm"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-people" viewBox="0 0 16 16">
                <path d="M15 14s1 0 1-1-1-4-5-4-5 3-5 4 1 1 1 1zm-7.978-1L7 12.996c.001-.264.167-1.03.76-1.72C8.312 10.629 9.282 10 11 10c1.717 0 2.687.63 3.24 1.276.593.69.758 1.457.76 1.72l-.008.002-.014.002zM11 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0M6.936 9.28a6 6 0 0 0-1.23-.247A7 7 0 0 0 5 9c-4 0-5 3-5 4q0 1 1 1h4.216A2.24 2.24 0 0 1 5 13c0-1.01.377-2.042 1.09-2.904.243-.294.526-.569.846-.816M4.92 10A5.5 5.5 0 0 0 4 13H1c0-.26.164-1.03.76-1.724.545-.636 1.492-1.256 3.16-1.275ZM1.5 5.5a3 3 0 1 1 6 0 3 3 0 0 1-6 0m3-2a2 2 0 1 0 0 4 2 2 0 0 0 0-4" />
              </svg></span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{totalUsers}</p>
            <p className="mt-1 text-xs text-slate-500">Active accounts in portal</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Caretakers</span>
              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600 font-bold text-sm"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-bluesky" viewBox="0 0 16 16">
                <path d="M3.468 1.948C5.303 3.325 7.276 6.118 8 7.616c.725-1.498 2.698-4.29 4.532-5.668C13.855.955 16 .186 16 2.632c0 .489-.28 4.105-.444 4.692-.572 2.04-2.653 2.561-4.504 2.246 3.236.551 4.06 2.375 2.281 4.2-3.376 3.464-4.852-.87-5.23-1.98-.07-.204-.103-.3-.103-.218 0-.081-.033.014-.102.218-.379 1.11-1.855 5.444-5.231 1.98-1.778-1.825-.955-3.65 2.28-4.2-1.85.315-3.932-.205-4.503-2.246C.28 6.737 0 3.12 0 2.632 0 .186 2.145.955 3.468 1.948" />
              </svg></span>
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-700">{caretakers}</p>
            <p className="mt-1 text-xs text-slate-500">Registered parents & guardians</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Staff Members</span>
              <span className="rounded-full bg-blue-50 p-2 text-blue-600 font-bold text-sm"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-file-person" viewBox="0 0 16 16"> <path d="M12 1a1 1 0 0 1 1 1v10.755S12 11 8 11s-5 1.755-5 1.755V2a1 1 0 0 1 1-1zM4 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z" /> <path d="M8 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6" /> </svg>
              </span>
            </div>
            <p className="mt-3 text-3xl font-bold text-blue-700">{staff}</p>
            <p className="mt-1 text-xs text-slate-500">Active center staff members</p>
          </div>
        </div>
        {/* Dashboard Options & Actions */}
        <h3 className="mb-5 text-xl font-bold text-slate-900">User Management</h3>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Add User Card */}
          <Link
            href="/admin/users/add"
            className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-red-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-700 font-bold text-xl transition group-hover:bg-red-700 group-hover:text-white">
                +
              </div>
              <span className="text-sm font-semibold text-red-700 group-hover:translate-x-1 transition-transform">
                Go to form →
              </span>
            </div>

            <h4 className="mt-5 text-lg font-bold text-slate-900">Add New User</h4>
            <p className="mt-1 text-sm text-slate-500">
              Register a new caretaker or staff member with auto-generated credentials.
            </p>
          </Link>

          {/* View Users Directory Card */}
          <Link
            href="/admin/users"
            className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-red-300 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-700 font-bold text-xl transition group-hover:bg-slate-800 group-hover:text-white">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-collection" viewBox="0 0 16 16">
                  <path d="M2.5 3.5a.5.5 0 0 1 0-1h11a.5.5 0 0 1 0 1zm2-2a.5.5 0 0 1 0-1h7a.5.5 0 0 1 0 1zM0 13a1.5 1.5 0 0 0 1.5 1.5h13A1.5 1.5 0 0 0 16 13V6a1.5 1.5 0 0 0-1.5-1.5h-13A1.5 1.5 0 0 0 0 6zm1.5.5A.5.5 0 0 1 1 13V6a.5.5 0 0 1 .5-.5h13a.5.5 0 0 1 .5.5v7a.5.5 0 0 1-.5.5z" />
                </svg>
              </div>
              <span className="text-sm font-semibold text-slate-700 group-hover:translate-x-1 transition-transform">
                View Directory →
              </span>
            </div>

            <h4 className="mt-5 text-lg font-bold text-slate-900">User Directory</h4>
            <p className="mt-1 text-sm text-slate-500">
              Browse, search, filter, and manage existing user accounts.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}