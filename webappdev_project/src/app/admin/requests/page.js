"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import AdminNavBar from "../../../components/adminNavBar";
import {
  getPendingRequests,
  approveAddRequest,
  rejectAddRequest,
  approveRemoveRequest,
  rejectRemoveRequest
} from "../../../utils/requestStorage";

export default function PendingRequestsPage() {
  const [requests, setRequests] = useState({
    addRequests: [],
    removeRequests: []
  });

  const [feedback, setFeedback] = useState(null);

  // Pagination for Add Requests
  const [addCurrentPage, setAddCurrentPage] = useState(1);

  // Pagination for Remove Requests
  const [removeCurrentPage, setRemoveCurrentPage] = useState(1);

  const requestsPerPage = 5;

  // Load requests when the page opens
  useEffect(() => {
    setRequests(getPendingRequests());
  }, []);

  // --------------------------------------------------
  // APPROVE / REJECT FUNCTIONS
  // --------------------------------------------------

  const handleApproveAdd = (id) => {
    const result = approveAddRequest(id);

    setRequests(result.pending || getPendingRequests());

    // Make sure the page does not go past the available pages
    setAddCurrentPage(1);

    if (result.createdUser) {
      setFeedback({
        type: "success",
        message: `${result.createdUser.firstName} ${result.createdUser.lastName} was added to active directory with username: `,
        highlight: result.createdUser.username,
        link: "/admin/users",
        linkText: "View in Active Directory"
      });
    }
  };

  const handleRejectAdd = (id) => {
    const updated = rejectAddRequest(id);

    setRequests(updated);

    setAddCurrentPage(1);

    setFeedback({
      type: "info",
      message: "Add user request rejected and logged to Request History.",
      link: "/admin/requests/history",
      linkText: "View History"
    });
  };

  const handleApproveRemove = (id) => {
    const updated = approveRemoveRequest(id);

    setRequests(updated);

    setRemoveCurrentPage(1);

    setFeedback({
      type: "amber",
      message: "Removal approved. Account transferred to Archived Users.",
      link: "/admin/archive",
      linkText: "View Archive"
    });
  };

  const handleRejectRemove = (id) => {
    const updated = rejectRemoveRequest(id);

    setRequests(updated);

    setRemoveCurrentPage(1);

    setFeedback({
      type: "info",
      message: "Removal request rejected; user remains active.",
      link: "/admin/users",
      linkText: "View Active Users"
    });
  };

  // --------------------------------------------------
  // REQUEST COUNTS
  // --------------------------------------------------

  const addCount = requests.addRequests.length;
  const removeCount = requests.removeRequests.length;
  const totalPending = addCount + removeCount;

  // --------------------------------------------------
  // ADD REQUEST PAGINATION
  // --------------------------------------------------

  const addTotalPages = Math.max(
    1,
    Math.ceil(addCount / requestsPerPage)
  );

  const addStartIndex =
    (addCurrentPage - 1) * requestsPerPage;

  const currentAddRequests = requests.addRequests.slice(
    addStartIndex,
    addStartIndex + requestsPerPage
  );

  // --------------------------------------------------
  // REMOVE REQUEST PAGINATION
  // --------------------------------------------------

  const removeTotalPages = Math.max(
    1,
    Math.ceil(removeCount / requestsPerPage)
  );

  const removeStartIndex =
    (removeCurrentPage - 1) * requestsPerPage;

  const currentRemoveRequests = requests.removeRequests.slice(
    removeStartIndex,
    removeStartIndex + requestsPerPage
  );

  // Make sure Add page is still valid after requests change
  useEffect(() => {
    if (addCurrentPage > addTotalPages) {
      setAddCurrentPage(addTotalPages);
    }
  }, [addCurrentPage, addTotalPages]);

  // Make sure Remove page is still valid after requests change
  useEffect(() => {
    if (removeCurrentPage > removeTotalPages) {
      setRemoveCurrentPage(removeTotalPages);
    }
  }, [removeCurrentPage, removeTotalPages]);

  // --------------------------------------------------
  // PAGE NAVIGATION
  // --------------------------------------------------

  const goToPreviousAddPage = () => {
    if (addCurrentPage > 1) {
      setAddCurrentPage(addCurrentPage - 1);
    }
  };

  const goToNextAddPage = () => {
    if (addCurrentPage < addTotalPages) {
      setAddCurrentPage(addCurrentPage + 1);
    }
  };

  const goToPreviousRemovePage = () => {
    if (removeCurrentPage > 1) {
      setRemoveCurrentPage(removeCurrentPage - 1);
    }
  };

  const goToNextRemovePage = () => {
    if (removeCurrentPage < removeTotalPages) {
      setRemoveCurrentPage(removeCurrentPage + 1);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <AdminNavBar />

      <div className="mx-auto max-w-7xl px-6 py-10">

        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="text-3xl font-bold text-slate-900">
              Pending User Requests
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Review and manage user account additions and removal requests.
            </p>
          </div>

          <Link
            href="/admin/requests/history"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100"
          >
            View Request History

            {/* Right Arrow SVG */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path
                fillRule="evenodd"
                d="M1 8a.5.5 0 0 1 .5-.5h11.793L10.146 4.354a.5.5 0 1 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8"
              />
            </svg>
          </Link>

        </div>

        {/* --------------------------------------------------
            ACTION FEEDBACK
        -------------------------------------------------- */}

        {feedback && (
          <div
            className={`mb-8 flex items-center justify-between rounded-2xl border p-5 shadow-sm transition ${
              feedback.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-950"
                : feedback.type === "amber"
                  ? "border-amber-200 bg-amber-50 text-amber-950"
                  : "border-blue-200 bg-blue-50 text-blue-950"
            }`}
          >

            <div className="flex items-center gap-3">

              {/* Feedback Icon */}
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70">

                {feedback.type === "success" ? (
                  /* Check SVG */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M13.485 1.929a.75.75 0 0 1 .086 1.057l-7 8a.75.75 0 0 1-1.08.02l-3.5-3.5a.75.75 0 1 1 1.06-1.06l2.934 2.934 6.47-7.395a.75.75 0 0 1 1.03-.056" />
                  </svg>
                ) : feedback.type === "amber" ? (
                  /* Archive SVG */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M0 2.5A1.5 1.5 0 0 1 1.5 1h13A1.5 1.5 0 0 1 16 2.5v2A1.5 1.5 0 0 1 14.5 6h-13A1.5 1.5 0 0 1 0 4.5z" />
                    <path d="M1 6.5V14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6.5H1Zm5 2h4a.5.5 0 0 1 0 1H6a.5.5 0 0 1 0-1Z" />
                  </svg>
                ) : (
                  /* Information SVG */
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="17"
                    height="17"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M8.93 6.588 8 6.588V5.5h1V4.412H7V5.5h1v1.088h-.93v.825H8v2.175H7v.825h3v-.825H9V7.413h-.07z" />
                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m0-1A7 7 0 1 1 8 1a7 7 0 0 1 0 14" />
                  </svg>
                )}

              </span>

              <p className="text-sm font-medium">

                {feedback.message}

                {feedback.highlight && (
                  <span className="ml-1 rounded border border-emerald-300 bg-white/80 px-2 py-0.5 font-mono font-bold">
                    {feedback.highlight}
                  </span>
                )}

              </p>

            </div>

            {feedback.link && (
              <Link
                href={feedback.link}
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                {feedback.linkText}

                {/* Right Arrow SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="12"
                  height="12"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M1 8a.5.5 0 0 1 .5-.5h11.793l-3.147-3.146a.5.5 0 0 1 .708-.708l4 4a.5.5 0 0 1 0 .708l-4 4a.5.5 0 0 1-.708-.708L13.293 8.5H1.5A.5.5 0 0 1 1 8"
                  />
                </svg>
              </Link>
            )}

          </div>
        )}

        {/* --------------------------------------------------
            METRICS
        -------------------------------------------------- */}

        <div className="mb-10 grid grid-cols-1 gap-5 sm:grid-cols-3">

          {/* Total Pending */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Total Pending
              </span>

              <span className="rounded-full bg-slate-100 p-2 text-slate-600">

                {/* Bell SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2M8 1.918l-.797.161A4 4 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4 4 0 0 0-3.203-3.92zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5 5 0 0 1 13 6c0 .88.32 4.2 1.22 6" />
                </svg>

              </span>

            </div>

            <p className="mt-2 text-3xl font-bold text-slate-900">
              {totalPending}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Requests requiring administrator decision
            </p>

          </div>

          {/* Waiting to be Added */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Waiting to be Added
              </span>

              <span className="rounded-full bg-emerald-50 p-2 text-emerald-600">

                {/* Clipboard Plus SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M8 7a.5.5 0 0 1 .5.5V9H10a.5.5 0 0 1 0 1H8.5v1.5a.5.5 0 0 1-1 0V10H6a.5.5 0 0 1 0-1h1.5V7.5A.5.5 0 0 1 8 7"
                  />
                  <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z" />
                  <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5z" />
                </svg>

              </span>

            </div>

            <p className="mt-2 text-3xl font-bold text-emerald-700">
              {addCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              New user account applications
            </p>

          </div>

          {/* Waiting to be Removed */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">

            <div className="flex items-center justify-between">

              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Waiting to be Removed
              </span>

              <span className="rounded-full bg-red-50 p-2 text-red-600">

                {/* Clipboard X SVG */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  viewBox="0 0 16 16"
                >
                  <path
                    fillRule="evenodd"
                    d="M6.146 7.146a.5.5 0 0 1 .708 0L8 8.293l1.146-1.147a.5.5 0 1 1 .708.708L8.707 9l1.147 1.146a.5.5 0 0 1-.708.708L8 9.707l-1.146 1.147a.5.5 0 0 1-.708-.708L7.293 9 6.146 7.854a.5.5 0 0 1 0-.708"
                  />
                  <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z" />
                  <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5z" />
                </svg>

              </span>

            </div>

            <p className="mt-2 text-3xl font-bold text-red-700">
              {removeCount}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Accounts pending removal to archive
            </p>

          </div>

        </div>

        {/* --------------------------------------------------
            TWO COLUMN REQUEST AREA
        -------------------------------------------------- */}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">

          {/* ==================================================
              LEFT: ADD REQUESTS
          ================================================== */}

          <div className="space-y-5">

            {/* Section Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">

              <div className="flex items-center gap-2">

                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800">

                  {/* Clipboard Plus SVG */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8 7a.5.5 0 0 1 .5.5V9H10a.5.5 0 0 1 0 1H8.5v1.5a.5.5 0 0 1-1 0V10H6a.5.5 0 0 1 0-1h1.5V7.5A.5.5 0 0 1 8 7"
                    />
                    <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z" />
                    <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5z" />
                  </svg>

                </span>

                <h3 className="text-xl font-bold text-slate-900">
                  Users Waiting to be Added
                </h3>

              </div>

              <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-bold text-emerald-800">
                {addCount} Pending
              </span>

            </div>

            {/* No Add Requests */}
            {addCount === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 text-center">

                <span className="inline-flex items-center justify-center text-slate-500">

                  {/* Check Square SVG */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z" />
                    <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.992 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093z" />
                  </svg>

                </span>

                <p className="mt-2 font-bold text-slate-800">
                  No pending add user requests
                </p>

                <p className="text-xs text-slate-500">
                  All new user registrations have been processed.
                </p>

              </div>
            ) : (
              <>
                {/* Current Add Requests */}
                {currentAddRequests.map((req) => (
                  <div
                    key={req.id}
                    className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-emerald-200"
                  >

                    {/* Request Header */}
                    <div className="flex items-start justify-between">

                      <div>

                        <h4 className="text-lg font-bold text-slate-900">
                          {req.firstName} {req.lastName}
                        </h4>

                        <span
                          className={`mt-1 inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            req.userType === "Staff Member"
                              ? "bg-blue-100 text-blue-800"
                              : "bg-emerald-100 text-emerald-800"
                          }`}
                        >
                          Requested: {req.userType}
                        </span>

                      </div>

                      <span className="text-xs text-slate-400">
                        Submitted {req.submittedAt}
                      </span>

                    </div>

                    {/* Request Information */}
                    <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 sm:grid-cols-2">

                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Email
                        </span>

                        <span className="font-medium text-slate-900">
                          {req.email}
                        </span>
                      </div>

                      <div>
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Phone
                        </span>

                        <span className="font-medium text-slate-900">
                          {req.phone}
                        </span>
                      </div>

                      <div className="sm:col-span-2">
                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Address
                        </span>

                        <span className="font-medium text-slate-900">
                          {req.street}, {req.city}, {req.state} {req.zipCode}
                        </span>
                      </div>

                      {req.notes && (
                        <div className="border-t border-slate-200/60 pt-1 italic text-slate-600 sm:col-span-2">
                          "{req.notes}"
                        </div>
                      )}

                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2">

                      <button
                        onClick={() => handleApproveAdd(req.id)}
                        className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                      >
                        <span className="inline-flex items-center justify-center gap-2">

                          {/* Check SVG */}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M13.485 1.929a.75.75 0 0 1 .086 1.057l-7 8a.75.75 0 0 1-1.08.02l-3.5-3.5a.75.75 0 1 1 1.06-1.06l2.934 2.934 6.47-7.395a.75.75 0 0 1 1.03-.056" />
                          </svg>

                          Approve & Add User
                        </span>
                      </button>

                      <button
                        onClick={() => handleRejectAdd(req.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                      >

                        {/* X SVG */}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          fill="currentColor"
                          viewBox="0 0 16 16"
                        >
                          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                        </svg>

                        Reject
                      </button>

                    </div>

                  </div>
                ))}

                {/* Add Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">

                  <p className="text-sm text-slate-500">
                    Show{" "}
                    <span className="font-semibold text-slate-800">
                      {currentAddRequests.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-800">
                      {addCount}
                    </span>{" "}
                    requests
                  </p>

                  <div className="flex items-center gap-2">

                    {/* Previous */}
                    <button
                      onClick={goToPreviousAddPage}
                      disabled={addCurrentPage === 1}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        addCurrentPage === 1
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >

                      {/* Left Chevron SVG */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="11"
                        height="11"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path
                          fillRule="evenodd"
                          d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0"
                        />
                      </svg>

                      Previous
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">

                      {Array.from(
                        { length: addTotalPages },
                        (_, index) => index + 1
                      ).map((page) => (
                        <button
                          key={page}
                          onClick={() => setAddCurrentPage(page)}
                          className={`h-9 min-w-9 rounded-lg px-3 text-xs font-semibold transition ${
                            addCurrentPage === page
                              ? "bg-red-700 text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                    </div>

                    {/* Next */}
                    <button
                      onClick={goToNextAddPage}
                      disabled={addCurrentPage === addTotalPages}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        addCurrentPage === addTotalPages
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Next

                      {/* Right Chevron SVG */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="11"
                        height="11"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                        />
                      </svg>
                    </button>

                  </div>
                </div>
              </>
            )}

          </div>

          {/* ==================================================
              RIGHT: REMOVE REQUESTS
          ================================================== */}

          <div className="space-y-5">

            {/* Section Header */}
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">

              <div className="flex items-center gap-2">

                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-red-100 text-red-800">

                  {/* Clipboard X SVG */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path
                      fillRule="evenodd"
                      d="M6.146 7.146a.5.5 0 0 1 .708 0L8 8.293l1.146-1.147a.5.5 0 1 1 .708.708L8.707 9l1.147 1.146a.5.5 0 0 1-.708.708L8 9.707l-1.146 1.147a.5.5 0 0 1-.708-.708L7.293 9 6.146 7.854a.5.5 0 0 1 0-.708"
                    />
                    <path d="M4 1.5H3a2 2 0 0 0-2 2V14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V3.5a2 2 0 0 0-2-2h-1v1h1a1 1 0 0 1 1 1V14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V3.5a1 1 0 0 1 1-1h1z" />
                    <path d="M9.5 1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-3a.5.5 0 0 1-.5-.5v-1a.5.5 0 0 1 .5-.5z" />
                  </svg>

                </span>

                <h3 className="text-xl font-bold text-slate-900">
                  Users Waiting to be Removed
                </h3>

              </div>

              <span className="rounded-full bg-red-100 px-3 py-0.5 text-xs font-bold text-red-800">
                {removeCount} Pending
              </span>

            </div>

            {/* No Remove Requests */}
            {removeCount === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-8 text-center">

                <span className="inline-flex items-center justify-center text-slate-500">

                  {/* Archive SVG */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="32"
                    height="32"
                    fill="currentColor"
                    viewBox="0 0 16 16"
                  >
                    <path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1M.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8z" />
                  </svg>

                </span>

                <p className="mt-2 font-bold text-slate-800">
                  No pending remove user requests
                </p>

                <p className="text-xs text-slate-500">
                  No active accounts marked for removal.
                </p>

              </div>
            ) : (
              <>
                {/* Current Remove Requests */}
                {currentRemoveRequests.map((req) => (
                  <div
                    key={req.id}
                    className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition hover:border-red-200"
                  >

                    {/* Request Header */}
                    <div className="flex items-start justify-between">

                      <div>

                        <h4 className="text-lg font-bold text-slate-900">
                          {req.firstName} {req.lastName}
                        </h4>

                        <span className="block font-mono text-xs text-slate-500">
                          @{req.username}
                        </span>

                      </div>

                      <span className="text-xs text-slate-400">
                        Requested {req.submittedAt}
                      </span>

                    </div>

                    {/* Request Information */}
                    <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">

                      <div className="flex justify-between">

                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          User Role:
                        </span>

                        <span className="font-medium text-slate-900">
                          {req.userType}
                        </span>

                      </div>

                      <div className="flex justify-between">

                        <span className="text-[10px] font-semibold uppercase text-slate-400">
                          Email:
                        </span>

                        <span className="font-medium text-slate-900">
                          {req.email}
                        </span>

                      </div>

                      <div className="border-t border-slate-200/60 pt-2">

                        <span className="block text-[10px] font-semibold uppercase text-slate-400">
                          Reason for Removal:
                        </span>

                        <p className="mt-0.5 font-medium text-slate-800">
                          "{req.reason || "Account removal requested by administrator."}"
                        </p>

                      </div>

                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 pt-2">

                      <button
                        onClick={() => handleApproveRemove(req.id)}
                        className="flex-1 rounded-xl bg-red-700 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-800"
                      >
                        <span className="inline-flex items-center justify-center gap-2">

                          {/* Archive SVG */}
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                          >
                            <path d="M12.643 15C13.979 15 15 13.845 15 12.5V5H1v7.5C1 13.845 2.021 15 3.357 15zM5.5 7h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1 0-1M.8 1a.8.8 0 0 0-.8.8V3a.8.8 0 0 0 .8.8h14.4A.8.8 0 0 0 16 3V1.8a.8.8 0 0 0-.8-.8z" />
                          </svg>

                          Approve & Archive User
                        </span>
                      </button>

                      <button
                        onClick={() => handleRejectRemove(req.id)}
                        className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                      >

                        {/* X SVG */}
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="13"
                          height="13"
                          fill="currentColor"
                          viewBox="0 0 16 16"
                        >
                          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708"
                          />
                        </svg>

                        Reject
                      </button>

                    </div>

                  </div>
                ))}

                {/* Remove Pagination */}
                <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">

                  <p className="text-sm text-slate-500">
                    Show{" "}
                    <span className="font-semibold text-slate-800">
                      {currentRemoveRequests.length}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-slate-800">
                      {removeCount}
                    </span>{" "}
                    requests
                  </p>

                  <div className="flex items-center gap-2">

                    {/* Previous */}
                    <button
                      onClick={goToPreviousRemovePage}
                      disabled={removeCurrentPage === 1}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        removeCurrentPage === 1
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >

                      {/* Left Chevron SVG */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="11"
                        height="11"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path
                          fillRule="evenodd"
                          d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0"
                        />
                      </svg>

                      Previous
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">

                      {Array.from(
                        { length: removeTotalPages },
                        (_, index) => index + 1
                      ).map((page) => (
                        <button
                          key={page}
                          onClick={() => setRemoveCurrentPage(page)}
                          className={`h-9 min-w-9 rounded-lg px-3 text-xs font-semibold transition ${
                            removeCurrentPage === page
                              ? "bg-red-700 text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {page}
                        </button>
                      ))}

                    </div>

                    {/* Next */}
                    <button
                      onClick={goToNextRemovePage}
                      disabled={removeCurrentPage === removeTotalPages}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition ${
                        removeCurrentPage === removeTotalPages
                          ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                          : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                      }`}
                    >
                      Next

                      {/* Right Chevron SVG */}
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="11"
                        height="11"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path
                          fillRule="evenodd"
                          d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708"
                        />
                      </svg>
                    </button>

                  </div>
                </div>
              </>
            )}

          </div>

        </div>
      </div>
    </main>
  );
}