import Link from "next/link";
import { getMyChildren } from "../../../models/children";

export default async function CaretakerChildren({ searchParams }) {
  const { q } = await searchParams;
  const search = typeof q === "string" ? q.trim().slice(0, 50) : "";
  const children = await getMyChildren(search);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-slate-900">My Children</h2>
        <p className="mt-1 text-slate-500">Only children for whom you are the primary caretaker are shown.</p>
      </div>
      <form action="/caretaker/children" className="mb-5 flex max-w-xl gap-2">
        <input
          name="q"
          type="search"
          defaultValue={search}
          maxLength={50}
          placeholder="Search by child's first or last name..."
          aria-label="Search by child's first or last name"
          className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3"
        />
        <button className="rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">Search</button>
        {search && (
          <Link href="/caretaker/children" className="rounded-xl border border-slate-300 bg-white px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50">
            Clear
          </Link>
        )}
      </form>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {children.map((child) => (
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
        {children.length === 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-slate-500">
            {search ? `No children found matching "${search}".` : "You have no enrolled children yet."}
          </div>
        )}
      </div>
    </main>
  );
}
