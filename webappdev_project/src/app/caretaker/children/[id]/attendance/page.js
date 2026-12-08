import Link from "next/link";
import AttendanceTable from "../../../../../components/AttendanceTable";
import ChildNotFound from "../../../../../components/caretaker/ChildNotFound";
import { getMyChildAttendance } from "../../../../../lib/attendance";
import { getMyChild } from "../../../../../lib/children";

export default async function ChildAttendance({ params }) {
  const { id } = await params;
  const child = await getMyChild(id);
  if (!child) return <ChildNotFound />;
  const attendance = await getMyChildAttendance(id);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-7">
          <Link href={`/caretaker/children/${child.id}`} className="mb-5 inline-block text-sm font-semibold text-red-700">
            ← Back to Child Profile
          </Link>
          <h2 className="text-2xl font-bold">Attendance Records: {child.firstName} {child.lastName}</h2>
        </div>
        <AttendanceTable records={attendance} columns={["date", "time", "action", "caretaker"]} />
      </section>
    </main>
  );
}
