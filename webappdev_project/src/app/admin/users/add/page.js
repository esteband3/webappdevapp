"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AdminNavBar from "../../../../components/adminNavBar";
import { addUser, getStoredUsers, generateUsername } from "../../../../utils/userStorage";

export default function AddUserPage() {
  const router = useRouter();

  // Form information
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  // Mailing address
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");

  // User type
  const [userType, setUserType] = useState("Caretaker");

  // Live preview & feedback
  const [previewUsername, setPreviewUsername] = useState("");
  const [createdUser, setCreatedUser] = useState(null);
  const [error, setError] = useState("");

  // Update live preview username as first/last name changes
  useEffect(() => {
    if (firstName.trim() && lastName.trim()) {
      const currentUsers = getStoredUsers();
      const generated = generateUsername(firstName, lastName, currentUsers);
      setPreviewUsername(generated);
    } else {
      setPreviewUsername("");
    }
  }, [firstName, lastName]);

  const handleSubmit = (event) => {
    event.preventDefault();

    // Clear previous messages
    setError("");
    setCreatedUser(null);

    // Validation check: required fields
    if (
      !firstName.trim() ||
      !lastName.trim() ||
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
      setError("Please enter a valid email address (e.g., user@example.com).");
      return;
    }

    // Phone format validation (at least 7 digits)
    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 7) {
      setError("Please enter a valid phone number.");
      return;
    }

    // Save to localStorage
    try {
      const newRecord = addUser({
        firstName,
        lastName,
        email,
        phone,
        street,
        city,
        state,
        zipCode,
        userType
      });

      setCreatedUser(newRecord);

      // Reset form fields
      setFirstName("");
      setLastName("");
      setEmail("");
      setPhone("");
      setStreet("");
      setCity("");
      setState("");
      setZipCode("");
      setUserType("Caretaker");
      setPreviewUsername("");
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred while saving the user. Please try again.");
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      {/* Shared Administrator Navigation */}
      <AdminNavBar />

      {/* Page Content */}
      <div className="mx-auto max-w-3xl px-6 py-10">
        {/* Header section */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Add New User</h2>
            <p className="mt-1 text-sm text-slate-500">
              Create a new caretaker or staff member account for the childcare portal.
            </p>
          </div>
          <Link
            href="/admin/users"
            className="hidden sm:inline-flex items-center gap-2 text-sm font-medium text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg transition"
          >
            ← View All Users
          </Link>
        </div>

        {/* Success Confirmation Card */}
        {createdUser && (
          <div className="mb-8 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-emerald-900 shadow-sm transition">
            <div className="flex items-start gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-bold text-lg">
                ✓
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-emerald-900">
                  User Successfully Added!
                </h3>
                <p className="mt-1 text-sm text-emerald-800">
                  <span className="font-semibold">{createdUser.firstName} {createdUser.lastName}</span> was created as a <span className="font-semibold">{createdUser.userType}</span>.
                </p>

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-white/80 backdrop-blur rounded-xl p-4 border border-emerald-200/60 text-sm">
                  <div>
                    <span className="text-slate-500 block text-xs">Assigned Username</span>
                    <span className="font-mono font-bold text-slate-900 text-base">{createdUser.username}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-xs">Email Address</span>
                    <span className="font-medium text-slate-800">{createdUser.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-xs">Role</span>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
                      {createdUser.userType}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-xs">Account Status</span>
                    <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      Active
                    </span>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    href="/admin/users"
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800 transition shadow-sm"
                  >
                    View in User Directory →
                  </Link>
                  <button
                    type="button"
                    onClick={() => setCreatedUser(null)}
                    className="rounded-lg border border-emerald-300 bg-white px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100/50 transition"
                  >
                    + Add Another User
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Card */}
        <div className="rounded-2xl bg-white p-8 shadow-sm border border-slate-200/80">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Live Username Preview Box */}
            {previewUsername && (
              <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4 flex items-center justify-between text-sm">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 block">Generated Username Preview</span>
                  <span className="font-mono text-base font-bold text-blue-950">{previewUsername}</span>
                </div>
                <span className="text-xs text-blue-700 bg-blue-100 px-3 py-1 rounded-full font-medium">Auto-generated</span>
              </div>
            )}

            {/* Personal Information */}
            <section>
              <h3 className="mb-4 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
                Personal Information
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                {/* First Name */}
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="firstName"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Jane"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Last Name */}
                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="lastName"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Smith"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Email */}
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
                    placeholder="jsmith@example.com"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                {/* Phone */}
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
                    placeholder="(555) 123-4567"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>
              </div>
            </section>

            {/* Mailing Address */}
            <section>
              <h3 className="mb-4 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
                Mailing Address
              </h3>

              <div className="space-y-4">
                {/* Street */}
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
                    placeholder="123 Main Street"
                    className="w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  {/* City */}
                  <div className="sm:col-span-1">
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

                  {/* ZIP */}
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

            {/* Account Information */}
            <section>
              <h3 className="mb-4 text-lg font-bold text-slate-900 border-b border-slate-100 pb-2">
                Account Information
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="userType"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600"
                  >
                    User Role <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="userType"
                    value={userType}
                    onChange={(e) => setUserType(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 cursor-pointer"
                  >
                    <option value="Caretaker">Caretaker</option>
                    <option value="Staff Member">Staff Member</option>
                  </select>
                </div>
              </div>
            </section>

            {/* Error Message Alert */}
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 flex items-center gap-3">
                <span className="font-bold text-red-600 text-lg">⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 pt-4 border-t border-slate-100 sm:flex-row sm:justify-end">
              <Link
                href="/admin"
                className="rounded-lg border border-slate-300 px-6 py-2.5 text-center font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </Link>
              <button
                type="submit"
                className="rounded-lg bg-red-700 px-6 py-2.5 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
              >
                Add User
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}