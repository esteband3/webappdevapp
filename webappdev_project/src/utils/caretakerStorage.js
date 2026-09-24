"use client";

import { getChildren, saveChildren, getChildRequests, saveChildRequests, getAttendance, getPayments, updatePaymentFromCaretaker } from "./staffStorage";

export function getChildrenForCaretaker(caretaker) {
  if (!caretaker) return [];
  const first = caretaker.firstName?.trim().toLowerCase();
  const last = caretaker.lastName?.trim().toLowerCase();
  return getChildren().filter((child) =>
    child?.id &&
    child.primaryCaretaker?.firstName?.toLowerCase() === first &&
    child.primaryCaretaker?.lastName?.toLowerCase() === last
  );
}

export function submitChildAddRequest(data) {
  const requests = getChildRequests();
  const request = {
    id: `child_req_${Date.now()}`,
    type: "ADD",
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    dob: data.dob,
    primaryFirstName: data.primaryFirstName.trim(),
    primaryLastName: data.primaryLastName.trim(),
    primaryEmail: data.primaryEmail.trim(),
    otherCaretakers: [],
    submittedAt: new Date().toISOString().split("T")[0],
    notes: data.notes?.trim() || "",
  };
  saveChildRequests([request, ...requests]);
  return request;
}

export function submitChildRemoveRequest(child, reason) {
  const requests = getChildRequests();
  const request = {
    id: `child_req_${Date.now()}`,
    type: "REMOVE",
    childId: child.id,
    firstName: child.firstName,
    lastName: child.lastName,
    primaryFirstName: child.primaryCaretaker.firstName,
    primaryLastName: child.primaryCaretaker.lastName,
    submittedAt: new Date().toISOString().split("T")[0],
    reason: reason.trim(),
  };
  saveChildRequests([request, ...requests]);
  return request;
}

export function addSecondaryCaretaker(childId, caretaker) {
  const children = getChildren();
  const updated = children.map((child) => {
    if (child.id !== childId) return child;
    const existing = child.otherCaretakers || [];
    return { ...child, otherCaretakers: [...existing, { ...caretaker }] };
  });
  saveChildren(updated);
  return updated.find((c) => c.id === childId);
}

export function removeSecondaryCaretaker(childId, index) {
  const children = getChildren();
  const updated = children.map((child) => {
    if (child.id !== childId) return child;
    return { ...child, otherCaretakers: (child.otherCaretakers || []).filter((_, i) => i !== index) };
  });
  saveChildren(updated);
  return updated.find((c) => c.id === childId);
}

export function getAttendanceForChild(childId) {
  return getAttendance().filter((record) => record.childId === childId);
}

export function getPaymentsForChild(childId) {
  return getPayments().filter((payment) => payment.childId === childId);
}

export function makePayment(paymentId, amount) {
  return updatePaymentFromCaretaker(paymentId, amount);
}
