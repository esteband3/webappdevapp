"use client";

import { useState } from "react";
import { recordAttendance } from "../../../controllers/staff";

const INPUT = "w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100";
const EMPTY = { childId: "", action: "Drop-off", firstName: "", lastName: "", date: "", time: "" };

export default function RecordAttendanceForm({ childOptions }) {
  const [form, setForm] = useState(EMPTY);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    setBusy(true);
    const result = await recordAttendance(form).catch(() => ({ error: "Something went wrong. Please try again." }));
    setBusy(false);
    if (result.error) {
      setFeedback({ error: result.error });
      return;
    }
    setFeedback({ message: `${form.action} recorded for ${result.date} at ${result.time}: ${result.childName}, by ${result.caretakerName}.` });
    // The date stays, to make entering several records for one day quicker.
    setForm({ ...EMPTY, date: form.date });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-5 space-y-4">
      {feedback?.message && (
        <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">{feedback.message}</div>
      )}
      {feedback?.error && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-800">{feedback.error}</div>
      )}
      <div>
        <label htmlFor="att-child" className="mb-2 block text-sm font-semibold">Child</label>
        <select id="att-child" value={form.childId} onChange={set("childId")} required className={INPUT}>
          <option value="">Select a child</option>
          {childOptions.map((child) => (
            <option key={child.id} value={child.id}>{child.firstName} {child.lastName}</option>
          ))}
        </select>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">Activity</legend>
        <div className="grid grid-cols-2 gap-3">
          {["Drop-off", "Pick-up"].map((action) => (
            <label
              key={action}
              className={`cursor-pointer rounded-xl border px-4 py-3 text-center text-sm font-semibold ${form.action === action ? "border-red-600 bg-red-50 text-red-700" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}
            >
              <input type="radio" name="action" value={action} checked={form.action === action} onChange={set("action")} className="sr-only" />
              {action}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="att-first" className="mb-2 block text-sm font-semibold">Caretaker First Name</label>
          <input id="att-first" value={form.firstName} onChange={set("firstName")} required maxLength={50} className={INPUT} />
        </div>
        <div>
          <label htmlFor="att-last" className="mb-2 block text-sm font-semibold">Caretaker Last Name</label>
          <input id="att-last" value={form.lastName} onChange={set("lastName")} required maxLength={50} className={INPUT} />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="att-date" className="mb-2 block text-sm font-semibold">Date (optional)</label>
          <input id="att-date" type="date" value={form.date} onChange={set("date")} className={INPUT} />
        </div>
        <div>
          <label htmlFor="att-time" className="mb-2 block text-sm font-semibold">Time (optional)</label>
          <input id="att-time" type="time" value={form.time} onChange={set("time")} className={INPUT} />
        </div>
      </div>
      <p className="text-xs text-slate-500">
        Leave the date and time empty to record it as happening now. The person must be the child&apos;s primary caretaker or one of the other caretakers on the child&apos;s profile.
      </p>
      <button disabled={busy} className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:opacity-60">
        {busy ? "Checking..." : "Record Attendance"}
      </button>
    </form>
  );
}
