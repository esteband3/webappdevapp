"use client";

import { useState } from "react";
import SecondaryCaretakerFields from "./SecondaryCaretakerFields";
import { cleanSecondaryCaretaker } from "../../utils/caretakerFormat";
import { addSecondaryCaretakerForChildren, validateSecondaryCaretaker } from "../../utils/caretakerStorage";

export default function AddSecondaryCaretakerForm({ childOptions, onCancel, onSaved }) {
  const [form, setForm] = useState(() => ({
    firstName: "",
    lastName: "",
    relationship: "",
    email: "",
    phone: "",
    address: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    authorizedChildIds: childOptions.map((c) => c.id),
  }));
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    if (form.authorizedChildIds.length === 0) {
      setError("Please select at least one authorized child for the secondary caretaker.");
      return;
    }
    const valError = validateSecondaryCaretaker(form);
    if (valError) {
      setError(valError);
      return;
    }
    addSecondaryCaretakerForChildren(form.authorizedChildIds, cleanSecondaryCaretaker(form));
    onSaved();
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
          className="rounded-xl bg-red-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-800"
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
