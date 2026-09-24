"use client";

import { useEffect, useMemo, useState, useRef } from "react";
import {
  getAttendance,
  getChildren,
  recordAttendance
} from "../../../utils/staffStorage";

export default function Attendance() {
  const [children, setChildren] = useState([]);
  const [records, setRecords] = useState([]);
  const [childId, setChildId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [caretaker, setCaretaker] = useState("");
  const [action, setAction] = useState("Drop-off");
  const [childSearch, setChildSearch] = useState("");
  const [day, setDay] = useState(new Date().toISOString().slice(0, 10));
  const [message, setMessage] = useState("");

  const dropdownRef = useRef(null);

  useEffect(() => {
    setChildren(getChildren());
    setRecords(getAttendance());
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selected = children.find((c) => c.id === childId);

  const selectChild = (id) => {
    setChildId(id);
    const c = children.find((ch) => ch.id === id);
    setSearchQuery(c ? `${c.firstName} ${c.lastName}` : "");
    setIsDropdownOpen(false);
    setCaretaker("");
  };

  const clearSelection = () => {
    setChildId("");
    setSearchQuery("");
    setIsDropdownOpen(false);
    setCaretaker("");
  };

  const authorizedCaretakers = useMemo(() => {
    if (!selected) return [];
    const list = [];
    if (selected.primaryCaretaker) {
      const name = `${selected.primaryCaretaker.firstName} ${selected.primaryCaretaker.lastName}`.trim();
      list.push({
        name,
        label: `${name} (Primary Caretaker)`
      });
    }
    if (selected.otherCaretakers && selected.otherCaretakers.length > 0) {
      selected.otherCaretakers.forEach((c) => {
        const name = `${c.firstName} ${c.lastName}`.trim();
        const rel = c.relationship ? ` (${c.relationship})` : " (Authorized)";
        list.push({
          name,
          label: `${name}${rel}`
        });
      });
    }
    return list;
  }, [selected]);

  const filteredChildren = children.filter((c) => {
    const term = searchQuery.toLowerCase().trim();
    if (!term) return true;
    const name = `${c.firstName} ${c.lastName}`.toLowerCase();
    return name.includes(term);
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setMessage("");
    if (!childId || !caretaker) {
      setMessage("Please select a child and choose an authorized caretaker.");
      return;
    }

    const r = recordAttendance({
      childId,
      childName: `${selected.firstName} ${selected.lastName}`,
      action,
      caretaker: caretaker
    });

    setRecords(getAttendance());
    setCaretaker("");
    setMessage(`${r.action} recorded for ${r.childName} at ${r.time}.`);
  };

  const childRecords = useMemo(
    () =>
      records.filter(
        (r) =>
          !childSearch ||
          r.childName.toLowerCase().includes(childSearch.toLowerCase())
      ),
    [records, childSearch]
  );

  const dayRecords = records.filter((r) => r.date === day);

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-7">
        <h1 className="text-3xl font-bold text-slate-900">Attendance</h1>
        <p className="mt-1 text-slate-500">
          Record drop-off and pickup activity and view attendance history.
        </p>
      </div>

      {message && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Record Attendance Section */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Record Attendance</h2>
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Child
              </label>
              <div className="relative" ref={dropdownRef}>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                      if (selected && `${selected.firstName} ${selected.lastName}` !== e.target.value) {
                        setChildId("");
                      }
                    }}
                    onFocus={() => setIsDropdownOpen(true)}
                    placeholder="Type to search child by name..."
                    className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-10 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
                  />
                  {/* Search SVG Icon */}
                  <span className="absolute left-3.5 text-slate-400">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="currentColor"
                      viewBox="0 0 16 16"
                    >
                      <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                    </svg>
                  </span>
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="absolute right-3.5 text-slate-400 hover:text-slate-600"
                      title="Clear selection"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        fill="currentColor"
                        viewBox="0 0 16 16"
                      >
                        <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                      </svg>
                    </button>
                  )}
                </div>

                {/* Floating Dropdown List */}
                {isDropdownOpen && (
                  <div className="absolute z-20 mt-1.5 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white py-2 shadow-lg animate-fadeIn">
                    {filteredChildren.length === 0 ? (
                      <div className="px-4 py-3 text-xs text-slate-400">
                        No children match "{searchQuery}"
                      </div>
                    ) : (
                      filteredChildren.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => selectChild(c.id)}
                          className={`flex w-full items-center justify-between px-4 py-2.5 text-sm transition hover:bg-slate-50 ${
                            childId === c.id ? "bg-red-50 font-bold text-red-700" : "text-slate-700"
                          }`}
                        >
                          <span>
                            {c.firstName} {c.lastName}
                          </span>
                          <span className="text-xs text-slate-400">
                            Primary: {c.primaryCaretaker?.firstName} {c.primaryCaretaker?.lastName}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Activity
              </label>
              <div className="grid grid-cols-2 gap-3">
                {["Drop-off", "Pick-up"].map((a) => (
                  <button
                    type="button"
                    key={a}
                    onClick={() => setAction(a)}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      action === a
                        ? "border-red-700 bg-red-50 text-red-700"
                        : "border-slate-300 text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">
                Authorized Caretaker
              </label>
              <select
                value={caretaker}
                onChange={(e) => setCaretaker(e.target.value)}
                disabled={!selected}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                required
              >
                <option value="">
                  {!selected
                    ? "Select a child first..."
                    : authorizedCaretakers.length === 0
                    ? "No authorized caretakers found"
                    : "Select authorized caretaker..."}
                </option>
                {authorizedCaretakers.map((c, idx) => (
                  <option key={idx} value={c.name}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <p className="text-xs text-slate-500">
              Select from the pre-approved list of authorized caretakers for the selected child.
            </p>

            <button className="w-full rounded-xl bg-red-700 py-3 font-semibold text-white shadow-sm transition hover:bg-red-800">
              Record {action}
            </button>
          </form>
        </section>

        {/* Attendance for a Day */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Attendance for a Day</h2>
          <div className="mt-4">
            <label className="mb-2 block text-sm font-semibold text-slate-800">
              Select date
            </label>
            <input
              type="date"
              value={day}
              onChange={(e) => setDay(e.target.value)}
              className="rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
            />
          </div>
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="py-3 px-3">Child</th>
                  <th className="py-3 px-3">Activity</th>
                  <th className="py-3 px-3">Time</th>
                  <th className="py-3 px-3">Caretaker</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dayRecords.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-semibold text-slate-800">{r.childName}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          r.action === "Drop-off"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-blue-100 text-blue-800"
                        }`}
                      >
                        {r.action}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{r.time}</td>
                    <td className="py-3 px-3 text-slate-600">{r.caretaker}</td>
                  </tr>
                ))}
                {!dayRecords.length && (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-500">
                      No attendance recorded for this date.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Child Attendance History */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Child Attendance History</h2>
        <div className="relative mt-4">
          <input
            value={childSearch}
            onChange={(e) => setChildSearch(e.target.value)}
            placeholder="Search child by name..."
            className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
          />
          <span className="absolute left-3.5 top-3.5 text-slate-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
            </svg>
          </span>
        </div>
        {childSearch.trim() ? (
          <div className="mt-4 overflow-x-auto">
            {childRecords.length > 0 ? (
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="py-3 px-3">Date</th>
                    <th className="py-3 px-3">Child</th>
                    <th className="py-3 px-3">Activity</th>
                    <th className="py-3 px-3">Time</th>
                    <th className="py-3 px-3">Caretaker</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {childRecords.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/50">
                      <td className="py-3 px-3 text-slate-600">{r.date}</td>
                      <td className="py-3 px-3 font-semibold text-slate-800">{r.childName}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                            r.action === "Drop-off"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-blue-100 text-blue-800"
                          }`}
                        >
                          {r.action}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{r.time}</td>
                      <td className="py-3 px-3 text-slate-600">{r.caretaker}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
                No attendance records found for "{childSearch}".
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center text-sm text-slate-500">
            Start typing a child's name to view their attendance history.
          </div>
        )}
      </section>
    </main>
  );
}
