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
            Welcome back, Admin! Manage users, caretakers, staff, and system requests.
          </p>
        </div>

        {/* User Statistics Cards */}
        <div className="mb-10 grid gap-6 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total Users</span>
              <span className="rounded-full bg-red-50 p-2 text-red-600 font-bold text-sm">👥</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-900">{totalUsers}</p>
            <p className="mt-1 text-xs text-slate-500">Active accounts in portal</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Caretakers</span>
              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600 font-bold text-sm">🏡</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-emerald-700">{caretakers}</p>
            <p className="mt-1 text-xs text-slate-500">Registered parents & guardians</p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Staff Members</span>
              <span className="rounded-full bg-blue-50 p-2 text-blue-600 font-bold text-sm">📋</span>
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
                📋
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