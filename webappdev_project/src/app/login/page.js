"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { submitCode, submitPassword } from "../../controllers/auth";

const FAILED = { error: "Something went wrong. Please try again." };

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [securityCode, setSecurityCode] = useState("");
  const [loginStep, setLoginStep] = useState("login");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    setBusy(true);
    const result = await submitPassword(username, password).catch(() => FAILED);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }

    setPassword("");
    setSecurityCode("");
    setLoginStep("verification");
    setSuccessMessage(
      result.email
        ? `A four-digit security code was sent to ${result.email}.`
        : "Email is not set up yet, so the code was printed in the terminal running the app."
    );
  };

  const handleVerification = async (event) => {
    event.preventDefault();
    setError("");

    setBusy(true);
    const result = await submitCode(securityCode).catch(() => FAILED);
    setBusy(false);
    if (result.error) {
      setError(result.error);
      return;
    }

    router.push(result.destination);
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-red-700 px-6 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 text-center text-white">
          <h1 className="text-3xl font-bold">Smart Children</h1>
          <p className="mt-2 text-red-100">Childcare Management System</p>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-xl">
          {loginStep === "login" ? (
            <>
              <div className="mb-7 text-center">
                <h2 className="text-2xl font-bold text-slate-900">User Login</h2>
                <p className="mt-2 text-sm text-slate-500">Sign in to access your Smart Children account.</p>
              </div>

              {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label htmlFor="username" className="mb-2 block text-sm font-semibold text-slate-700">Username</label>
                  <input id="username" type="text" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" placeholder="Enter your username" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100" />
                </div>
                <div>
                  <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                  <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" placeholder="Enter your password" className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100" />
                </div>
                <button type="submit" disabled={busy} className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800 focus:ring-4 focus:ring-red-200 disabled:opacity-60">Continue</button>
              </form>

              <div className="mt-7 border-t border-slate-200 pt-6">
                <p className="text-center text-sm text-slate-500">Don&apos;t have an account?</p>
                <Link href="/account-request" className="mt-3 flex w-full items-center justify-center rounded-xl border border-red-700 bg-white py-3 text-sm font-semibold text-red-700 hover:bg-red-50">Create an Account Request</Link>
              </div>
            </>
          ) : (
            <>
              <div className="mb-7">
                <h2 className="text-2xl text-center font-bold text-slate-900">Two-Factor Verification</h2>
                <p className="mt-2 text-sm text-slate-500">Enter your four-digit security code.</p>
              </div>

              {successMessage && <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{successMessage}</div>}
              {error && <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

              <form onSubmit={handleVerification} className="space-y-5">
                <div>
                  <label htmlFor="securityCode" className="mb-2 block text-sm font-semibold text-slate-700">Security Code</label>
                  <input id="securityCode" type="text" inputMode="numeric" maxLength={4} value={securityCode} onChange={(e) => setSecurityCode(e.target.value.replace(/\D/g, ""))} required className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100" placeholder="0000" />
                </div>
                <button type="submit" disabled={busy} className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white hover:bg-red-800 disabled:opacity-60">Verify & Continue</button>
              </form>

              <button type="button" onClick={() => { setLoginStep("login"); setError(""); setSuccessMessage(""); setSecurityCode(""); }} className="mt-5 w-full text-sm font-semibold text-slate-500 hover:text-slate-800">← Back to Login</button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
