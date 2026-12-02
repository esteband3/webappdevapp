"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ChildNotFound from "../../../../../components/caretaker/ChildNotFound";
import EditSecondaryCaretakerModal from "../../../../../components/caretaker/EditSecondaryCaretakerModal";
import RemoveSecondaryCaretakerModal from "../../../../../components/caretaker/RemoveSecondaryCaretakerModal";
import StatusMessage from "../../../../../components/caretaker/StatusMessage";
import { getAuth } from "../../../../../utils/authStorage";
import { formatSecondaryAddress } from "../../../../../utils/caretakerFormat";
import { getAuthorizedChildIds, getChildrenForCaretaker, removeSecondaryCaretaker } from "../../../../../utils/caretakerStorage";

export default function ChildCaretakers() {
  const { id } = useParams();
  const [auth] = useState(() => getAuth());
  const [children, setChildren] = useState(() => getChildrenForCaretaker(auth));
  const [editing, setEditing] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [message, setMessage] = useState("");

  const child = children.find((c) => c.id === id);

  const refresh = () => setChildren(getChildrenForCaretaker(auth));

  const openEdit = (person) => {
    setMessage("");
    setEditing({ ...person, authorizedChildIds: getAuthorizedChildIds(children, person) });
  };

  const handleEditSaved = () => {
    refresh();
    setEditing(null);
    setMessage("Secondary caretaker profile and child authorizations updated successfully.");
  };

  const handleRemove = (index) => {
    removeSecondaryCaretaker(id, index);
    refresh();
    setRemoving(null);
    setMessage(`Secondary caretaker removed from ${child?.firstName}'s authorized list.`);
  };

  if (!child) return <ChildNotFound />;

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <StatusMessage message={message} />
      <section className="max-w-4xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Link href={`/caretaker/children/${child.id}`} className="mb-2 inline-block text-sm font-semibold text-red-700">
                ← Back to Child Profile
              </Link>
              <h2 className="text-2xl font-bold text-slate-900">
                Authorized Caretakers: {child.firstName} {child.lastName}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Secondary caretakers authorized to drop off or pick up {child.firstName}. To add a new secondary caretaker, please visit{" "}
                <Link href="/caretaker/profile" className="font-semibold text-red-700 underline">
                  My Profile
                </Link>.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            {(child.otherCaretakers || []).map((person, index) => (
              <div key={`${person.firstName}-${index}`} className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-bold text-slate-900">{person.firstName} {person.lastName}</p>
                    {person.relationship && (
                      <span className="rounded-md bg-slate-200/70 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                        {person.relationship}
                      </span>
                    )}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-600">
                    <span>Email: {person.email || "N/A"}</span>
                    {person.phone && <span>Phone: {person.phone}</span>}
                    {formatSecondaryAddress(person) && <span>Address: {formatSecondaryAddress(person)}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEdit(person)}
                    className="rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-red-300 hover:text-red-700"
                  >
                    Edit Profile
                  </button>
                  <button
                    onClick={() => setRemoving({ person, index })}
                    className="rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {(!child.otherCaretakers || child.otherCaretakers.length === 0) && (
              <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-500">
                No secondary caretakers are currently authorized for {child.firstName}. You can add secondary caretakers under{" "}
                <Link href="/caretaker/profile" className="font-semibold text-red-700 underline">
                  My Profile
                </Link>.
              </div>
            )}
          </div>
        </div>
      </section>

      {removing && (
        <RemoveSecondaryCaretakerModal
          person={removing.person}
          childName={child.firstName}
          onCancel={() => setRemoving(null)}
          onConfirm={() => handleRemove(removing.index)}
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
