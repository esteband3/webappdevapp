import { money } from "../utils/caretakerFormat";

// Read-only payment records. The balance is what is still owed after each bill; a negative balance is credit.
export default function PaymentTable({ payments, empty = "No payment records yet." }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-6 py-3">Due On</th>
            <th className="px-6 py-3">Amount Due</th>
            <th className="px-6 py-3">Paid On</th>
            <th className="px-6 py-3">Amount Paid</th>
            <th className="px-6 py-3">Balance</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {payments.map((p) => (
            <tr key={p.id}>
              <td className="px-6 py-3">{p.dueOn}</td>
              <td className="px-6 py-3">{money(p.amountDue)}</td>
              <td className="px-6 py-3">{p.paidOn || "Not paid"}</td>
              <td className="px-6 py-3">{money(p.amountPaid)}</td>
              <td className="px-6 py-3 font-semibold">{money(p.balance)}</td>
            </tr>
          ))}
          {payments.length === 0 && (
            <tr>
              <td colSpan="5" className="px-6 py-10 text-center text-slate-500">{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
