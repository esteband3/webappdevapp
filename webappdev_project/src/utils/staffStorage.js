"use client";

const CHILDREN_KEY = "smart_children_children_v1";
const ATTENDANCE_KEY = "smart_children_attendance_v1";
const PAYMENTS_KEY = "smart_children_payments_v1";
const CHILD_REQUESTS_KEY = "smart_children_child_requests_v2";
const ARCHIVED_CHILDREN_KEY = "smart_children_archived_children_v1";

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
  { id: "child_req_3", type: "ADD", firstName: "Lucas", lastName: "Martinez", dob: "2023-03-12", primaryFirstName: "Maria", primaryLastName: "Martinez", primaryEmail: "maria.m@example.com", otherCaretakers: [], submittedAt: "2026-09-15", notes: "Morning sessions only." },
  { id: "child_req_4", type: "ADD", firstName: "Charlotte", lastName: "White", dob: "2022-07-20", primaryFirstName: "James", primaryLastName: "White", primaryEmail: "j.white@example.com", otherCaretakers: [{ firstName: "Clara", lastName: "White", relationship: "Aunt" }], submittedAt: "2026-09-15", notes: "Full-time daycare." },
  { id: "child_req_5", type: "ADD", firstName: "Benjamin", lastName: "Harris", dob: "2021-09-05", primaryFirstName: "Sarah", primaryLastName: "Harris", primaryEmail: "sharris@example.com", otherCaretakers: [], submittedAt: "2026-09-16", notes: "Pre-K prep." },
  { id: "child_req_6", type: "ADD", firstName: "Harper", lastName: "Clark", dob: "2023-05-18", primaryFirstName: "Robert", primaryLastName: "Clark", primaryEmail: "rclark@example.com", otherCaretakers: [], submittedAt: "2026-09-16", notes: "Part-time enrollment." },
  { id: "child_req_7", type: "ADD", firstName: "Mason", lastName: "Lewis", dob: "2022-01-30", primaryFirstName: "Emily", primaryLastName: "Lewis", primaryEmail: "elewis@example.com", otherCaretakers: [], submittedAt: "2026-09-17", notes: "Allergies to peanuts." },
  { id: "child_req_8", type: "ADD", firstName: "Ella", lastName: "Robinson", dob: "2021-12-14", primaryFirstName: "Daniel", primaryLastName: "Robinson", primaryEmail: "drobinson@example.com", otherCaretakers: [], submittedAt: "2026-09-17", notes: "Transfer from sister facility." },

  { id: "child_req_2", type: "REMOVE", childId: "child_5", firstName: "Liam", lastName: "Brown", primaryFirstName: "Alex", primaryLastName: "Garcia", submittedAt: "2026-09-15", reason: "Family is moving out of the area." },
  { id: "child_req_9", type: "REMOVE", childId: "child_6", firstName: "Ethan", lastName: "Walker", primaryFirstName: "Amanda", primaryLastName: "Walker", submittedAt: "2026-09-15", reason: "Enrolled in local elementary pre-K program." },
  { id: "child_req_10", type: "REMOVE", childId: "child_1", firstName: "Amelia", lastName: "Hall", primaryFirstName: "Christopher", primaryLastName: "Hall", submittedAt: "2026-09-16", reason: "Parent work schedule relocation." },
  { id: "child_req_11", type: "REMOVE", childId: "child_2", firstName: "Logan", lastName: "Allen", primaryFirstName: "Jessica", primaryLastName: "Allen", submittedAt: "2026-09-16", reason: "Relocating to another state." },
  { id: "child_req_12", type: "REMOVE", childId: "child_3", firstName: "James", lastName: "Young", primaryFirstName: "Matthew", primaryLastName: "Young", submittedAt: "2026-09-17", reason: "Transitioning to home care with nanny." },
  { id: "child_req_13", type: "REMOVE", childId: "child_4", firstName: "Isabella", lastName: "King", primaryFirstName: "Laura", primaryLastName: "King", submittedAt: "2026-09-17", reason: "Financial adjustment." },
  { id: "child_req_14", type: "REMOVE", childId: "child_6", firstName: "Oliver", lastName: "Wright", primaryFirstName: "Thomas", primaryLastName: "Wright", submittedAt: "2026-09-17", reason: "Change in work shifts." },
];

function read(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try { const raw = localStorage.getItem(key); if (!raw) { localStorage.setItem(key, JSON.stringify(fallback)); return fallback; } return JSON.parse(raw); } catch { return fallback; }
}
function write(key, value) { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); }

export const getChildren = () => {
  const children = read(CHILDREN_KEY, INITIAL_CHILDREN);
  return Array.isArray(children) ? children.filter(Boolean) : INITIAL_CHILDREN;
};
export const saveChildren = (v) => write(CHILDREN_KEY, v);
export const getAttendance = () => read(ATTENDANCE_KEY, INITIAL_ATTENDANCE);
export const saveAttendance = (v) => write(ATTENDANCE_KEY, v);
export const getPayments = () => read(PAYMENTS_KEY, INITIAL_PAYMENTS);
export const savePayments = (v) => write(PAYMENTS_KEY, v);
export const getChildRequests = () => read(CHILD_REQUESTS_KEY, INITIAL_REQUESTS);
export const saveChildRequests = (v) => write(CHILD_REQUESTS_KEY, v);
export const getArchivedChildren = () => read(ARCHIVED_CHILDREN_KEY, []);
export const saveArchivedChildren = (v) => write(ARCHIVED_CHILDREN_KEY, v);

export function approveAddChild(id) {
  const requests = getChildRequests(); const request = requests.find(r => r.id === id); if (!request) return null;
  const children = getChildren();
  const child = { id: `child_${Date.now()}`, firstName: request.firstName, lastName: request.lastName, dob: request.dob, primaryCaretaker: { firstName: request.primaryFirstName, lastName: request.primaryLastName }, otherCaretakers: request.otherCaretakers || [] };
  saveChildren([child, ...children]); saveChildRequests(requests.filter(r => r.id !== id)); return child;
}
export function approveRemoveChild(id) {
  const requests = getChildRequests(); const request = requests.find(r => r.id === id); if (!request) return null;
  const children = getChildren();
  const target = children.find((c) => c.id === request.childId);
  if (target) {
    saveChildren(children.filter((c) => c.id !== request.childId));
    saveArchivedChildren([{ ...target, archivedAt: new Date().toISOString().split("T")[0], status: "Archived" }, ...getArchivedChildren()]);
  }
  saveChildRequests(requests.filter(r => r.id !== id));
  return request;
}
export function rejectChildRequest(id) { const requests = getChildRequests(); const r = requests.find(x => x.id === id); saveChildRequests(requests.filter(x => x.id !== id)); return r; }
export function recordAttendance({ childId, childName, action, caretaker }) {
  const now = new Date();
  const record = { id: `att_${Date.now()}`, childId, childName, action, date: now.toISOString().slice(0,10), time: now.toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"}), caretaker };
  const records = getAttendance(); saveAttendance([record, ...records]); return record;
}
export function addPayment(data) {
  const amountDue = Number(data.amountDue);
  const record = {
    id: `pay_${Date.now()}`,
    childId: data.childId,
    childName: data.childName,
    primaryCaretaker: data.primaryCaretaker,
    dueOn: data.dueOn,
    amountDue,
    paidOn: "",
    amountPaid: 0,
    balance: amountDue,
  };
  savePayments([record, ...getPayments()]);
  return record;
}

// Staff may create payment records, but payment completion is performed by the caretaker.
export function updatePaymentFromCaretaker(id, amountPaid, paidOn = new Date().toISOString().split("T")[0]) {
  const payments = getPayments();
  const target = payments.find((p) => p.id === id);
  if (!target) return null;
  const paid = Number(amountPaid);
  if (!Number.isFinite(paid) || paid <= 0 || paid > Number(target.balance)) return null;
  const updated = payments.map((p) => p.id === id ? {
    ...p,
    amountPaid: Number(p.amountPaid || 0) + paid,
    paidOn,
    balance: Math.max(Number(p.amountDue) - (Number(p.amountPaid || 0) + paid), 0),
  } : p);
  savePayments(updated);
  return updated.find((p) => p.id === id);
}

export function updatePayment(id, data) {
  // Kept for compatibility with older screens; staff should not use this to edit payment records.
  return getPayments().find((p) => p.id === id) || null;
}
