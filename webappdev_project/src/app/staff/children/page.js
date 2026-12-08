import Link from "next/link";
import { searchChildren } from "../../../models/children";

const INPUT = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100";
const text = (value) => (typeof value === "string" ? value.trim().slice(0, 50) : "");

export default async function Children({ searchParams }) {
  const params = await searchParams;
  const filters = {
    firstName: text(params.firstName),
    lastName: text(params.lastName),
    dob: text(params.dob),
    removed: params.removed === "1",
  };
  const children = await searchChildren(filters);
  const searching = Boolean(filters.firstName || filters.lastName || filters.dob || filters.removed);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Children</h1>
        <p className="mt-1 text-slate-500">Search by first name, last name, and/or date of birth.</p>
      </div>

      <form action="/staff/children" className="mb-5 grid gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label htmlFor="firstName" className="mb-1 block text-xs font-semibold text-slate-700">First Name</label>
          <input id="firstName" name="firstName" defaultValue={filters.firstName} maxLength={50} className={INPUT} />
        </div>
        <div>
          <label htmlFor="lastName" className="mb-1 block text-xs font-semibold text-slate-700">Last Name</label>
          <input id="lastName" name="lastName" defaultValue={filters.lastName} maxLength={50} className={INPUT} />
        </div>
        <div>
          <label htmlFor="dob" className="mb-1 block text-xs font-semibold text-slate-700">Date of Birth</label>
          <input id="dob" name="dob" type="date" defaultValue={filters.dob} className={INPUT} />
        </div>
        <div>
          <label htmlFor="removed" className="mb-1 block text-xs font-semibold text-slate-700">Show</label>
          <select id="removed" name="removed" defaultValue={filters.removed ? "1" : ""} className={INPUT}>
            <option value="">Enrolled children</option>
            <option value="1">Removed children</option>
          </select>
        </div>
        <div className="flex items-end gap-2">
          <button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800">Search</button>
          {searching && (
            <Link href="/staff/children" className="rounded-xl border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Clear
            </Link>
          )}
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-4">Child</th>
                <th className="px-6 py-4">Date of Birth</th>
                <th className="px-6 py-4">Primary Caretaker</th>
                <th className="px-6 py-4">Other Caretakers</th>
                <th className="px-6 py-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {children.map((child) => (
                <tr key={child.id} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-900">
                    {child.firstName} {child.lastName}
                    {child.removedOn && <span className="ml-2 rounded-md bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Removed {child.removedOn}</span>}
                  </td>
                  <td className="px-6 py-4">{child.dob}</td>
                  <td className="px-6 py-4">{child.primaryCaretaker}</td>
                  <td className="px-6 py-4">{child.otherCaretakers}</td>
                  <td className="px-6 py-4 text-right">
                    <Link href={`/staff/children/${child.id}`} className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800">
                      View Profile
                    </Link>
                  </td>
                </tr>
              ))}
              {children.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-slate-500">No children found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t px-6 py-4 text-sm text-slate-500">
          {children.length} {children.length === 1 ? "child" : "children"}
        </div>
      </div>
    </main>
  );
}
