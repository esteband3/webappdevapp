"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import AdminNavBar from "../../../../../components/adminNavBar";
import { getUserById, updateUser } from "../../../../../utils/userStorage";

export default function EditUserPage() {
  const params = useParams();
  const router = useRouter();
  const userId = params?.id;

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");

  // Feedback states
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (userId) {
      const found = getUserById(userId);
      if (found) {
        setUser(found);
        setEmail(found.email || "");
        setPhone(found.phone || "");
        setStreet(found.street || "");
        setCity(found.city || "");
        setState(found.state || "");
        setZipCode(found.zipCode || "");
      }
      setLoading(false);
    }
  }, [userId]);

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setSuccessMessage("");

    // Validate required fields
    if (
      !email.trim() ||
      !phone.trim() ||
      !street.trim() ||
      !city.trim() ||
      !state.trim() ||
      !zipCode.trim()
    ) {
      setError("Please complete all required fields marked with *.");
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    // Phone validation
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    // Save updates
    try {
      const updated = updateUser(userId, {
        email,
        phone,
        street,
        city,
        state,
        zipCode
      });

      if (updated) {
        setUser(updated);
        setSuccessMessage("User profile updated successfully!");
      } else {
        setError("Failed to update user. User record not found.");
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred while saving updates.");
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-800">
        <AdminNavBar />
        <div className="mx-auto max-w-3xl px-6 py-12 text-center text-slate-500">
          Loading user profile...
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 text-slate-800">
        <AdminNavBar />
        <div className="mx-auto max-w-3xl px-6 py-12 text-center">
          <span className="text-4xl">⚠️</span>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">User Not Found</h2>
          <p className="mt-2 text-sm text-slate-500">
            The requested user profile does not exist or has been removed.
          </p>
          <Link
            href="/admin/users"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 font-semibold text-white hover:bg-red-800 transition"
          >
            ← Return to User Directory
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-3xl px-6 py-10">
        {/* Header navigation */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Modify User Profile</h2>
            <p className="mt-1 text-sm text-slate-500">
              Update contact information and mailing address for <span className="font-semibold text-slate-900">{user.firstName} {user.lastName}</span>.
            </p>
          </div>
          <Link
            href="/admin/users"
            className="text-sm font-medium text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-4 py-2 rounded-lg transition"
          >
            ← Back to Directory
          </Link>
        </div>

        {/* Success Confirmation Banner */}
        {successMessage && (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 text-white font-bold text-sm">✓</span>
              <div>
                <p className="font-bold text-emerald-900">{successMessage}</p>
                <p className="text-xs text-emerald-700">Changes saved to local storage.</p>
              </div>
            </div>
            <Link
              href="/admin/users"
              className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition"
            >
              View Directory →
            </Link>
          </div>
        )}

        {/* Form Container */}
        <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200/80 space-y-8">

          {/* Read-Only Identity Card */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="flex items-center justify-between mb-4 border-b border-slate-200/60 pb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-file-earmark-lock-fill" viewBox="0 0 16 16">
                  <path d="M7 7a1 1 0 0 1 2 0v1H7zM6 9.3c0-.042.02-.107.105-.175A.64.64 0 0 1 6.5 9h3a.64.64 0 0 1 .395.125c.085.068.105.133.105.175v2.4c0 .042-.02.107-.105.175A.64.64 0 0 1 9.5 12h-3a.64.64 0 0 1-.395-.125C6.02 11.807 6 11.742 6 11.7z" />
                  <path d="M9.293 0H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4.707A1 1 0 0 0 13.707 4L10 .293A1 1 0 0 0 9.293 0M9.5 3.5v-2l3 3h-2a1 1 0 0 1-1-1M10 7v1.076c.54.166 1 .597 1 1.224v2.4c0 .816-.781 1.3-1.5 1.3h-3c-.719 0-1.5-.484-1.5-1.3V9.3c0-.627.46-1.058 1-1.224V7a2 2 0 1 1 4 0" />
                </svg> Immutable Identity Fields
              </span>
              <span className="text-xs bg-slate-200 text-slate-700 px-2.5 py-0.5 rounded-full font-medium">
                Read Only
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-xs text-slate-500 block">Full Name</span>
                <span className="font-bold text-slate-900 text-base">{user.firstName} {user.lastName}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Assigned Username</span>
                <span className="font-mono font-bold text-slate-800 text-base">{user.username}</span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">User Role</span>
                <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold mt-1 ${user.userType === "Staff Member"
                    ? "bg-blue-100 text-blue-800"
                    : "bg-emerald-100 text-emerald-800"
                  }`}>
                  {user.userType}
                </span>
              </div>
              <div>
                <span className="text-xs text-slate-500 block">Account Status</span>
                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800 mt-1">
                  {user.status || "Active"}
                </span>
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Editable Contact Information */}
            <section>
              <h3 className="mb-4 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
                Editable Contact Information
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* Email Address */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Email Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="user@example.com"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Phone Number */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(555) 000-0000"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </section>

            {/* Editable Mailing Address */}
            <section>
              <h3 className="mb-4 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
                Editable Mailing Address
              </h3>

              <div className="space-y-4">
                {/* Street Address */}
                <div>
                  <label
                    htmlFor="street"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Street Address <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="street"
                    type="text"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="123 Main St"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {/* City */}
                  <div>
                    <label
                      htmlFor="city"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      City <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Austin"
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  {/* State */}
                  <div>
                    <label
                      htmlFor="state"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      State <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="state"
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="TX"
                      maxLength={2}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 uppercase outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  {/* ZIP Code */}
                  <div>
                    <label
                      htmlFor="zipCode"
                      className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                    >
                      ZIP Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="zipCode"
                      type="text"
                      required
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      placeholder="78701"
                      maxLength={10}
                      className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Error Message */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-3">
                <span className="font-bold text-red-600 text-lg">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Form Actions */}
            <div className="flex flex-col-reverse gap-3 pt-4 border-t border-slate-100 sm:flex-row sm:justify-end">
              <Link
                href="/admin/users"
                className="rounded-lg border border-slate-300 px-6 py-2.5 text-center font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="rounded-lg bg-red-700 px-6 py-2.5 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}
