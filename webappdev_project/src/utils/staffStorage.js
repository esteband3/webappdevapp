"use client";

const CHILDREN_KEY = "smart_children_children_v1";
const ATTENDANCE_KEY = "smart_children_attendance_v1";
const PAYMENTS_KEY = "smart_children_payments_v1";
const CHILD_REQUESTS_KEY = "smart_children_child_requests_v1";

const INITIAL_CHILDREN = [
  { id: "child_1", firstName: "Emma", lastName: "Johnson", dob: "2022-04-18", primaryCaretaker: { firstName: "John", lastName: "Smith" }, otherCaretakers: [{ firstName: "Linda", lastName: "Smith", relationship: "Grandmother" }] },
  { id: "child_2", firstName: "Noah", lastName: "Garcia", dob: "2021-11-03", primaryCaretaker: { firstName: "Alex", lastName: "Garcia" }, otherCaretakers: [] },
  { id: "child_3", firstName: "Sophia", lastName: "Davis", dob: "2023-01-27", primaryCaretaker: { firstName: "Alex", lastName: "Garcia" }, otherCaretakers: [{ firstName: "Carlos", lastName: "Garcia", relationship: "Guardian" }] },
  { id: "child_4", firstName: "Mia", lastName: "Wilson", dob: "2022-08-09", primaryCaretaker: { firstName: "John", lastName: "Smith" }, otherCaretakers: [] },
  { id: "child_5", firstName: "Liam", lastName: "Brown", dob: "2021-06-22", primaryCaretaker: { firstName: "Alex", lastName: "Garcia" }, otherCaretakers: [] },
  { id: "child_6", firstName: "Olivia", lastName: "Miller", dob: "2023-02-14", primaryCaretaker: { firstName: "John", lastName: "Smith" }, otherCaretakers: [] },
];

const INITIAL_ATTENDANCE = [
  { id: "att_1", childId: "child_1", childName: "Emma Johnson", action: "Drop-off", date: "2026-09-15", time: "07:42 AM", caretaker: "John Smith" },
  { id: "att_2", childId: "child_1", childName: "Emma Johnson", action: "Pick-up", date: "2026-09-14", time: "04:58 PM", caretaker: "John Smith" },
  { id: "att_3", childId: "child_2", childName: "Noah Garcia", action: "Drop-off", date: "2026-09-15", time: "08:05 AM", caretaker: "Alex Garcia" },
  { id: "att_4", childId: "child_2", childName: "Noah Garcia", action: "Pick-up", date: "2026-09-12", time: "05:12 PM", caretaker: "Alex Garcia" },
];

const INITIAL_PAYMENTS = [
  { id: "pay_1", childId: "child_1", childName: "Emma Johnson", primaryCaretaker: "John Smith", dueOn: "2026-09-01", amountDue: 850, paidOn: "2026-09-01", amountPaid: 850, balance: 0 },
  { id: "pay_2", childId: "child_2", childName: "Noah Garcia", primaryCaretaker: "Alex Garcia", dueOn: "2026-09-01", amountDue: 850, paidOn: "2026-09-03", amountPaid: 500, balance: 350 },
  { id: "pay_3", childId: "child_3", childName: "Sophia Davis", primaryCaretaker: "Alex Garcia", dueOn: "2026-09-15", amountDue: 850, paidOn: "", amountPaid: 0, balance: 850 },
];

const INITIAL_REQUESTS = [
  { id: "child_req_1", type: "ADD", firstName: "Ava", lastName: "Taylor", dob: "2022-12-10", primaryFirstName: "David", primaryLastName: "Miller", primaryEmail: "david.miller@example.com", otherCaretakers: [{ firstName: "Rachel", lastName: "Taylor", relationship: "Guardian" }], submittedAt: "2026-09-14", notes: "New enrollment request." },
  { id: "child_req_2", type: "REMOVE", childId: "child_5", firstName: "Liam", lastName: "Brown", primaryFirstName: "Alex", primaryLastName: "Garcia", submittedAt: "2026-09-15", reason: "Family is moving out of the area." },
];

function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem(key); if (!raw) { localStorage.setItem(key, JSON.stringify(fallback)); return fallback; } return JSON.parse(raw); } catch { return fallback; }
}
function write(key, value) { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); }

export const getChildren = () => read(CHILDREN_KEY, INITIAL_CHILDREN);
export const saveChildren = (v) => write(CHILDREN_KEY, v);
export const getAttendance = () => read(ATTENDANCE_KEY, INITIAL_ATTENDANCE);
export const saveAttendance = (v) => write(ATTENDANCE_KEY, v);
export const getPayments = () => read(PAYMENTS_KEY, INITIAL_PAYMENTS);
export const savePayments = (v) => write(PAYMENTS_KEY, v);
export const getChildRequests = () => read(CHILD_REQUESTS_KEY, INITIAL_REQUESTS);
export const saveChildRequests = (v) => write(CHILD_REQUESTS_KEY, v);

export function approveAddChild(id) {
  const requests = getChildRequests(); const request = requests.find(r => r.id === id); if (!request) return null;
  const children = getChildren();
  const child = { id: `child_${Date.now()}`, firstName: request.firstName, lastName: request.lastName, dob: request.dob, primaryCaretaker: { firstName: request.primaryFirstName, lastName: request.primaryLastName }, otherCaretakers: request.otherCaretakers || [] };
  saveChildren([child, ...children]); saveChildRequests(requests.filter(r => r.id !== id)); return child;
}
export function approveRemoveChild(id) {
  const requests = getChildRequests(); const request = requests.find(r => r.id === id); if (!request) return null;
  saveChildren(getChildren().filter(c => c.id !== request.childId)); saveChildRequests(requests.filter(r => r.id !== id)); return request;
}
export function rejectChildRequest(id) { const requests = getChildRequests(); const r = requests.find(x => x.id === id); saveChildRequests(requests.filter(x => x.id !== id)); return r; }
export function recordAttendance({ childId, childName, action, caretaker }) {
  const now = new Date();
  const record = { id: `att_${Date.now()}`, childId, childName, action, date: now.toISOString().slice(0,10), time: now.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}), caretaker };
  const records = getAttendance(); saveAttendance([record, ...records]); return record;
}
export function addPayment(data) {
  const amountDue = Number(data.amountDue); const amountPaid = Number(data.amountPaid || 0);
  const record = { ...data, id: `pay_${Date.now()}`, amountDue, amountPaid, balance: Math.max(amountDue - amountPaid, 0) };
  savePayments([record, ...getPayments()]); return record;
}
export function updatePayment(id, data) {
  const payments = getPayments(); const updated = payments.map(p => p.id === id ? { ...p, ...data, amountDue: Number(data.amountDue), amountPaid: Number(data.amountPaid), balance: Math.max(Number(data.amountDue) - Number(data.amountPaid), 0) } : p);
  savePayments(updated); return updated.find(p => p.id === id);
}
