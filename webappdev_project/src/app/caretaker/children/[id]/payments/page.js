"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ChildNotFound from "../../../../../components/caretaker/ChildNotFound";
import { getAuth } from "../../../../../utils/authStorage";
import { money } from "../../../../../utils/caretakerFormat";
import { getChildForCaretaker, getPaymentsForChild } from "../../../../../utils/caretakerStorage";

export default function ChildPayments() {
  const { id } = useParams();
  const [child] = useState(() => getChildForCaretaker(getAuth(), id));
  const [payments] = useState(() => getPaymentsForChild(id));

  if (!child) return <ChildNotFound />;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <section className="rounded-2xl border bg-white shadow-sm">
        <div className="border-b p-7">
          <Link href={`/caretaker/children/${child.id}`} className="mb-5 inline-block text-sm font-semibold text-red-700">
            ← Back to Child Profile
          </Link>
          <h2 className="text-2xl font-bold">Payment History: {child.firstName} {child.lastName}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Due Date</th>
                <th className="px-6 py-4">Amount Due</th>
                <th className="px-6 py-4">Paid Date</th>
                <th className="px-6 py-4">Amount Paid</th>
                <th className="px-6 py-4">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-6 py-4">{p.dueOn}</td>
                  <td className="px-6 py-4">{money(p.amountDue)}</td>
                  <td className="px-6 py-4">{p.paidOn || "Not paid"}</td>
                  <td className="px-6 py-4">{money(p.amountPaid)}</td>
                  <td className="px-6 py-4 font-semibold">{money(p.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
