"use client";

import { useState } from "react";
import { changePassword } from "../controllers/auth";
import { getPasswordError, PASSWORD_RULES } from "../lib/passwordPolicy";

const FIELDS = [
  ["current", "Current Password", "current-password"],
  ["next", "New Password", "new-password"],
  ["confirm", "Confirm New Password", "new-password"],
];

// `role` is the sign-in whose password is changed: "admin", "staff" or "caretaker".
export default function ChangePasswordForm({ role, onSaved, onCancel }) {
  const [form, setForm] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = getPasswordError(form.next) || (form.next !== form.confirm && "New passwords do not match.");
    if (problem) {
      setError(problem);
      return;
    }

    setError("");
    setSaving(true);
    let result;
    try {
      result = await changePassword(role, form.current, form.next);
    } catch {
      result = { error: "Something went wrong. Please try again." };
    }
    setSaving(false);
    if (result.error) setError(result.error);
    else onSaved(result.destination);
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <p className="text-xs text-slate-500">{PASSWORD_RULES}</p>
      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {FIELDS.map(([name, label, autoComplete]) => (
        <div key={name}>
          <label htmlFor={`password-${name}`} className="mb-2 block text-sm font-semibold text-slate-700">{label}</label>
          <input
            id={`password-${name}`}
            type="password"
            autoComplete={autoComplete}
            value={form[name]}
            onChange={(e) => setForm({ ...form, [name]: e.target.value })}
            required
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
        </div>
      ))}
      <div className="flex gap-3">
        <button disabled={saving} className="rounded-xl bg-red-700 px-5 py-3 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60">
          {saving ? "Saving..." : "Save Password"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
