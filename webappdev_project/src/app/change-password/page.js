"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { changePassword, getAuth, setAuth } from "../../utils/authStorage";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [auth] = useState(() => getAuth());
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  const submit = (event) => {
    event.preventDefault();
    setError("");
    if (!auth?.username) return;
    if (password.length < 6 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/\d/.test(password)) {
      setError("Password must have at least 6 characters, one uppercase letter, one lowercase letter, and one number.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    if (!changePassword(auth.username, password)) {
      setError("Unable to change the password for this account.");
      return;
    }
    const updated = { ...auth, mustChangePassword: false };
    setAuth(updated);
    router.push(updated.role === "admin" ? "/admin" : updated.role === "staff" ? "/staff" : "/caretaker");
  };

  if (!auth) return <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6"><p>Loading...</p></main>;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create a New Password</h1>
        <p className="mt-2 text-sm text-slate-500">Your temporary password must be changed before you can continue.</p>
        {error && <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}
        <form onSubmit={submit} className="mt-6 space-y-5">
          <div><label className="mb-2 block text-sm font-semibold">New Password</label><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
          <div><label className="mb-2 block text-sm font-semibold">Confirm New Password</label><input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className="w-full rounded-xl border border-slate-300 px-4 py-3" /></div>
          <button className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800">Save Password</button>
        </form>
      </div>
    </main>
  );
}
