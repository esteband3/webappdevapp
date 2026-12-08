"use client";

import { useState } from "react";
import SecondaryCaretakerFields from "./SecondaryCaretakerFields";
import { addOtherCaretaker } from "../../controllers/caretaker";
import { cleanCaretaker, getCaretakerError } from "../../lib/validation";
import { EMPTY_SECONDARY_CARETAKER } from "../../utils/caretakerFormat";

export default function AddSecondaryCaretakerForm({ childOptions, onCancel, onSaved }) {
  const [form, setForm] = useState(() => ({
    ...EMPTY_SECONDARY_CARETAKER,
    authorizedChildIds: childOptions.map((c) => c.id),
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.authorizedChildIds.length === 0) {
      setError("Please select at least one authorized child for the secondary caretaker.");
      return;
    }
    const valError = getCaretakerError(cleanCaretaker(form));
    if (valError) {
      setError(valError);
      return;
    }
    setBusy(true);
    const result = await addOtherCaretaker(form).catch(() => ({ error: "Something went wrong. Please try again." }));
    setBusy(false);
    if (result.error) setError(result.error);
    else onSaved(form, result.registered);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 rounded-xl border border-red-100 bg-red-50/40 p-6">
      <h4 className="font-bold text-slate-900">Add New Secondary Caretaker</h4>
      <p className="mt-0.5 text-xs text-slate-500">Provide details for the authorized pickup/drop-off person.</p>
      {error && (
        <div className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
          {error}
        </div>
      )}

      <div className="mt-4">
        <SecondaryCaretakerFields form={form} setForm={setForm} childOptions={childOptions} />
      </div>

      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          disabled={busy}
          className="rounded-xl bg-red-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-800 disabled:opacity-60"
        >
          Save Secondary Caretaker
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
