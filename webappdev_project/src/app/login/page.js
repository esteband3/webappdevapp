"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (event) => {
    event.preventDefault();

    // Clear any previous error
    setError("");

    // Check for empty fields
    if (!username.trim() || !password) {
      setError("Please enter your username and password.");
      return;
    }

    // Temporary administrator credentials
    // These are only being used for Assignment 1.
    if (username === "admin" && password === "Admin123") {
      router.push("/admin");
    } else {
      setError("Invalid username or password.");
    }
  };

  return (
    <main className="min-h-screen bg-red-700 flex items-center justify-center px-6">

      <div className="w-full max-w-md">

        {/* Application title */}
        <div className="text-center mb-8">

          <h1 className="text-4xl font-bold text-white">
            Smart Children
          </h1>

          <p className="mt-2 text-red-100">
            Childcare Management System
          </p>

        </div>


        {/* Login card */}
        <div className="rounded-2xl bg-white p-8 shadow-xl">

          <h2 className="text-2xl font-semibold text-slate-800">
            Welcome Back
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Sign in to access the administrator portal.
          </p>


          <form onSubmit={handleLogin} className="mt-8 space-y-5">

            {/* Username */}
            <div>

              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Username
              </label>

              <input
                id="username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="Enter your username"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />

            </div>


            {/* Password */}
            <div>

              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />

            </div>


            {/* Error message */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}


            {/* Sign in button */}
            <button
              type="submit"
              className="w-full rounded-lg bg-red-600 py-3 font-semibold text-white transition hover:bg-red-700"
            >
              Sign In
            </button>

          </form>

        </div>

      </div>

    </main>
  );
}