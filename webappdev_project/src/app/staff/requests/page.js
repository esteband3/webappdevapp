"use client";
import { useEffect, useState } from "react";
import {
  approveAddChild,
  approveRemoveChild,
  getChildRequests,
  rejectChildRequest
} from "../../../utils/staffStorage";

export default function Requests() {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState("");
  const [confirm, setConfirm] = useState(null);

  // Search state for Add and Remove requests
  const [addSearchTerm, setAddSearchTerm] = useState("");
  const [removeSearchTerm, setRemoveSearchTerm] = useState("");

  // Pagination for Add and Remove requests
  const [addCurrentPage, setAddCurrentPage] = useState(1);
  const [removeCurrentPage, setRemoveCurrentPage] = useState(1);
  const itemsPerPage = 2;

  useEffect(() => {
    setRequests(getChildRequests());
  }, []);

  const refresh = () => setRequests(getChildRequests());

  const action = (type, id) => {
    const r =
      type === "approveAdd"
        ? approveAddChild(id)
        : type === "approveRemove"
        ? approveRemoveChild(id)
        : rejectChildRequest(id);
    setConfirm(null);
    refresh();
    setMessage(
      r
        ? `${r.firstName} ${r.lastName} request was ${
            type.startsWith("approve") ? "approved" : "rejected"
          }.`
        : "Request processed."
    );
  };

  const handleAddSearch = (e) => {
    setAddSearchTerm(e.target.value);
    setAddCurrentPage(1);
  };

  const handleRemoveSearch = (e) => {
    setRemoveSearchTerm(e.target.value);
    setRemoveCurrentPage(1);
  };

  const addRequests = requests.filter((r) => {
    if (r.type !== "ADD") return false;
    if (!addSearchTerm.trim()) return true;
    const term = addSearchTerm.toLowerCase();
    return (
      r.firstName?.toLowerCase().includes(term) ||
      r.lastName?.toLowerCase().includes(term) ||
      r.primaryFirstName?.toLowerCase().includes(term) ||
      r.primaryLastName?.toLowerCase().includes(term) ||
      r.primaryEmail?.toLowerCase().includes(term) ||
      r.notes?.toLowerCase().includes(term)
    );
  });

  const removeRequests = requests.filter((r) => {
    if (r.type !== "REMOVE") return false;
    if (!removeSearchTerm.trim()) return true;
    const term = removeSearchTerm.toLowerCase();
    return (
      r.firstName?.toLowerCase().includes(term) ||
      r.lastName?.toLowerCase().includes(term) ||
      r.primaryFirstName?.toLowerCase().includes(term) ||
      r.primaryLastName?.toLowerCase().includes(term) ||
      r.reason?.toLowerCase().includes(term)
    );
  });

  const addTotalPages = Math.max(1, Math.ceil(addRequests.length / itemsPerPage));
  const removeTotalPages = Math.max(1, Math.ceil(removeRequests.length / itemsPerPage));

  useEffect(() => {
    if (addCurrentPage > addTotalPages) {
      setAddCurrentPage(addTotalPages);
    }
  }, [addRequests.length, addTotalPages, addCurrentPage]);

  useEffect(() => {
    if (removeCurrentPage > removeTotalPages) {
      setRemoveCurrentPage(removeTotalPages);
    }
  }, [removeRequests.length, removeTotalPages, removeCurrentPage]);

  const currentAddRequests = addRequests.slice(
    (addCurrentPage - 1) * itemsPerPage,
    addCurrentPage * itemsPerPage
  );

  const currentRemoveRequests = removeRequests.slice(
    (removeCurrentPage - 1) * itemsPerPage,
    removeCurrentPage * itemsPerPage
  );

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Child Requests</h1>
        <p className="mt-1 text-slate-500">
          Review caretaker requests before adding or removing a child.
        </p>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* LEFT COLUMN: ADD REQUESTS */}
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-emerald-500"></span>
              <h2 className="text-xl font-bold text-slate-900">Add Child Requests</h2>
            </div>
            <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
              {addRequests.length} pending
            </span>
          </div>

          {/* Search bar for Add Requests */}
          <div className="relative">
            <input
              type="text"
              value={addSearchTerm}
              onChange={handleAddSearch}
              placeholder="Search add requests by child or caretaker name..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
            <span className="absolute left-3 top-2.5 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </span>
          </div>

          {addRequests.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              {addSearchTerm.trim()
                ? `No add child requests matching "${addSearchTerm}".`
                : "No pending add child requests."}
            </div>
          ) : (
            <>
              {currentAddRequests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                          ADD CHILD
                        </span>
                        <span className="text-xs text-slate-400">
                          Submitted {r.submittedAt}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-slate-900">
                        {r.firstName} {r.lastName}
                      </h3>
                      <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                        <p>
                          <b>Date of birth:</b> {r.dob}
                        </p>
                        <p>
                          <b>Primary caretaker:</b> {r.primaryFirstName}{" "}
                          {r.primaryLastName}
                        </p>
                        <p>
                          <b>Email:</b> {r.primaryEmail}
                        </p>
                        <p>
                          <b>Other caretakers:</b>{" "}
                          {r.otherCaretakers?.length || 0}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                      {confirm === r.id ? (
                        <>
                          <span className="self-center text-xs font-semibold text-red-600">
                            Are you sure?
                          </span>
                          <button
                            onClick={() => action("approveAdd", r.id)}
                            className="rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setConfirm(null)}
                            className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => setConfirm(r.id)}
                            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => action("reject", r.id)}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {addTotalPages > 1 && (
                <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Showing {currentAddRequests.length} of {addRequests.length} (Page {addCurrentPage} of {addTotalPages})
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setAddCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={addCurrentPage === 1}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        addCurrentPage === 1
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Prev
                    </button>
                    {Array.from({ length: addTotalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setAddCurrentPage(page)}
                        className={`h-7 min-w-7 rounded-lg px-2 text-xs font-semibold transition ${
                          addCurrentPage === page
                            ? "bg-red-700 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setAddCurrentPage((p) => Math.min(addTotalPages, p + 1))}
                      disabled={addCurrentPage === addTotalPages}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        addCurrentPage === addTotalPages
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* RIGHT COLUMN: REMOVE REQUESTS */}
        <div className="space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-red-500"></span>
              <h2 className="text-xl font-bold text-slate-900">Remove Child Requests</h2>
            </div>
            <span className="rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold text-red-800">
              {removeRequests.length} pending
            </span>
          </div>

          {/* Search bar for Remove Requests */}
          <div className="relative">
            <input
              type="text"
              value={removeSearchTerm}
              onChange={handleRemoveSearch}
              placeholder="Search remove requests by child, caretaker, or reason..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
            <span className="absolute left-3 top-2.5 text-slate-400">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
            </span>
          </div>

          {removeRequests.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-slate-500">
              {removeSearchTerm.trim()
                ? `No remove child requests matching "${removeSearchTerm}".`
                : "No pending remove child requests."}
            </div>
          ) : (
            <>
              {currentRemoveRequests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-4">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-800">
                          REMOVE CHILD
                        </span>
                        <span className="text-xs text-slate-400">
                          Submitted {r.submittedAt}
                        </span>
                      </div>
                      <h3 className="mt-3 text-lg font-bold text-slate-900">
                        {r.firstName} {r.lastName}
                      </h3>
                      <div className="mt-3 text-sm text-slate-600">
                        <p>
                          <b>Primary caretaker:</b> {r.primaryFirstName}{" "}
                          {r.primaryLastName}
                        </p>
                        <p className="mt-1">
                          <b>Reason:</b> {r.reason}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                      {confirm === r.id ? (
                        <>
                          <span className="self-center text-xs font-semibold text-red-600">
                            Are you sure?
                          </span>
                          <button
                            onClick={() => action("approveRemove", r.id)}
                            className="rounded-lg bg-red-700 px-3 py-2 text-xs font-bold text-white"
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setConfirm(null)}
                            className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            onClick={() => setConfirm(r.id)}
                            className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => action("reject", r.id)}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {removeTotalPages > 1 && (
                <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Showing {currentRemoveRequests.length} of {removeRequests.length} (Page {removeCurrentPage} of {removeTotalPages})
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setRemoveCurrentPage((p) => Math.max(1, p - 1))}
                      disabled={removeCurrentPage === 1}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        removeCurrentPage === 1
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Prev
                    </button>
                    {Array.from({ length: removeTotalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => setRemoveCurrentPage(page)}
                        className={`h-7 min-w-7 rounded-lg px-2 text-xs font-semibold transition ${
                          removeCurrentPage === page
                            ? "bg-red-700 text-white"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                    <button
                      onClick={() => setRemoveCurrentPage((p) => Math.min(removeTotalPages, p + 1))}
                      disabled={removeCurrentPage === removeTotalPages}
                      className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
                        removeCurrentPage === removeTotalPages
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </main>
  );
}
