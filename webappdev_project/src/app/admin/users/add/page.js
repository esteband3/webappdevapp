"use client";

import { useState } from "react";
import Link from "next/link";
import AdminNavBar from "../../../../components/adminNavBar";

export default function AddUserPage() {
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

  // Messages
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Generate a username using:
  // first initial + last name + two digits
  const generateUsername = (first, last) => {
    const firstInitial = first.charAt(0).toLowerCase();
    const cleanLastName = last.toLowerCase().replace(/[^a-z]/g, "");

    // Temporary usernames that already exist
    // This will eventually come from the database.
    const existingUsernames = [
      "jsmith10",
      "mlopez25",
      "agarcia31",
    ];

    // Start with 10 and find an available two-digit number
    for (let number = 10; number <= 99; number++) {
      const newUsername = `${firstInitial}${cleanLastName}${number}`;

      if (!existingUsernames.includes(newUsername)) {
        return newUsername;
      }
    }

    return "";
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    // Clear previous messages
    setError("");
    setMessage("");
    setUsername("");

    // Make sure required fields are filled out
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
      setError("Please complete all required fields.");
      return;
    }

    // Generate the username
    const generatedUsername = generateUsername(firstName, lastName);

    if (!generatedUsername) {
      setError("Unable to generate a unique username.");
      return;
    }

    // Display the generated username
    setUsername(generatedUsername);

    // Confirmation message
    setMessage(
      `${firstName} ${lastName} was successfully added as a ${userType}.`
    );
  };

  return (
    <main className="min-h-screen bg-slate-100">

      {/* Shared Administrator Navigation */}
      <AdminNavBar />


      {/* Page Content */}
      <div className="mx-auto max-w-3xl px-6 py-10">

        <div className="mb-8">
          <h2 className="text-3xl font-bold text-slate-800">
            Add New User
          </h2>

          <p className="mt-2 text-slate-500">
            Create a new caretaker or staff member account.
          </p>
        </div>


        {/* Form Card */}
        <div className="rounded-2xl bg-white p-8 shadow-sm">

          <form onSubmit={handleSubmit} className="space-y-8">

            {/* Personal Information */}
            <section>

              <h3 className="mb-5 text-xl font-semibold text-slate-800">
                Personal Information
              </h3>

              <div className="grid gap-5 sm:grid-cols-2">

                {/* First Name */}
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    First Name *
                  </label>

                  <input
                    id="firstName"
                    type="text"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    placeholder="Enter first name"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>


                {/* Last Name */}
                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Last Name *
                  </label>

                  <input
                    id="lastName"
                    type="text"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    placeholder="Enter last name"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>


                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Email *
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Enter email address"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>


                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Phone Number *
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Enter phone number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

              </div>

            </section>


            {/* Mailing Address */}
            <section>

              <h3 className="mb-5 text-xl font-semibold text-slate-800">
                Mailing Address
              </h3>

              <div className="space-y-5">

                {/* Street */}
                <div>
                  <label
                    htmlFor="street"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Street Address *
                  </label>

                  <input
                    id="street"
                    type="text"
                    value={street}
                    onChange={(event) => setStreet(event.target.value)}
                    placeholder="Enter street address"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>


                <div className="grid gap-5 sm:grid-cols-2">

                  {/* City */}
                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      City *
                    </label>

                    <input
                      id="city"
                      type="text"
                      value={city}
                      onChange={(event) => setCity(event.target.value)}
                      placeholder="Enter city"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>


                  {/* State */}
                  <div>
                    <label
                      htmlFor="state"
                      className="mb-2 block text-sm font-medium text-slate-700"
                    >
                      State *
                    </label>

                    <input
                      id="state"
                      type="text"
                      value={state}
                      onChange={(event) => setState(event.target.value)}
                      placeholder="e.g. TX"
                      maxLength={2}
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 uppercase outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                </div>


                {/* ZIP */}
                <div className="sm:w-1/2">
                  <label
                    htmlFor="zipCode"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    ZIP Code *
                  </label>

                  <input
                    id="zipCode"
                    type="text"
                    value={zipCode}
                    onChange={(event) => setZipCode(event.target.value)}
                    placeholder="Enter ZIP code"
                    maxLength={5}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

              </div>

            </section>


            {/* Account Information */}
            <section>

              <h3 className="mb-5 text-xl font-semibold text-slate-800">
                Account Information
              </h3>

              <div>

                <label
                  htmlFor="userType"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  User Type *
                </label>

                <select
                  id="userType"
                  value={userType}
                  onChange={(event) => setUserType(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="Caretaker">Caretaker</option>
                  <option value="Staff Member">Staff Member</option>
                </select>

              </div>

            </section>


            {/* Error Message */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}


            {/* Confirmation Message */}
            {message && (
              <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-4">

                <p className="font-semibold text-green-800">
                  ✓ {message}
                </p>

                <p className="mt-2 text-sm text-green-700">
                  Generated Username:
                  <span className="ml-2 font-bold">
                    {username}
                  </span>
                </p>

              </div>
            )}


            {/* Buttons */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">

              <Link
                href="/admin"
                className="rounded-lg border border-slate-300 px-6 py-3 text-center font-medium text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </Link>

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700"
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