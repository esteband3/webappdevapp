import { getEnrolledChildren } from "../../../models/attendance";
import { getChild } from "../../../models/children";
import { getPaymentsForChild } from "../../../models/payments";
import ChildPicker from "../../../views/ChildPicker";
import PaymentRecords from "./PaymentRecords";

export default async function PaymentsPage({ searchParams }) {
  const params = await searchParams;
  const childId = typeof params.child === "string" ? params.child : "";
  const [childOptions, child, payments] = await Promise.all([
    getEnrolledChildren(),
    childId ? getChild(childId) : null,
    childId ? getPaymentsForChild(childId) : [],
  ]);

  // A removed child can still be looked up, so it is added to the list when it is the one on show.
  const pickerOptions = child?.removedOn
    ? [{ id: child.id, firstName: child.firstName, lastName: child.lastName, note: "removed" }, ...childOptions]
    : childOptions;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Payment Records</h1>
        <p className="mt-1 text-slate-500">Choose a child to view, add or update payment records.</p>
      </div>

      <form action="/staff/payments" className="mb-6 flex max-w-xl items-end gap-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex-1">
          <label htmlFor="child" className="mb-1 block text-xs font-semibold text-slate-700">Child</label>
          <ChildPicker
            id="child"
            name="child"
            options={pickerOptions}
            defaultValue={child ? child.id : ""}
            required
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm"
          />
        </div>
        <button className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800">Show</button>
      </form>

      {child ? (
        <PaymentRecords key={child.id} child={child} payments={payments} />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          {childId ? "Child not found." : "Select a child to view payment records."}
        </div>
      )}
    </main>
  );
}
