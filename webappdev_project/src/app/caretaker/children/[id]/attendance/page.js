"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ChildNotFound from "../../../../../components/caretaker/ChildNotFound";
import { getAuth } from "../../../../../utils/authStorage";
import { getChildForCaretaker, getAttendanceForChild } from "../../../../../utils/caretakerStorage";

export default function ChildAttendance() {
  const { id } = useParams();
  const [child] = useState(() => getChildForCaretaker(getAuth(), id));
  const [attendance] = useState(() => getAttendanceForChild(id));

  if (!child) return <ChildNotFound />;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-7">
          <Link href={`/caretaker/children/${child.id}`} className="mb-5 inline-block text-sm font-semibold text-red-700">
            ← Back to Child Profile
          </Link>
          <h2 className="text-2xl font-bold">Attendance Records: {child.firstName} {child.lastName}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Time</th>
                <th className="px-6 py-4">Activity</th>
                <th className="px-6 py-4">Caretaker</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {attendance.map((r) => (
                <tr key={r.id}>
                  <td className="px-6 py-4">{r.date}</td>
                  <td className="px-6 py-4">{r.time}</td>
                  <td className="px-6 py-4">{r.action}</td>
                  <td className="px-6 py-4">{r.caretaker}</td>
                </tr>
              ))}
              {attendance.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-slate-500">
                    No attendance records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
