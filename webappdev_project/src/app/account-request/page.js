"use client";

import { useState } from "react";
import Link from "next/link";
import { submitAccountRequest } from "../../utils/requestStorage";

export default function AccountRequestPage() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zipCode: "",
    userType: "Caretaker",
    notes: ""
  });

  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    setError("");
    setSuccess(false);

    // Basic name validation
    if (
      formData.firstName.trim().length < 2 ||
      formData.lastName.trim().length < 2
    ) {
      setError("First and last name must contain at least two characters.");
      return;
    }

    // Basic email validation
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Phone validation
    const phoneDigits = formData.phone.replace(/\D/g, "");

    if (phoneDigits.length !== 10 || phoneDigits.charAt(0) === "0") {
      setError(
        "Phone number must contain exactly 10 digits and cannot start with 0."
      );
      return;
    }

    // Address is required for caretakers
    if (
      formData.userType === "Caretaker" &&
      (!formData.street ||
        !formData.city ||
        !formData.state ||
        !formData.zipCode)
    ) {
      setError("Please complete all mailing address fields.");
      return;
    }

    // Submit the request
    submitAccountRequest(formData);

    setSuccess(true);

    // Clear the form
    setFormData({
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      street: "",
      city: "",
      state: "",
      zipCode: "",
      userType: "Caretaker",
      notes: ""
    });
  };

  return (
    <main className="min-h-screen bg-red-700 px-6 py-10 text-slate-800">

      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-6 text-center text-white">
          <h1 className="text-3xl font-bold">
            Smart Children
          </h1>

          <p className="mt-2 text-red-100">
            Request an Account
          </p>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl bg-white p-8 shadow-xl">

          {/* Back to Login */}
          <Link
            href="/login"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-red-700 hover:text-red-900"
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
          </Link>

          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-900">
              Create an Account Request
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Submit your information to request a Smart Children account.
              An administrator will review your request.
            </p>
          </div>

          {/* Success Message */}
          {success && (
            <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
              <div className="flex items-start gap-3">

                {/* Check SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                  className="mt-0.5 shrink-0"
                >
                  <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093z" />
                </svg>

                <div>
                  <p className="font-semibold">
                    Account request submitted successfully.
                  </p>

                  <p className="mt-1">
                    Your request has been sent to the administrator for
                    review.
                  </p>
                </div>

              </div>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* User Type */}
            <div>
              <label
                htmlFor="userType"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Account Type
              </label>

              <select
                id="userType"
                name="userType"
                value={formData.userType}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              >
                <option value="Caretaker">Caretaker</option>
                <option value="Staff Member">Staff Member</option>
              </select>
            </div>

            {/* Name */}
            <div className="grid gap-5 sm:grid-cols-2">

              <div>
                <label
                  htmlFor="firstName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  First Name
                </label>

                <input
                  id="firstName"
                  name="firstName"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="mb-2 block text-sm font-semibold text-slate-700"
                >
                  Last Name
                </label>

                <input
                  id="lastName"
                  name="lastName"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                />
              </div>

            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Email Address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="example@email.com"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Phone Number
              </label>

              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                required
                placeholder="(555) 123-4567"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />
            </div>

            {/* Mailing Address */}
            <div>

              <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
                Mailing Address
              </h3>

              <div className="space-y-4">

                <div>
                  <label
                    htmlFor="street"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Street Address
                  </label>

                  <input
                    id="street"
                    name="street"
                    type="text"
                    value={formData.street}
                    onChange={handleChange}
                    required={formData.userType === "Caretaker"}
                    placeholder="123 Main Street"
                    className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">

                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      City
                    </label>

                    <input
                      id="city"
                      name="city"
                      type="text"
                      value={formData.city}
                      onChange={handleChange}
                      required={formData.userType === "Caretaker"}
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="state"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      State
                    </label>

                    <input
                      id="state"
                      name="state"
                      type="text"
                      value={formData.state}
                      onChange={handleChange}
                      required={formData.userType === "Caretaker"}
                      placeholder="TX"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="zipCode"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      ZIP Code
                    </label>

                    <input
                      id="zipCode"
                      name="zipCode"
                      type="text"
                      value={formData.zipCode}
                      onChange={handleChange}
                      required={formData.userType === "Caretaker"}
                      placeholder="75001"
                      className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-red-600 focus:ring-2 focus:ring-red-100"
                    />
                  </div>

                </div>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white shadow-sm transition hover:bg-red-800 focus:ring-4 focus:ring-red-200"
            >
              Submit Account Request
            </button>

          </form>
        </div>
      </div>
    </main>
  );
}