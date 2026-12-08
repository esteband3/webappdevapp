import AttendanceTable from "../../../views/AttendanceTable";
import { getAttendanceByDay, getAttendanceForChild, getEnrolledChildren } from "../../../models/attendance";
import { getChild } from "../../../models/children";
import { parseDate } from "../../../lib/validation";
import ChildPicker from "../../../views/ChildPicker";
import RecordAttendanceForm from "./RecordAttendanceForm";

const INPUT = "rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100";
const BUTTON = "rounded-xl bg-red-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-800";

export default async function AttendancePage({ searchParams }) {
  const params = await searchParams;
  const today = new Date().toLocaleDateString("en-CA");
  const day = parseDate(params.day) ? params.day : today;
  const childId = typeof params.child === "string" ? params.child : "";

  const [childOptions, dayRecords, child, childRecords] = await Promise.all([
    getEnrolledChildren(),
    getAttendanceByDay(day),
    childId ? getChild(childId) : null,
    childId ? getAttendanceForChild(childId) : [],
  ]);

  // A removed child can still be looked up, so it is added to the list when it is the one on show.
  const pickerOptions = child?.removedOn
    ? [{ id: child.id, firstName: child.firstName, lastName: child.lastName, note: "removed" }, ...childOptions]
    : childOptions;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Attendance</h1>
        <p className="mt-1 text-slate-500">Record drop-offs and pick-ups, and review attendance by day or by child.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <h2 className="text-lg font-bold text-slate-900">Record Attendance</h2>
          <RecordAttendanceForm childOptions={childOptions} />
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-3">
          <div className="flex flex-col gap-3 border-b p-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Attendance for a Day</h2>
              <p className="mt-1 text-sm text-slate-500">{dayRecords.length} record{dayRecords.length === 1 ? "" : "s"} on {day}</p>
            </div>
            <form action="/staff/attendance" className="flex items-end gap-2">
              {childId && <input type="hidden" name="child" value={childId} />}
              <div>
                <label htmlFor="day" className="mb-1 block text-xs font-semibold text-slate-700">Day</label>
                <input id="day" name="day" type="date" defaultValue={day} required className={INPUT} />
              </div>
              <button className={BUTTON}>Show</button>
            </form>
          </div>
          <AttendanceTable records={dayRecords} columns={["time", "child", "action", "caretaker"]} empty="Nothing was recorded on this day." />
        </section>
      </div>

      <section id="history" className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b p-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Child Attendance History</h2>
            <p className="mt-1 text-sm text-slate-500">
              {child ? `${childRecords.length} record${childRecords.length === 1 ? "" : "s"} for ${child.firstName} ${child.lastName}` : "Choose a child to see every drop-off and pick-up."}
            </p>
          </div>
          <form action="/staff/attendance#history" className="flex items-end gap-2">
            <input type="hidden" name="day" value={day} />
            <div>
              <label htmlFor="child" className="mb-1 block text-xs font-semibold text-slate-700">Child</label>
              <ChildPicker
                id="child"
                name="child"
                options={pickerOptions}
                defaultValue={child ? child.id : ""}
                required
                className={`${INPUT} w-64`}
              />
            </div>
            <button className={BUTTON}>Show</button>
          </form>
        </div>
        {child && <AttendanceTable records={childRecords} columns={["date", "time", "action", "caretaker"]} />}
      </section>
    </main>
  );
}
