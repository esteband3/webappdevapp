import Link from "next/link";
import { getStaffStats } from "../../models/children";
import { requireRole } from "../../lib/session";

export default async function StaffHome() {
  const user = await requireRole("staff");
  const stats = await getStaffStats();
  const cards = [
    ["Children", stats.children, "Enrolled children", "/staff/children"],
    ["Pending Requests", stats.requests, "Review caretaker requests", "/staff/requests"],
    ["Today's Attendance", stats.today, "Drop-offs and pick-ups recorded today", "/staff/attendance"],
  ];
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Welcome, {user.firstName}!</h1>
        <p className="mt-1 text-slate-500">Manage children, attendance, and requests.</p>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        {cards.map(([title, value, description, href]) => (
          <Link key={title} href={href} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-red-300">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
            <p className="mt-3 text-3xl font-bold text-slate-900">{value}</p>
            <p className="mt-2 text-sm text-slate-500">{description}</p>
          </Link>
        ))}
      </div>
      <p className="mt-10 text-sm text-slate-500">
        <Link href="/request-removal?as=staff" className="font-semibold text-red-700 hover:underline">Request Account Removal</Link>
      </p>
    </main>
  );
}
