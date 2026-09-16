"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { DEMO_ACCOUNTS, setAuth } from "../../utils/authStorage";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [securityCode, setSecurityCode] = useState("");

  const [loginStep, setLoginStep] = useState("login");

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Hard-coded demo 2FA information
  const DEMO_CODE = "1234";
  const [pendingUser, setPendingUser] = useState(null);

  const handleLogin = (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    const account = Object.values(DEMO_ACCOUNTS).find(
      (demo) => demo.username === username.trim() && demo.password === password
    );

    if (account) {
      setPendingUser(account);
      setLoginStep("verification");
      setSuccessMessage(`A four-digit security code was sent to ${account.email}.`);
    } else {
      setError("Invalid username or password.");
    }
  };

  const handleVerification = (event) => {
    event.preventDefault();

    setError("");
    setSuccessMessage("");

    if (securityCode === DEMO_CODE && pendingUser) {
      setAuth(pendingUser);
      const destination = pendingUser.role === "admin" ? "/admin" : pendingUser.role === "staff" ? "/staff" : "/caretaker";
      router.push(destination);
    } else {
      setError("Invalid security code. Please try again.");
    }
  };

  const handleBackToLogin = () => {
    setLoginStep("login");
    setSecurityCode("");
    setError("");
    setSuccessMessage("");
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-red-700 px-6 py-10">

      <div className="w-full max-w-md">

        {/* Logo / Title */}
        <div className="mb-6 text-center text-white">

          <h1 className="text-3xl font-bold">
            Smart Children
          </h1>

          <p className="mt-2 text-red-100">
            Childcare Management System
          </p>

        </div>

        {/* Login Card */}
        <div className="rounded-2xl bg-white p-8 shadow-xl">

          {loginStep === "login" ? (
            <>
              {/* Login Header */}
              <div className="mb-7">

                <h2 className="text-2xl font-bold text-slate-900">
                  Administrator Login
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Sign in to access the Smart Children administration portal.
                </p>

              </div>

              {/* Error */}
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  {error}
                </div>
              )}

              {/* Login Form */}
              <form
                onSubmit={handleLogin}
                className="space-y-5"
              >

                {/* Username */}
                <div>
                  <label
                    htmlFor="username"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Username
                  </label>

                  <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    required
                    autoComplete="username"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    placeholder="Enter your username"
                  />
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(event) =>
                      setPassword(event.target.value)
                    }
                    required
                    autoComplete="current-password"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    placeholder="Enter your password"
                  />
                </div>

                {/* Login Button */}
                <button
                  type="submit"
                  className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
                >
                  Continue to Verification
                </button>

              </form>

              {/* Account Request */}
              <div className="mt-7 border-t border-slate-200 pt-6">

                <p className="text-center text-sm text-slate-500">
                  Don't have an account?
                </p>

                <Link
                  href="/account-request"
                  className="mt-3 flex w-full items-center justify-center rounded-xl border border-red-700 bg-white py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50"
                >
                  Create an Account Request
                </Link>

              </div>
            </>
          ) : (
            <>
              {/* Verification Header */}
              <div className="mb-7">

                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-700">

                  {/* Shield / Security SVG */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="22"
                    height="22"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M5.072 0.56a.5.5 0 0 1 .46-.02l2.468 1.01 2.468-1.01a.5.5 0 0 1 .46.02l3.5 2A.5.5 0 0 1 14.68 3v3.5c0 3.11-1.34 6.02-3.68 7.98a5.67 5.67 0 0 1-2.68 1.42 5.67 5.67 0 0 1-2.68-1.42C3.34 12.52 2 9.61 2 6.5V3a.5.5 0 0 1 .252-.44zM8 2.02 3 4.02V6.5c0 2.77 1.18 5.32 3.32 7.11A4.66 4.66 0 0 0 8 14.5a4.66 4.66 0 0 0 1.68-.89C11.82 11.82 13 9.27 13 6.5V4.02z" />
                  </svg>

                </div>

                <h2 className="text-2xl font-bold text-slate-900">
                  Two-Factor Verification
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Enter the four-digit security code sent to your email
                  address.
                </p>

              </div>

              {/* Success */}
              {successMessage && (
                <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
                  {successMessage}
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
                  {error}
                </div>
              )}

              {/* Verification Form */}
              <form
                onSubmit={handleVerification}
                className="space-y-5"
              >

                <div>
                  <label
                    htmlFor="securityCode"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Security Code
                  </label>

                  <input
                    id="securityCode"
                    type="text"
                    inputMode="numeric"
                    maxLength="4"
                    value={securityCode}
                    onChange={(event) =>
                      setSecurityCode(
                        event.target.value.replace(/\D/g, "")
                      )
                    }
                    required
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    placeholder="0000"
                  />
                </div>

                {/* Demo Information */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">
                  <p className="font-semibold text-slate-800">
                    Demo Verification
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Staff: mlopez25 / Staff123 &nbsp; • &nbsp; Admin: admin / Admin123
                  </p>

                  <p className="mt-1">
                    Demo Code:
                  </p>

                  <p className="mt-2 font-mono font-bold text-red-700">
                    1234
                  </p>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
                >
                  Verify & Continue
                </button>

              </form>

              {/* Back */}
              <button
                type="button"
                onClick={handleBackToLogin}
                className="mt-5 flex w-full items-center justify-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800"
              >
                {/* Left Arrow SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8"
                  />
                </svg>

                Back to Login
              </button>

            </>
          )}

        </div>
      </div>
    </main>
  );
}