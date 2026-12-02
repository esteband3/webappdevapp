"use client";

import { useState } from "react";
import StatusMessage from "../../../../components/caretaker/StatusMessage";
import { getAuth } from "../../../../utils/authStorage";
import { submitChildAddRequest } from "../../../../utils/caretakerStorage";

const EMPTY_CHILD = { firstName: "", lastName: "", dob: "", notes: "" };

export default function RequestChild() {
  const [auth] = useState(() => getAuth());
  const [addChild, setAddChild] = useState(EMPTY_CHILD);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitAddChild = (event) => {
    event.preventDefault();
    setError("");
    if (!addChild.firstName || !addChild.lastName || !addChild.dob) {
      setError("Please complete the child's first name, last name, and date of birth.");
      return;
    }
    submitChildAddRequest({
      ...addChild,
      primaryFirstName: auth.firstName,
      primaryLastName: auth.lastName,
      primaryEmail: auth.email,
    });
    setMessage("Child admission request submitted. A staff member will review the request.");
    setAddChild(EMPTY_CHILD);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <StatusMessage message={message} error={error} />
      <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h2 className="text-2xl font-bold text-slate-900">Request to Add a Child</h2>
        <p className="mt-1 text-sm text-slate-500">The request will be reviewed and accepted by a staff member.</p>
        <form onSubmit={submitAddChild} className="mt-6 space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">First Name</label>
              <input
                value={addChild.firstName}
                onChange={(e) => setAddChild({ ...addChild, firstName: e.target.value })}
                required
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>
            <div>
              <label className="mb-2 block text-sm font-semibold">Last Name</label>
              <input
                value={addChild.lastName}
                onChange={(e) => setAddChild({ ...addChild, lastName: e.target.value })}
                required
                className="w-full rounded-xl border px-4 py-3"
              />
            </div>
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold">Date of Birth</label>
            <input
              type="date"
              value={addChild.dob}
              onChange={(e) => setAddChild({ ...addChild, dob: e.target.value })}
              required
              className="w-full rounded-xl border px-4 py-3"
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-semibold">Notes (optional)</label>
            <textarea
              value={addChild.notes}
              onChange={(e) => setAddChild({ ...addChild, notes: e.target.value })}
              rows={4}
              className="w-full rounded-xl border px-4 py-3"
              placeholder="Additional enrollment information"
            />
          </div>
          <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
            Primary caretaker: <strong>{auth.firstName} {auth.lastName}</strong>
          </div>
          <button className="rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">
            Submit Child Request
          </button>
        </form>
      </section>
    </main>
  );
}
