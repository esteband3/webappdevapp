"use client";

import { useState } from "react";
import Link from "next/link";
import { getAuth } from "../../../utils/authStorage";
import { getChildrenForCaretaker } from "../../../utils/caretakerStorage";

export default function CaretakerChildren() {
  const [children] = useState(() => getChildrenForCaretaker(getAuth()));
  const [search, setSearch] = useState("");

  const filteredChildren = children.filter((child) =>
    `${child.firstName || ""} ${child.lastName || ""}`
      .toLowerCase()
      .includes(search.toLowerCase().trim())
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-slate-900">My Children</h2>
        <p className="mt-1 text-slate-500">Only children for whom you are the primary caretaker are shown.</p>
      </div>
      <div className="mb-5">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by child's first or last name..."
          className="w-full max-w-xl rounded-xl border border-slate-300 bg-white px-4 py-3"
        />
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filteredChildren.map((child) => (
          <Link
            key={child.id}
            href={`/caretaker/children/${child.id}`}
            className="rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-red-300"
          >
            <p className="text-xl font-bold text-slate-900">
              {child.firstName} {child.lastName}
            </p>
            <p className="mt-2 text-sm text-slate-500">DOB: {child.dob}</p>
            <p className="mt-4 text-sm font-semibold text-red-700">View child profile →</p>
          </Link>
        ))}
        {filteredChildren.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">
            No children found.
          </div>
        )}
      </div>
    </main>
  );
}
