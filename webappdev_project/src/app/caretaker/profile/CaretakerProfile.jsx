"use client";

import { useState } from "react";
import Link from "next/link";
import AddSecondaryCaretakerForm from "../../../views/caretaker/AddSecondaryCaretakerForm";
import ChangePasswordForm from "../../../views/ChangePasswordForm";
import EditSecondaryCaretakerModal from "../../../views/caretaker/EditSecondaryCaretakerModal";
import RemoveSecondaryCaretakerModal from "../../../views/caretaker/RemoveSecondaryCaretakerModal";
import StatusMessage from "../../../views/caretaker/StatusMessage";
import { removeOtherCaretaker, restoreOtherCaretaker } from "../../../controllers/caretaker";
import { formatSecondaryAddress } from "../../../utils/caretakerFormat";

const FAILED = { error: "Something went wrong. Please try again." };

// `childOptions` are the caretaker's own children; `caretakers` and `archived` are the people they added.
export default function CaretakerProfile({ profile, childOptions, caretakers, archived }) {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [showAddSecondary, setShowAddSecondary] = useState(false);
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);

  const children = childOptions;
  const secondaryCaretakers = caretakers;
  const fullName = (person) => `${person.firstName} ${person.lastName}`;

  const show = (result, success) => {
    setError(result.error || "");
    setMessage(result.error ? "" : success);
  };

  const handlePasswordSaved = () => {
    setShowChangePassword(false);
    setPasswordMessage("Your account password has been updated successfully.");
  };

  const handleSecondaryAdded = (person, registered) => {
    setShowAddSecondary(false);
    const name = `${person.firstName.trim()} ${person.lastName.trim()}`;
    show({}, registered
      ? `${name} was added as an authorized caretaker and linked to their Smart Children account.`
      : `${name} was added as an authorized caretaker. They have no Smart Children account, so a new record was created for them.`);
  };

  const openEdit = (person) => {
    setMessage("");
    setError("");
    setEditing(person);
  };

  const handleEditSaved = () => {
    setEditing(null);
    show({}, "Caretaker profile and child authorizations updated successfully.");
  };

  const handleRemove = async () => {
    const person = removing;
    const result = await removeOtherCaretaker(person.id).catch(() => FAILED);
    setRemoving(null);
    show(result, `${fullName(person)} was removed from all of your children and archived.`);
  };

  const handleRestoreSecondary = async (person) => {
    const result = await restoreOtherCaretaker(person.id).catch(() => FAILED);
    show(result, `${fullName(person)} is authorized again.`);
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <StatusMessage message={message} error={error} />
      <section className="max-w-3xl">
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-slate-900">Caretaker Profile</h2>
          <p className="mt-1 text-slate-500">Your account information and contact details on file.</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-2xl font-bold text-red-700">
                {profile.firstName?.[0]}{profile.lastName?.[0]}
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900">
                  {profile.firstName} {profile.lastName}
                </h3>
                <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>Primary Caretaker
                </span>
              </div>
            </div>
            <button
              onClick={() => {
                setShowChangePassword(!showChangePassword);
                setPasswordMessage("");
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-700"
            >
              {showChangePassword ? "Cancel Password Change" : "Change Password"}
            </button>
          </div>

          {passwordMessage && (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
              {passwordMessage}
            </div>
          )}

          {showChangePassword && (
            <ChangePasswordForm
              role="caretaker"
              onCancel={() => setShowChangePassword(false)}
              onSaved={handlePasswordSaved}
            />
          )}

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
              <p className="text-xs font-semibold uppercase text-slate-400">Full Name</p>
              <p className="mt-1 font-semibold text-slate-900">{profile.firstName} {profile.lastName}</p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
              <p className="text-xs font-semibold uppercase text-slate-400">Username</p>
              <p className="mt-1 font-semibold text-slate-900">{profile.username}</p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
              <p className="text-xs font-semibold uppercase text-slate-400">Email Address</p>
              <p className="mt-1 font-semibold text-slate-900">{profile.email}</p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4">
              <p className="text-xs font-semibold uppercase text-slate-400">Phone Number</p>
              <p className="mt-1 font-semibold text-slate-900">{profile.phone}</p>
            </div>

            <div className="rounded-xl border border-slate-100 bg-slate-50/75 p-4 sm:col-span-2">
              <p className="text-xs font-semibold uppercase text-slate-400">Home Address</p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatSecondaryAddress(profile)}
              </p>
            </div>
          </div>

          <div className="mt-8 border-t border-slate-100 pt-6 flex justify-between items-center text-xs text-slate-400">
            <span>Account Role: Primary Caretaker</span>
            <span>Enrolled Children: {children.length}</span>
            <Link href="/request-removal?as=caretaker" className="font-semibold text-red-700 hover:underline">Request Account Removal</Link>
          </div>
        </div>

        {/* Additional Authorized Secondary Caretakers Card */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Authorized Secondary Caretakers</h3>
              <p className="mt-1 text-sm text-slate-500">
                Additional caretakers authorized to drop off or pick up your children.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                {secondaryCaretakers.length} Caretaker{secondaryCaretakers.length === 1 ? "" : "s"}
              </span>
              {children.length > 0 && (
                <button
                  onClick={() => {
                    setShowAddSecondary(!showAddSecondary);
                    setMessage("");
                    setError("");
                  }}
                  className="rounded-xl bg-red-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-800"
                >
                  {showAddSecondary ? "Cancel" : "+ Add Caretaker"}
                </button>
              )}
            </div>
          </div>

          {/* Add Caretaker Form */}
          {showAddSecondary && (
            <AddSecondaryCaretakerForm
              childOptions={children}
              onCancel={() => setShowAddSecondary(false)}
              onSaved={handleSecondaryAdded}
            />
          )}

          {/* List of Secondary Caretakers */}
          {secondaryCaretakers.length > 0 ? (
            <div className="mt-6 space-y-4">
              {secondaryCaretakers.map((person) => (
                <div
                  key={person.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">
                        {person.firstName} {person.lastName}
                      </p>
                      {person.relationship && (
                        <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {person.relationship}
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                      <span className="font-semibold text-slate-600">Authorized for:</span>
                      {person.authorizedChildren.map((ch) => (
                        <span key={ch.id} className="rounded-md bg-white px-2 py-0.5 font-semibold text-slate-800 border border-slate-200">
                          {ch.name}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      <span>Email: {person.email || "N/A"}</span>
                      {person.phone && <span>Phone: {person.phone}</span>}
                      {formatSecondaryAddress(person) && <span>Address: {formatSecondaryAddress(person)}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={() => openEdit(person)}
                      className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:border-red-300 hover:text-red-700"
                    >
                      View & Edit Profile
                    </button>
                    <button
                      onClick={() => setRemoving(person)}
                      className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
              No additional authorized caretakers added yet. Click &quot;+ Add Caretaker&quot; above to authorize a secondary caretaker.
            </div>
          )}
        </div>

        {/* Archived Secondary Caretakers Card */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Archived Secondary Caretakers</h3>
              <p className="mt-1 text-sm text-slate-500">
                Caretakers you removed from all of your children. Their records are kept, and you can restore their access.
              </p>
            </div>
            <div>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                {archived.length} Archived
              </span>
            </div>
          </div>

          {archived.length > 0 ? (
            <div className="mt-6 space-y-4">
              {archived.map((person) => (
                <div
                  key={person.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-slate-900">
                        {person.firstName} {person.lastName}
                      </p>
                      <span className="rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                        Archived
                      </span>
                      {person.relationship && (
                        <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {person.relationship}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      Previously authorized for:{" "}
                      <span className="font-semibold text-slate-700">{person.formerChildren.map((ch) => ch.name).join(", ")}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                      {person.email && <span>Email: {person.email}</span>}
                      {person.phone && <span>Phone: {person.phone}</span>}
                      {formatSecondaryAddress(person) && <span>Address: {formatSecondaryAddress(person)}</span>}
                      {person.archivedAt && <span>Archived date: {person.archivedAt}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={() => handleRestoreSecondary(person)}
                      className="rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                    >
                      Restore Authorization
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
              No archived secondary caretakers. Removed secondary caretakers will automatically appear here.
            </div>
          )}
        </div>
      </section>

      {removing && (
        <RemoveSecondaryCaretakerModal
          person={removing}
          onCancel={() => setRemoving(null)}
          onConfirm={handleRemove}
        />
      )}

      {editing && (
        <EditSecondaryCaretakerModal
          person={editing}
          childOptions={children}
          onClose={() => setEditing(null)}
          onSaved={handleEditSaved}
        />
      )}
    </main>
  );
}
