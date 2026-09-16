"use client";

import { addUser, archiveUser, getStoredUsers } from "./userStorage";

const PENDING_STORAGE_KEY = "smart_children_pending_requests_v1";
const HISTORY_STORAGE_KEY = "smart_children_request_history_v1";

const INITIAL_ADD_REQUESTS = [
  {
    id: "req_add_1",
    type: "ADD",
    firstName: "David",
    lastName: "Miller",
    email: "david.miller@example.com",
    phone: "(555) 901-2345",
    street: "321 Elm St",
    city: "San Antonio",
    state: "TX",
    zipCode: "78201",
    userType: "Caretaker",
    notes: "New parent enrolling child for fall session.",
    submittedAt: "2026-09-08"
  },
  {
    id: "req_add_2",
    type: "ADD",
    firstName: "Sarah",
    lastName: "Connor",
    email: "s.connor@example.com",
    phone: "(555) 432-1098",
    street: "654 Hill Rd",
    city: "Fort Worth",
    state: "TX",
    zipCode: "76101",
    userType: "Staff Member",
    notes: "Applied for Assistant Teacher role.",
    submittedAt: "2026-09-09"
  },
  {
    id: "req_add_3",
    type: "ADD",
    firstName: "Juan",
    lastName: "Garcia",
    email: "j.garcia@example.com",
    phone: "(210) 345-6789",
    street: "123 Main St",
    city: "San Antonio",
    state: "TX",
    zipCode: "78205",
    userType: "Caretaker",
    notes: "New parent enrolling child for fall session.",
    submittedAt: "2026-09-11"
  }
];

const INITIAL_REMOVE_REQUESTS = [
  {
    id: "req_rem_1",
    type: "REMOVE",
    userId: "usr_3",
    firstName: "Alex",
    lastName: "Garcia",
    username: "agarcia31",
    userType: "Caretaker",
    email: "agarcia@example.com",
    reason: "Child aged out of center care.",
    submittedAt: "2026-09-07"
  },
  {
    id: "req_rem_2",
    type: "REMOVE",
    userId: "usr_4",
    firstName: "Juan",
    lastName: "Garcia",
    username: "jgarcia42",
    userType: "Caretaker",
    email: "j.garcia@example.com",
    reason: "Child aged out of center care.",
    submittedAt: "2026-09-07"
  }
];

export function getPendingRequests() {
  if (typeof window === "undefined") {
    return { addRequests: INITIAL_ADD_REQUESTS, removeRequests: INITIAL_REMOVE_REQUESTS };
  }

  try {
    const raw = localStorage.getItem(PENDING_STORAGE_KEY);
    if (!raw) {
      const initial = { addRequests: INITIAL_ADD_REQUESTS, removeRequests: INITIAL_REMOVE_REQUESTS };
      localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return {
      addRequests: Array.isArray(parsed?.addRequests) ? parsed.addRequests : INITIAL_ADD_REQUESTS,
      removeRequests: Array.isArray(parsed?.removeRequests) ? parsed.removeRequests : INITIAL_REMOVE_REQUESTS
    };
  } catch (err) {
    console.error("Error reading pending requests:", err);
    return { addRequests: INITIAL_ADD_REQUESTS, removeRequests: INITIAL_REMOVE_REQUESTS };
  }
}

export function savePendingRequests(data) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.error("Error saving pending requests:", err);
  }
}

export function getRequestHistory() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("Error reading request history:", err);
    return [];
  }
}

export function saveRequestHistory(history) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch (err) {
    console.error("Error saving request history:", err);
  }
}

export function approveAddRequest(id) {
  const current = getPendingRequests();
  const req = current.addRequests.find((r) => r.id === id);
  if (!req) return current;

  // Add user to active directory
  const newUser = addUser({
    firstName: req.firstName,
    lastName: req.lastName,
    email: req.email,
    phone: req.phone,
    street: req.street,
    city: req.city,
    state: req.state,
    zipCode: req.zipCode,
    userType: req.userType
  });

  // Remove request
  const updatedAdds = current.addRequests.filter((r) => r.id !== id);
  const updatedPending = { ...current, addRequests: updatedAdds };
  savePendingRequests(updatedPending);

  // Log to history
  const history = getRequestHistory();
  const historyItem = {
    id: `hist_${Date.now()}`,
    requestId: req.id,
    type: "ADD",
    userName: `${req.firstName} ${req.lastName}`,
    username: newUser.username,
    role: req.userType,
    action: "Approved",
    processedAt: new Date().toISOString().split("T")[0],
    details: `User created as ${req.userType} (${newUser.username})`
  };
  saveRequestHistory([historyItem, ...history]);

  return { pending: updatedPending, createdUser: newUser };
}

export function rejectAddRequest(id) {
  const current = getPendingRequests();
  const req = current.addRequests.find((r) => r.id === id);
  if (!req) return current;

  const updatedAdds = current.addRequests.filter((r) => r.id !== id);
  const updatedPending = { ...current, addRequests: updatedAdds };
  savePendingRequests(updatedPending);

  const history = getRequestHistory();
  const historyItem = {
    id: `hist_${Date.now()}`,
    requestId: req.id,
    type: "ADD",
    userName: `${req.firstName} ${req.lastName}`,
    role: req.userType,
    action: "Rejected",
    processedAt: new Date().toISOString().split("T")[0],
    details: "Registration request rejected by admin."
  };
  saveRequestHistory([historyItem, ...history]);

  return updatedPending;
}

export function approveRemoveRequest(id) {
  const current = getPendingRequests();
  const req = current.removeRequests.find((r) => r.id === id);
  if (!req) return current;

  // Locate active user ID if available
  let targetId = req.userId;
  if (!targetId) {
    const activeUsers = getStoredUsers();
    const found = activeUsers.find((u) => u.username === req.username);
    if (found) targetId = found.id;
  }

  if (targetId) {
    archiveUser(targetId);
  }

  const updatedRemoves = current.removeRequests.filter((r) => r.id !== id);
  const updatedPending = { ...current, removeRequests: updatedRemoves };
  savePendingRequests(updatedPending);

  const history = getRequestHistory();
  const historyItem = {
    id: `hist_${Date.now()}`,
    requestId: req.id,
    type: "REMOVE",
    userName: `${req.firstName} ${req.lastName}`,
    username: req.username,
    role: req.userType,
    action: "Approved",
    processedAt: new Date().toISOString().split("T")[0],
    details: `Removal approved; user moved to Archive.`
  };
  saveRequestHistory([historyItem, ...history]);

  return updatedPending;
}

export function rejectRemoveRequest(id) {
  const current = getPendingRequests();
  const req = current.removeRequests.find((r) => r.id === id);
  if (!req) return current;

  const updatedRemoves = current.removeRequests.filter((r) => r.id !== id);
  const updatedPending = { ...current, removeRequests: updatedRemoves };
  savePendingRequests(updatedPending);

  const history = getRequestHistory();
  const historyItem = {
    id: `hist_${Date.now()}`,
    requestId: req.id,
    type: "REMOVE",
    userName: `${req.firstName} ${req.lastName}`,
    username: req.username,
    role: req.userType,
    action: "Rejected",
    processedAt: new Date().toISOString().split("T")[0],
    details: "Account removal request rejected; user remains active."
  };
  saveRequestHistory([historyItem, ...history]);

  return updatedPending;
}

export function resetPendingRequests() {
  const initial = { addRequests: INITIAL_ADD_REQUESTS, removeRequests: INITIAL_REMOVE_REQUESTS };
  if (typeof window !== "undefined") {
    localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(initial));
  }
  return initial;
}

export function submitAccountRequest(requestData) {
  const current = getPendingRequests();

  const newRequest = {
    id: `req_add_${Date.now()}`,
    type: "ADD",
    firstName: requestData.firstName,
    lastName: requestData.lastName,
    email: requestData.email,
    phone: requestData.phone,
    street: requestData.street,
    city: requestData.city,
    state: requestData.state,
    zipCode: requestData.zipCode,
    userType: requestData.userType,
    notes: requestData.notes || "",
    submittedAt: new Date().toISOString().split("T")[0]
  };

  const updatedPending = {
    ...current,
    addRequests: [newRequest, ...current.addRequests]
  };

  savePendingRequests(updatedPending);

  return newRequest;
}