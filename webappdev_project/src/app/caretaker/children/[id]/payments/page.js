import Link from "next/link";
import ChildNotFound from "../../../../../components/caretaker/ChildNotFound";
import PaymentTable from "../../../../../components/PaymentTable";
import { getMyChild } from "../../../../../lib/children";
import { getMyChildPayments } from "../../../../../lib/payments";
import { requireRole } from "../../../../../lib/session";
import { money } from "../../../../../utils/caretakerFormat";

export default async function ChildPayments({ params }) {
  const { id } = await params;
  const user = await requireRole("caretaker");
  const child = await getMyChild(id);
  if (!child) return <ChildNotFound />;
  const payments = await getMyChildPayments(id);
  const balance = Number(payments.at(-1)?.balance ?? 0);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="overflow-hidden rounded-2xl border bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b p-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link href={`/caretaker/children/${child.id}`} className="mb-5 inline-block text-sm font-semibold text-red-700">
              ← Back to Child Profile
            </Link>
            <h2 className="text-2xl font-bold">Payment History: {child.firstName} {child.lastName}</h2>
            <p className="mt-1 text-sm text-slate-500">Primary caretaker: {user.name}</p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase text-slate-400">{balance < 0 ? "Credit" : "Balance to be paid"}</p>
            <p className="text-2xl font-bold text-slate-900">{money(Math.abs(balance))}</p>
            {payments.length > 0 && (
              <Link
                href={`/caretaker/children/${child.id}/payments/add`}
                className="mt-2 inline-block rounded-xl bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
              >
                Make a Payment
              </Link>
            )}
          </div>
        </div>
        <PaymentTable payments={payments} />
      </section>
    </main>
  );
}
