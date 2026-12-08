import "server-only";
import { findCaretakerAccount, getCaretakerId, linkOtherCaretaker } from "./caretakers";
import { decrypt, encrypt, hmac } from "../lib/crypto";
import { query } from "../lib/db";
import { requireRole } from "../lib/session";
import { decryptAddress, encryptAddress, encryptPhone } from "./users";
import { cleanCaretaker, formatPhone, getChildRequestError, parseDate } from "../lib/validation";

export const encryptDob = (dob) => encrypt(dob);
export const hashDob = (dob) => hmac("dob", dob);

const toOtherCaretaker = (row) => ({
  firstName: row.first_name,
  lastName: row.last_name,
  relationship: row.relationship ?? "",
  email: decrypt(row.email_enc),
  phone: formatPhone(decrypt(row.phone_enc)),
  ...decryptAddress(row.address_enc),
});

// Both staff queues, oldest request first.
export async function getChildRequestQueue() {
  await requireRole("staff");
  const adds = await query(
    `SELECT r.id, r.first_name, r.last_name, r.dob_enc, r.notes,
            DATE_FORMAT(r.submitted_at, '%Y-%m-%d') AS submitted_at,
            c.first_name AS primary_first_name, c.last_name AS primary_last_name, u.email_enc, c.phone_enc
       FROM child_requests r
       JOIN caretakers c ON c.id = r.requested_by
       JOIN users u ON u.id = c.user_id
      WHERE r.status = 'Pending' ORDER BY r.id`
  );
  const others = await query(
    `SELECT rc.request_id, rc.first_name, rc.last_name, rc.relationship, rc.email_enc, rc.phone_enc, rc.address_enc
       FROM child_request_caretakers rc
       JOIN child_requests r ON r.id = rc.request_id
      WHERE r.status = 'Pending' ORDER BY rc.id`
  );
  const removals = await query(
    `SELECT r.id, r.reason, DATE_FORMAT(r.submitted_at, '%Y-%m-%d') AS submitted_at,
            ch.first_name, ch.last_name, ch.dob_enc,
            c.first_name AS primary_first_name, c.last_name AS primary_last_name,
            ch.primary_caretaker_id = r.requested_by AS by_primary
       FROM child_removal_requests r
       JOIN children ch ON ch.id = r.child_id
       JOIN caretakers c ON c.id = r.requested_by
      WHERE r.status = 'Pending' ORDER BY r.id`
  );
  // Whether each listed caretaker already has an account, so staff can spot a misspelled name.
  const listed = await Promise.all(
    others.map(async (row) => {
      const person = toOtherCaretaker(row);
      return { ...person, requestId: row.request_id, registered: (await findCaretakerAccount(query, person)) !== null };
    })
  );
  return {
    addRequests: adds.map((row) => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      dob: decrypt(row.dob_enc),
      notes: row.notes ?? "",
      submittedAt: row.submitted_at,
      primaryFirstName: row.primary_first_name,
      primaryLastName: row.primary_last_name,
      primaryEmail: decrypt(row.email_enc),
      primaryPhone: formatPhone(decrypt(row.phone_enc)),
      otherCaretakers: listed.filter((other) => other.requestId === row.id),
    })),
    removeRequests: removals.map((row) => ({
      id: row.id,
      firstName: row.first_name,
      lastName: row.last_name,
      dob: decrypt(row.dob_enc),
      reason: row.reason ?? "",
      submittedAt: row.submitted_at,
      primaryFirstName: row.primary_first_name,
      primaryLastName: row.primary_last_name,
      byPrimary: Boolean(row.by_primary),
    })),
  };
}

// The signed-in caretaker's own requests and what staff decided, newest first.
export async function getMyChildRequests() {
  const user = await requireRole("caretaker");
  const caretakerId = await getCaretakerId(query, user.id);
  if (!caretakerId) return [];
  const rows = await query(
    `SELECT 'Admission' AS type, id, first_name, last_name, status, submitted_at
       FROM child_requests WHERE requested_by = ?
      UNION ALL
     SELECT 'Removal', r.id, ch.first_name, ch.last_name, r.status, r.submitted_at
       FROM child_removal_requests r JOIN children ch ON ch.id = r.child_id
      WHERE r.requested_by = ?
      ORDER BY submitted_at DESC, id DESC LIMIT 20`,
    [caretakerId, caretakerId]
  );
  return rows.map((row) => ({
    id: `${row.type}-${row.id}`,
    type: row.type,
    childName: `${row.first_name} ${row.last_name}`,
    status: row.status,
    submittedAt: row.submitted_at.toLocaleDateString("en-CA"),
  }));
}

// Turns what someone typed into a LIKE pattern that matches it anywhere in the value.
const contains = (text) => `%${String(text ?? "").trim().replace(/[\\%_]/g, "\\$&")}%`;

const toChild = (row) => ({
  id: row.id,
  firstName: row.first_name,
  lastName: row.last_name,
  dob: decrypt(row.dob_enc),
  removedOn: row.removed_on ?? null,
});

// The children the signed-in caretaker is primary caretaker for, optionally
// narrowed to a first or last name. Nobody else's children are ever returned.
export async function getMyChildren(search = "") {
  const user = await requireRole("caretaker");
  const caretakerId = await getCaretakerId(query, user.id);
  if (!caretakerId) return [];
  const pattern = contains(search);
  const rows = await query(
    `SELECT id, first_name, last_name, dob_enc FROM children
      WHERE primary_caretaker_id = ? AND archived_at IS NULL AND (first_name LIKE ? OR last_name LIKE ?)
      ORDER BY first_name, last_name, id`,
    [caretakerId, pattern, pattern]
  );
  return rows.map(toChild);
}

// One child of the signed-in caretaker, or null if it is not theirs.
export async function getMyChild(id) {
  const user = await requireRole("caretaker");
  const caretakerId = await getCaretakerId(query, user.id);
  if (!caretakerId || !/^\d{1,9}$/.test(id)) return null;
  const [row] = await query(
    `SELECT ch.id, ch.first_name, ch.last_name, ch.dob_enc,
            (SELECT COUNT(*) FROM child_caretakers cc WHERE cc.child_id = ch.id AND cc.removed_at IS NULL) AS other_caretakers,
            EXISTS (SELECT 1 FROM child_removal_requests r WHERE r.pending_child_id = ch.id) AS pending_removal
       FROM children ch
      WHERE ch.id = ? AND ch.primary_caretaker_id = ? AND ch.archived_at IS NULL`,
    [id, caretakerId]
  );
  if (!row) return null;
  return { ...toChild(row), otherCaretakers: row.other_caretakers, pendingRemoval: Boolean(row.pending_removal) };
}

// Staff search by first name, last name and/or date of birth. Empty fields match everything.
export async function searchChildren({ firstName = "", lastName = "", dob = "", removed = false } = {}) {
  await requireRole("staff");
  const where = [`ch.archived_at IS ${removed ? "NOT NULL" : "NULL"}`, "ch.first_name LIKE ?", "ch.last_name LIKE ?"];
  const params = [contains(firstName), contains(lastName)];
  if (dob) {
    if (!parseDate(dob)) return [];
    where.push("ch.dob_hash = ?");
    params.push(hashDob(dob));
  }
  const rows = await query(
    `SELECT ch.id, ch.first_name, ch.last_name, ch.dob_enc, DATE_FORMAT(ch.archived_at, '%Y-%m-%d') AS removed_on,
            c.first_name AS primary_first_name, c.last_name AS primary_last_name,
            (SELECT COUNT(*) FROM child_caretakers cc WHERE cc.child_id = ch.id AND cc.removed_at IS NULL) AS other_caretakers
       FROM children ch JOIN caretakers c ON c.id = ch.primary_caretaker_id
      WHERE ${where.join(" AND ")}
      ORDER BY ch.last_name, ch.first_name, ch.id`,
    params
  );
  return rows.map((row) => ({
    ...toChild(row),
    primaryCaretaker: `${row.primary_first_name} ${row.primary_last_name}`,
    otherCaretakers: row.other_caretakers,
  }));
}

// A child's full profile for staff, including removed children, or null.
export async function getChild(id) {
  await requireRole("staff");
  if (!/^\d{1,9}$/.test(id)) return null;
  const [row] = await query(
    `SELECT ch.id, ch.first_name, ch.last_name, ch.dob_enc, DATE_FORMAT(ch.archived_at, '%Y-%m-%d') AS removed_on,
            DATE_FORMAT(ch.created_at, '%Y-%m-%d') AS admitted_on,
            c.id AS primary_id, c.first_name AS primary_first_name, c.last_name AS primary_last_name,
            c.phone_enc, u.email_enc
       FROM children ch
       JOIN caretakers c ON c.id = ch.primary_caretaker_id
       LEFT JOIN users u ON u.id = c.user_id
      WHERE ch.id = ?`,
    [id]
  );
  if (!row) return null;
  const others = await query(
    `SELECT c.id, c.first_name, c.last_name, c.phone_enc, cc.relationship
       FROM child_caretakers cc JOIN caretakers c ON c.id = cc.caretaker_id
      WHERE cc.child_id = ? AND cc.removed_at IS NULL
      ORDER BY c.first_name, c.last_name`,
    [id]
  );
  return {
    ...toChild(row),
    admittedOn: row.admitted_on,
    primaryCaretaker: {
      id: row.primary_id,
      firstName: row.primary_first_name,
      lastName: row.primary_last_name,
      phone: formatPhone(decrypt(row.phone_enc)),
      email: row.email_enc ? decrypt(row.email_enc) : "",
    },
    otherCaretakers: others.map((other) => ({
      id: other.id,
      firstName: other.first_name,
      lastName: other.last_name,
      relationship: other.relationship ?? "",
      phone: formatPhone(decrypt(other.phone_enc)),
    })),
  };
}

// Numbers for the staff home page.
export async function getStaffStats() {
  await requireRole("staff");
  const [row] = await query(
    `SELECT (SELECT COUNT(*) FROM children WHERE archived_at IS NULL) AS children,
            (SELECT COUNT(*) FROM child_requests WHERE status = 'Pending')
              + (SELECT COUNT(*) FROM child_removal_requests WHERE status = 'Pending') AS requests,
            (SELECT COUNT(*) FROM attendance WHERE occurred_at >= CURDATE() AND occurred_at < CURDATE() + INTERVAL 1 DAY) AS today`
  );
  return row;
}

// ---------------------------------------------------------------------------
// Changes. Each takes `run`, the query function of a transaction, and returns
// { error } when a rule stops it. The caller validates what the user typed.
// ---------------------------------------------------------------------------

const ALREADY_REVIEWED = { error: "This request has already been reviewed." };

// Stores a cleaned and validated admission request in the staff queue.
export async function createChildRequest(run, caretakerId, request) {
  const pending = await run(
    "SELECT 1 FROM child_requests WHERE requested_by = ? AND status = 'Pending' AND first_name = ? AND last_name = ?",
    [caretakerId, request.firstName, request.lastName]
  );
  if (pending.length > 0) {
    return { error: `You already have a request for ${request.firstName} ${request.lastName} waiting for review.` };
  }

  const result = await run(
    "INSERT INTO child_requests (requested_by, first_name, last_name, dob_enc, notes) VALUES (?, ?, ?, ?, ?)",
    [caretakerId, request.firstName, request.lastName, encryptDob(request.dob), request.notes || null]
  );
  for (const person of request.otherCaretakers) {
    await run(
      `INSERT INTO child_request_caretakers (request_id, first_name, last_name, relationship, email_enc, phone_enc, address_enc)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        result.insertId, person.firstName, person.lastName, person.relationship || null,
        encrypt(person.email), encryptPhone(person.phone), encryptAddress(person),
      ]
    );
  }
  return {};
}

// Stores a removal request. Only the child's primary caretaker may ask.
export async function createChildRemovalRequest(run, caretakerId, childId, reason) {
  const [child] = await run(
    "SELECT id FROM children WHERE id = ? AND primary_caretaker_id = ? AND archived_at IS NULL",
    [childId, caretakerId]
  );
  if (!child) return { error: "Child not found." };
  try {
    await run("INSERT INTO child_removal_requests (child_id, requested_by, reason) VALUES (?, ?, ?)", [
      child.id, caretakerId, reason,
    ]);
  } catch (error) {
    if (error.code !== "ER_DUP_ENTRY") throw error;
    return { error: "A removal request for this child is already waiting for review." };
  }
  return {};
}

// Admits the child on an admission request, after checking everything on it again.
export async function admitChild(run, requestId, staffId) {
  const [request] = await run("SELECT * FROM child_requests WHERE id = ? AND status = 'Pending' FOR UPDATE", [requestId]);
  if (!request) return ALREADY_REVIEWED;

  // Locked so the account cannot be archived while the child is being admitted.
  const [primary] = await run(
    `SELECT c.id, c.first_name, c.last_name, u.email_enc
       FROM caretakers c JOIN users u ON u.id = c.user_id
      WHERE c.id = ? AND c.archived_at IS NULL AND u.archived_at IS NULL FOR UPDATE`,
    [request.requested_by]
  );
  if (!primary) {
    return { error: "The caretaker who made this request no longer has an active account. Reject the request instead." };
  }

  const others = await run("SELECT * FROM child_request_caretakers WHERE request_id = ? ORDER BY id", [request.id]);
  const admission = {
    firstName: request.first_name,
    lastName: request.last_name,
    dob: decrypt(request.dob_enc),
    notes: request.notes ?? "",
    otherCaretakers: others.map((row) => cleanCaretaker(toOtherCaretaker(row))),
  };
  const error = getChildRequestError(admission, {
    firstName: primary.first_name,
    lastName: primary.last_name,
    email: decrypt(primary.email_enc),
  });
  if (error) return { error: `This request cannot be approved. ${error}` };

  const child = await run(
    "INSERT INTO children (first_name, last_name, dob_enc, dob_hash, primary_caretaker_id) VALUES (?, ?, ?, ?, ?)",
    [admission.firstName, admission.lastName, request.dob_enc, hashDob(admission.dob), primary.id]
  );
  for (const person of admission.otherCaretakers) {
    const linked = await linkOtherCaretaker(run, child.insertId, person, primary.id);
    if (linked.error) return { error: `This request cannot be approved. ${linked.error}` };
  }
  await run(
    "UPDATE child_requests SET status = 'Approved', reviewed_by = ?, reviewed_at = NOW(), created_child_id = ? WHERE id = ?",
    [staffId, child.insertId, request.id]
  );
  return { childName: `${admission.firstName} ${admission.lastName}` };
}

// Archives the child on a removal request. The record is kept for auditing.
export async function removeChild(run, requestId, staffId) {
  const [request] = await run(
    "SELECT id, child_id, requested_by FROM child_removal_requests WHERE id = ? AND status = 'Pending' FOR UPDATE",
    [requestId]
  );
  if (!request) return ALREADY_REVIEWED;

  const [child] = await run(
    "SELECT first_name, last_name, primary_caretaker_id, archived_at FROM children WHERE id = ? FOR UPDATE",
    [request.child_id]
  );
  if (child.archived_at) return { error: "This child has already been removed. Reject the request instead." };
  if (child.primary_caretaker_id !== request.requested_by) {
    return { error: "This request was not made by the child's primary caretaker, so it cannot be approved." };
  }

  await run("UPDATE children SET archived_at = NOW() WHERE id = ?", [request.child_id]);
  await run("UPDATE child_removal_requests SET status = 'Approved', reviewed_by = ?, reviewed_at = NOW() WHERE id = ?", [
    staffId, request.id,
  ]);
  return { childName: `${child.first_name} ${child.last_name}` };
}

const REQUEST_TABLES = { admission: "child_requests", removal: "child_removal_requests" };

// kind is "admission" or "removal".
export async function rejectChildRequest(run, kind, requestId, staffId) {
  const result = await run(
    `UPDATE ${REQUEST_TABLES[kind]} SET status = 'Rejected', reviewed_by = ?, reviewed_at = NOW() WHERE id = ? AND status = 'Pending'`,
    [staffId, requestId]
  );
  return result.affectedRows === 1 ? {} : ALREADY_REVIEWED;
}
