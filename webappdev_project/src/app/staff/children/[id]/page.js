import Link from "next/link";
import AttendanceTable from "../../../../components/AttendanceTable";
import { getAttendanceForChild } from "../../../../lib/attendance";
import PaymentTable from "../../../../components/PaymentTable";
import { getChild } from "../../../../lib/children";
import { getPaymentsForChild } from "../../../../lib/payments";

const HEADING = "text-xs font-bold uppercase tracking-wider text-slate-500";

export default async function ChildProfilePage({ params }) {
  const { id } = await params;
  const child = await getChild(id);

  if (!child) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-10">
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
          <p className="text-slate-500">Child not found.</p>
          <Link href="/staff/children" className="mt-4 inline-block rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">
            ← Back to Children
          </Link>
        </div>
      </main>
    );
  }

  const { primaryCaretaker } = child;
  const [attendance, payments] = await Promise.all([getAttendanceForChild(id), getPaymentsForChild(id)]);
  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <Link href="/staff/children" className="mb-5 inline-block text-sm font-semibold text-red-700">← Back to Children</Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <p className="text-sm font-semibold text-red-700">Child Profile</p>
        <h1 className="text-3xl font-bold text-slate-900">
          {child.firstName} {child.lastName}
          {child.removedOn && <span className="ml-3 rounded-md bg-amber-100 px-2.5 py-1 align-middle text-xs font-semibold text-amber-800">Removed {child.removedOn}</span>}
        </h1>
        <p className="mt-1 text-slate-500">Date of birth: {child.dob} · Admitted: {child.admittedOn}</p>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <section className="rounded-xl bg-slate-50 p-5">
            <h2 className={HEADING}>Primary Caretaker</h2>
            <p className="mt-2 font-bold text-slate-900">{primaryCaretaker.firstName} {primaryCaretaker.lastName}</p>
            <p className="mt-1 text-sm text-slate-600">{primaryCaretaker.phone}</p>
            <p className="text-sm text-slate-600">{primaryCaretaker.email}</p>
          </section>
          <section className="rounded-xl bg-slate-50 p-5">
            <h2 className={HEADING}>Other Caretakers</h2>
            {child.otherCaretakers.length === 0 ? (
              <p className="mt-2 text-sm text-slate-500">None.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {child.otherCaretakers.map((person) => (
                  <li key={person.id} className="text-sm">
                    <span className="font-bold text-slate-900">{person.firstName} {person.lastName}</span>
                    {person.relationship && <span className="text-slate-500"> ({person.relationship})</span>}
                    <span className="text-slate-600"> · {person.phone}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-xs text-slate-500">Only the people listed here may drop off or pick up this child.</p>
          </section>
        </div>
      </div>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Attendance</h2>
            <p className="mt-1 text-sm text-slate-500">
              {attendance.length > 10 ? `Latest 10 of ${attendance.length} records` : `${attendance.length} record${attendance.length === 1 ? "" : "s"}`}
            </p>
          </div>
          {attendance.length > 10 && (
            <Link href={`/staff/attendance?child=${child.id}#history`} className="text-sm font-semibold text-red-700 hover:underline">
              View full history →
            </Link>
          )}
        </div>
        <AttendanceTable records={attendance.slice(0, 10)} columns={["date", "time", "action", "caretaker"]} />
      </section>

      <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b p-6">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Payment Records</h2>
            <p className="mt-1 text-sm text-slate-500">{payments.length} record{payments.length === 1 ? "" : "s"}</p>
          </div>
          <Link href={`/staff/payments?child=${child.id}`} className="text-sm font-semibold text-red-700 hover:underline">
            Add or update records →
          </Link>
        </div>
        <PaymentTable payments={payments} />
      </section>
    </main>
  );
}
