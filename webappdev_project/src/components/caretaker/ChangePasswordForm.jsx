"use client";

import { useState } from "react";
import { changePassword } from "../../utils/authStorage";

export default function ChangePasswordForm({ username, onCancel, onSaved }) {
  const [passwordForm, setPasswordForm] = useState({ newPassword: "", confirmPassword: "" });
  const [passwordError, setPasswordError] = useState("");

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPasswordError("");
    const { newPassword, confirmPassword } = passwordForm;

    if (newPassword.length < 6 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError("Password must be at least 6 characters long and include an uppercase letter, a lowercase letter, and a number.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }
    if (!changePassword(username, newPassword)) {
      setPasswordError("Failed to update password. Please try again.");
      return;
    }
    onSaved();
  };

  return (
    <form onSubmit={handlePasswordChange} className="mt-6 rounded-xl border border-slate-200 bg-slate-50/80 p-6 space-y-4">
      <div>
        <h4 className="font-bold text-slate-900">Change Account Password</h4>
        <p className="text-xs text-slate-500 mt-0.5">Password must be at least 6 characters and contain upper, lower, and number characters.</p>
      </div>
      {passwordError && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-semibold text-red-800">
          {passwordError}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">New Password *</label>
          <input
            type="password"
            required
            value={passwordForm.newPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Confirm New Password *</label>
          <input
            type="password"
            required
            value={passwordForm.confirmPassword}
            onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
            placeholder="••••••••"
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
        </div>
      </div>
      <div className="flex gap-3 pt-1">
        <button
          type="submit"
          className="rounded-xl bg-red-700 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-red-800"
        >
          Update Password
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
