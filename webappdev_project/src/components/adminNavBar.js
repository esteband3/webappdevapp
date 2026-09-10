"use client";

import { useState } from "react";
import Link from "next/link";

export default function AdminNavbar() {
  const [usersOpen, setUsersOpen] = useState(false);
  const [requestsOpen, setRequestsOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  return (
    <nav className="bg-red-700 text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        {/* Logo / Application Name */}
        <Link
          href="/admin"
          className="flex items-center gap-3"
        >

          <div>
            <h1 className="font-bold">
              Smart Children
            </h1>

            <p className="text-xs text-red-100">
              Childcare Management System
            </p>
          </div>
        </Link>


        {/* Navigation */}
        <div className="flex items-center gap-2">

          {/* Home */}
          <Link
            href="/admin"
            className="rounded-lg px-4 py-2 font-medium transition hover:bg-red-800"
          >
            Home
          </Link>


          {/* Users Dropdown */}
          <div className="relative">

            <button
              onClick={() => {
                setUsersOpen(!usersOpen);
                setRequestsOpen(false);
                setAdminOpen(false);
              }}
              className="rounded-lg px-4 py-2 font-medium transition hover:bg-red-800"
            >
              Users {usersOpen ? "▲" : "▼"}
            </button>

            {usersOpen && (
              <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg bg-white py-2 text-sm shadow-lg">

                <Link
                  href="/admin/users/add"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setUsersOpen(false)}
                >
                  + Add User
                </Link>

                <Link
                  href="/admin/users/search"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setUsersOpen(false)}
                >
                  Search User
                </Link>

                <Link
                  href="/admin/users"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setUsersOpen(false)}
                >
                  View Users
                </Link>

              </div>
            )}

          </div>


          {/* Requests Dropdown */}
          <div className="relative">

            <button
              onClick={() => {
                setRequestsOpen(!requestsOpen);
                setUsersOpen(false);
                setAdminOpen(false);
              }}
              className="rounded-lg px-4 py-2 font-medium transition hover:bg-red-800"
            >
              Requests {requestsOpen ? "▲" : "▼"}
            </button>

            {requestsOpen && (
              <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg bg-white py-2 text-sm shadow-lg">

                <Link
                  href="/admin/requests"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setRequestsOpen(false)}
                >
                  Pending Requests
                </Link>

                <Link
                  href="/admin/requests/history"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setRequestsOpen(false)}
                >
                  Request History
                </Link>

              </div>
            )}

          </div>


          {/* Admin Dropdown */}
          <div className="relative">

            <button
              onClick={() => {
                setAdminOpen(!adminOpen);
                setUsersOpen(false);
                setRequestsOpen(false);
              }}
              className="rounded-lg px-4 py-2 font-medium transition hover:bg-red-800"
            >
              Admin {adminOpen ? "▲" : "▼"}
            </button>

            {adminOpen && (
              <div className="absolute right-0 z-10 mt-2 w-48 rounded-lg bg-white py-2 text-sm shadow-lg">

                <Link
                  href="/admin/profile"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setAdminOpen(false)}
                >
                  My Profile
                </Link>

                <Link
                  href="/login"
                  className="block px-4 py-3 text-slate-700 hover:bg-red-50 hover:text-red-700"
                  onClick={() => setAdminOpen(false)}
                >
                  Log Out
                </Link>

              </div>
            )}

          </div>

        </div>

      </div>
    </nav>
  );
}