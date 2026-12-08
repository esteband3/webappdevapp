"use client";

import { useState } from "react";
import SecondaryCaretakerFields from "./SecondaryCaretakerFields";
import { updateOtherCaretaker } from "../../controllers/caretaker";
import { cleanCaretaker, getCaretakerError } from "../../lib/validation";

// `person` must include `id` and `authorizedChildIds`, the children they are currently authorized for.
export default function EditSecondaryCaretakerModal({ person, childOptions, onClose, onSaved }) {
  const [form, setForm] = useState(() => ({
    firstName: person.firstName || "",
    lastName: person.lastName || "",
    relationship: person.relationship || "",
    email: person.email || "",
    phone: person.phone || "",
    address: person.address || person.street || "",
    street: person.street || person.address || "",
    city: person.city || "",
    state: person.state || "",
    zipCode: person.zipCode || "",
    authorizedChildIds: [...person.authorizedChildIds],
  }));
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (form.authorizedChildIds.length === 0) {
      setError("Please select at least one child for the secondary caretaker.");
      return;
    }
    const valError = getCaretakerError(cleanCaretaker(form));
    if (valError) {
      setError(valError);
      return;
    }
    setBusy(true);
    const result = await updateOtherCaretaker(person.id, form).catch(() => ({ error: "Something went wrong. Please try again." }));
    setBusy(false);
    if (result.error) setError(result.error);
    else onSaved();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-6">
      <div className="max-h-full w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-7 shadow-xl">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Secondary Caretaker Profile</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Manage authorization and contact details for {form.firstName} {form.lastName}.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
              {error}
            </div>
          )}
          {person.hasAccount && (
            <p className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
              {person.firstName} has their own Smart Children account, so only an administrator can change their contact details.
              You can still change the relationship and the children they are authorized for.
            </p>
          )}
          <SecondaryCaretakerFields form={form} setForm={setForm} childOptions={childOptions} stacked lockContact={person.hasAccount} />

          <div className="mt-6 flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={busy}
              className="rounded-xl bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
