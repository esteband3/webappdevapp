// `columns` chooses what to show: any of "date", "child", "action", "time", "caretaker".
const HEADINGS = { date: "Date", child: "Child", action: "Activity", time: "Time", caretaker: "Caretaker" };

export default function AttendanceTable({ records, columns, empty = "No attendance records found." }) {
  const cells = {
    date: (r) => r.date,
    child: (r) => `${r.childFirstName} ${r.childLastName}`,
    action: (r) => (
      <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${r.action === "Drop-off" ? "bg-emerald-100 text-emerald-800" : "bg-sky-100 text-sky-800"}`}>
        {r.action}
      </span>
    ),
    time: (r) => r.time,
    caretaker: (r) => `${r.caretakerFirstName} ${r.caretakerLastName}`,
  };
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            {columns.map((column) => <th key={column} className="px-6 py-3">{HEADINGS[column]}</th>)}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {records.map((record) => (
            <tr key={record.id}>
              {columns.map((column) => <td key={column} className="px-6 py-3">{cells[column](record)}</td>)}
            </tr>
          ))}
          {records.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-6 py-10 text-center text-slate-500">{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
