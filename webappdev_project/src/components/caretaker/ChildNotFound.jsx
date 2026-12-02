import Link from "next/link";

export default function ChildNotFound() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-10">
      <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
        <p className="text-slate-500">Child not found.</p>
        <Link
          href="/caretaker/children"
          className="mt-4 inline-block rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
        >
          ← Back to My Children
        </Link>
      </div>
    </main>
  );
}
