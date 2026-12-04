"use client";

import { useState } from "react";
import SecondaryCaretakerFields from "../../../../components/caretaker/SecondaryCaretakerFields";
import StatusMessage from "../../../../components/caretaker/StatusMessage";
import { getAuth } from "../../../../utils/authStorage";
import { cleanSecondaryCaretaker, EMPTY_SECONDARY_CARETAKER } from "../../../../utils/caretakerFormat";
import { submitChildAddRequest, validateChildAddRequest } from "../../../../utils/caretakerStorage";

const EMPTY_CHILD = { firstName: "", lastName: "", dob: "", notes: "" };

export default function RequestChild() {
  const [auth] = useState(() => getAuth());
  const [addChild, setAddChild] = useState(EMPTY_CHILD);
  const [otherCaretakers, setOtherCaretakers] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submitAddChild = (event) => {
    event.preventDefault();
    setMessage("");
    const request = {
      ...addChild,
      primaryFirstName: auth.firstName,
      primaryLastName: auth.lastName,
      primaryEmail: auth.email,
      otherCaretakers: otherCaretakers.map(cleanSecondaryCaretaker),
    };
    const problem = validateChildAddRequest(request);
    setError(problem || "");
    if (problem) return;

    submitChildAddRequest(request);
    setMessage("Child admission request submitted. A staff member will review the request.");
    setAddChild(EMPTY_CHILD);
    setOtherCaretakers([]);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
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
          <fieldset className="space-y-4 border-t border-slate-200 pt-5">
            <legend className="sr-only">Other caretakers</legend>
            <div>
              <h3 className="font-bold text-slate-900">Other Caretakers (optional)</h3>
              <p className="mt-1 text-sm text-slate-500">
                Anyone else who may drop off or pick up this child. You can also add or remove them later.
              </p>
            </div>
            {otherCaretakers.map((person, index) => (
              <div key={index} className="rounded-xl border border-slate-200 bg-slate-50/80 p-5">
                <div className="mb-4 flex items-center justify-between">
                  <h4 className="text-sm font-bold text-slate-900">Caretaker {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => setOtherCaretakers(otherCaretakers.filter((_, i) => i !== index))}
                    aria-label={`Remove caretaker ${index + 1}`}
                    className="text-xs font-semibold text-red-700 hover:underline"
                  >
                    Remove
                  </button>
                </div>
                <SecondaryCaretakerFields
                  form={person}
                  setForm={(updated) => setOtherCaretakers(otherCaretakers.map((p, i) => (i === index ? updated : p)))}
                />
              </div>
            ))}
            <button
              type="button"
              onClick={() => setOtherCaretakers([...otherCaretakers, EMPTY_SECONDARY_CARETAKER])}
              className="rounded-xl border border-red-700 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50"
            >
              + Add {otherCaretakers.length ? "Another" : "a"} Caretaker
            </button>
          </fieldset>
          <StatusMessage message={message} error={error} />
          <button className="rounded-xl bg-red-700 px-5 py-3 font-semibold text-white hover:bg-red-800">
            Submit Child Request
          </button>
        </form>
      </section>
    </main>
  );
}
