"use client";

import { useState } from "react";
import Link from "next/link";
import { getAuth } from "../../utils/authStorage";
import { getCaretakerProfile, getChildrenForCaretaker } from "../../utils/caretakerStorage";

export default function CaretakerHome() {
  const [auth] = useState(() => getAuth());
  const [children] = useState(() => getChildrenForCaretaker(auth));
  const [profile] = useState(() => getCaretakerProfile(auth));

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold text-red-700">Caretaker Portal</p>
        <h2 className="text-3xl font-bold text-slate-900">
          Welcome, {auth.firstName} {auth.lastName}
        </h2>
        <p className="mt-1 text-slate-500">Manage your children and account information as primary caretaker.</p>
      </div>
      <div className="grid gap-5 md:grid-cols-3">
        <Link
          href="/caretaker/children"
          className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
        >
          <p className="text-sm font-semibold text-slate-500">My Children</p>
          <p className="mt-2 text-3xl font-bold">{children.length}</p>
          <p className="mt-3 text-sm font-semibold text-red-700">Search and view profiles →</p>
        </Link>
        <Link
          href="/caretaker/children/add"
          className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
        >
          <p className="text-sm font-semibold text-slate-500">New Enrollment</p>
          <p className="mt-2 text-lg font-bold">Request to Add a Child</p>
          <p className="mt-3 text-sm font-semibold text-red-700">Submit a request →</p>
        </Link>
        <Link
          href="/caretaker/profile"
          className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
        >
          <p className="text-sm font-semibold text-slate-500">My Profile</p>
          <p className="mt-2 text-lg font-bold text-slate-900">{profile?.firstName} {profile?.lastName}</p>
          <p className="mt-3 text-sm font-semibold text-red-700">View caretaker profile →</p>
        </Link>
      </div>
    </main>
  );
}
