"use client";

import { getChildren, saveChildren, getChildRequests, saveChildRequests, getAttendance, getPayments, savePayments, updatePaymentFromCaretaker } from "./staffStorage";
import { getStoredUsers } from "./userStorage";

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

export function getChildForCaretaker(caretaker, childId) {
  return getChildrenForCaretaker(caretaker).find((child) => child.id === childId) || null;
}

export function getCaretakerProfile(auth) {
  if (!auth) return null;
  const found = getStoredUsers().find(
    (u) =>
      u.username?.toLowerCase() === auth.username?.toLowerCase() ||
      u.email?.toLowerCase() === auth.email?.toLowerCase()
  );
  return found || auth;
}

// One entry per secondary caretaker, with every child they are authorized for.
export function groupSecondaryCaretakers(children) {
  const map = new Map();
  children.forEach((child) => {
    (child.otherCaretakers || []).forEach((c) => {
      const key = c.email ? c.email.trim().toLowerCase() : `${c.firstName} ${c.lastName}`.trim().toLowerCase();
      if (!map.has(key)) {
        map.set(key, { ...c, authorizedChildIds: [], authorizedChildren: [] });
      }
      const entry = map.get(key);
      if (!entry.authorizedChildIds.includes(child.id)) {
        entry.authorizedChildIds.push(child.id);
        entry.authorizedChildren.push({ id: child.id, name: `${child.firstName} ${child.lastName}` });
      }
    });
  });
  return Array.from(map.values());
}

// Matches by email or full name, the same way syncSecondaryCaretakerAuthorization does.
export function getAuthorizedChildIds(children, person) {
  const email = person.email?.toLowerCase();
  const name = `${person.firstName} ${person.lastName}`.toLowerCase();
  return children
    .filter((child) =>
      (child.otherCaretakers || []).some(
        (c) =>
          (email && c.email?.toLowerCase() === email) ||
          `${c.firstName} ${c.lastName}`.toLowerCase() === name
      )
    )
    .map((child) => child.id);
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

export function validateEmail(email) {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function validatePhone(phone) {
  if (!phone) return false;
  const phoneRegex = /^[0-9()+\-\s.]+$/;
  const cleanPhone = phone.replace(/\D/g, "");
  return phoneRegex.test(phone.trim()) && cleanPhone.length >= 7 && cleanPhone.length <= 15;
}

export function validateSecondaryCaretaker(caretaker) {
  if (!caretaker) return "Missing caretaker information.";
  const address = (caretaker.address || caretaker.street || "").trim();
  const city = (caretaker.city || "").trim();
  const state = (caretaker.state || "").trim();
  const zipCode = (caretaker.zipCode || "").trim();

  if (
    !caretaker.firstName?.trim() ||
    !caretaker.lastName?.trim() ||
    !caretaker.email?.trim() ||
    !caretaker.phone?.trim() ||
    !address ||
    !city ||
    !state ||
    !zipCode
  ) {
    return "Please fill out all required fields (First Name, Last Name, Email Address, Phone Number, Address, City, State, and Zip Code).";
  }
  if (!validateEmail(caretaker.email)) {
    return "Please enter a valid email address (e.g., user@example.com).";
  }
  if (!validatePhone(caretaker.phone)) {
    return "Please enter a valid phone number (must contain 7 to 15 digits).";
  }
  return null;
}

export function addSecondaryCaretaker(childId, caretaker) {
  return addSecondaryCaretakerForChildren([childId], caretaker);
}

export function addSecondaryCaretakerForChildren(childIds, caretaker) {
  const children = getChildren();
  const targetIds = Array.isArray(childIds) ? childIds : [childIds];
  const updated = children.map((child) => {
    if (!targetIds.includes(child.id)) return child;
    const existing = child.otherCaretakers || [];
    const existsIndex = existing.findIndex(
      (c) =>
        (c.email && c.email.toLowerCase() === caretaker.email.toLowerCase()) ||
        (`${c.firstName} ${c.lastName}`.toLowerCase() === `${caretaker.firstName} ${caretaker.lastName}`.toLowerCase())
    );
    if (existsIndex >= 0) {
      const copy = [...existing];
      copy[existsIndex] = { ...copy[existsIndex], ...caretaker };
      return { ...child, otherCaretakers: copy };
    }
    return { ...child, otherCaretakers: [...existing, { ...caretaker }] };
  });
  saveChildren(updated);
  return updated;
}

export function syncSecondaryCaretakerAuthorization(identifier, targetChildIds, caretakerData) {
  const children = getChildren();
  const matchId = (c) =>
    (identifier?.email && c.email?.toLowerCase() === identifier.email.toLowerCase()) ||
    (c.email && caretakerData.email && c.email.toLowerCase() === caretakerData.email.toLowerCase()) ||
    (`${c.firstName} ${c.lastName}`.toLowerCase() === `${identifier?.firstName || caretakerData.firstName} ${identifier?.lastName || caretakerData.lastName}`.toLowerCase());

  const updated = children.map((child) => {
    const existing = child.otherCaretakers || [];
    const isTarget = targetChildIds.includes(child.id);

    if (isTarget) {
      const hasMatch = existing.some(matchId);
      if (hasMatch) {
        return {
          ...child,
          otherCaretakers: existing.map((c) => (matchId(c) ? { ...c, ...caretakerData } : c)),
        };
      } else {
        return {
          ...child,
          otherCaretakers: [...existing, { ...caretakerData }],
        };
      }
    } else {
      return {
        ...child,
        otherCaretakers: existing.filter((c) => !matchId(c)),
      };
    }
  });

  saveChildren(updated);
  return updated;
}

const ARCHIVED_SECONDARY_KEY = "smart_children_archived_secondary_v1";

export function getArchivedSecondaryCaretakers() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(ARCHIVED_SECONDARY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveArchivedSecondaryCaretakers(list) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(ARCHIVED_SECONDARY_KEY, JSON.stringify(list));
  } catch (e) {
    console.error("Error saving archived secondary caretakers:", e);
  }
}

export function archiveSecondaryRecord(caretakerRecord, childName = "") {
  const current = getArchivedSecondaryCaretakers();
  const newArchived = {
    id: `arch_sec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    ...caretakerRecord,
    childName: childName || caretakerRecord.childName || "",
    archivedAt: new Date().toISOString().split("T")[0],
  };
  const updated = [newArchived, ...current];
  saveArchivedSecondaryCaretakers(updated);
  return updated;
}

export function restoreArchivedSecondaryCaretaker(archivedId, targetChildIds) {
  const archived = getArchivedSecondaryCaretakers();
  const target = archived.find((a) => a.id === archivedId);
  if (!target) return;

  const caretakerData = {
    firstName: target.firstName,
    lastName: target.lastName,
    relationship: target.relationship,
    email: target.email,
    phone: target.phone,
    street: target.street,
    city: target.city,
    state: target.state,
    zipCode: target.zipCode,
    address: target.address,
  };

  const childIds = targetChildIds && targetChildIds.length > 0 ? targetChildIds : (target.authorizedChildIds || []);
  if (childIds.length > 0) {
    addSecondaryCaretakerForChildren(childIds, caretakerData);
  }

  const updatedArchived = archived.filter((a) => a.id !== archivedId);
  saveArchivedSecondaryCaretakers(updatedArchived);
  return updatedArchived;
}

export function deleteArchivedSecondaryCaretaker(archivedId) {
  const archived = getArchivedSecondaryCaretakers();
  const updated = archived.filter((a) => a.id !== archivedId);
  saveArchivedSecondaryCaretakers(updated);
  return updated;
}

export function removeSecondaryCaretakerFromAll(identifier) {
  const children = getChildren();
  const matchId = (c) =>
    (identifier?.email && c.email?.toLowerCase() === identifier.email.toLowerCase()) ||
    (`${c.firstName} ${c.lastName}`.toLowerCase() === `${identifier?.firstName} ${identifier?.lastName}`.toLowerCase());

  const recordsToArchive = [];
  children.forEach((child) => {
    (child.otherCaretakers || []).forEach((c) => {
      if (matchId(c)) {
        recordsToArchive.push({ ...c, childId: child.id, childName: `${child.firstName} ${child.lastName}` });
      }
    });
  });

  if (recordsToArchive.length > 0) {
    const primaryRecord = recordsToArchive[0];
    const authorizedChildNames = recordsToArchive.map((r) => r.childName).join(", ");
    archiveSecondaryRecord({
      firstName: primaryRecord.firstName,
      lastName: primaryRecord.lastName,
      relationship: primaryRecord.relationship,
      email: primaryRecord.email,
      phone: primaryRecord.phone,
      street: primaryRecord.street,
      city: primaryRecord.city,
      state: primaryRecord.state,
      zipCode: primaryRecord.zipCode,
      address: primaryRecord.address,
      authorizedChildIds: recordsToArchive.map((r) => r.childId),
      childName: authorizedChildNames,
    });
  }

  const updated = children.map((child) => ({
    ...child,
    otherCaretakers: (child.otherCaretakers || []).filter((c) => !matchId(c)),
  }));

  saveChildren(updated);
  return updated;
}

export function removeSecondaryCaretaker(childId, index) {
  const children = getChildren();
  const updated = children.map((child) => {
    if (child.id !== childId) return child;
    const existing = child.otherCaretakers || [];
    return { ...child, otherCaretakers: existing.filter((_, i) => i !== index) };
  });

  saveChildren(updated);
  return updated.find((c) => c.id === childId);
}

export function updateSecondaryCaretaker(childId, index, caretakerData) {
  const children = getChildren();
  const updated = children.map((child) => {
    if (child.id !== childId) return child;
    const existing = [...(child.otherCaretakers || [])];
    if (index >= 0 && index < existing.length) {
      existing[index] = { ...existing[index], ...caretakerData };
    }
    return { ...child, otherCaretakers: existing };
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

export function createDirectPayment(child, caretaker, amount) {
  const today = new Date().toISOString().split("T")[0];
  const paid = Number(amount);
  const record = {
    id: `pay_${Date.now()}`,
    childId: child.id,
    childName: `${child.firstName} ${child.lastName}`,
    primaryCaretaker: `${caretaker.firstName} ${caretaker.lastName}`,
    dueOn: today,
    amountDue: paid,
    paidOn: today,
    amountPaid: paid,
    balance: 0,
  };
  savePayments([record, ...getPayments()]);
  return record;
}
