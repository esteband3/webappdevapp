import "server-only";
import { decrypt, encrypt, hashEmail } from "../lib/crypto";
import { query } from "../lib/db";
import { requireRole } from "../lib/session";
import { decryptAddress, encryptAddress, encryptPhone, hashPhone } from "./users";
import { formatPhone } from "../lib/validation";

// The caretaker profile of a signed-in caretaker. `run` is query or a transaction's query function.
export async function getCaretakerId(run, userId) {
  const [row] = await run("SELECT id FROM caretakers WHERE user_id = ? AND archived_at IS NULL", [userId]);
  return row?.id ?? null;
}

// The caretakers the signed-in caretaker has added to their own children, with
// the children each one is authorized for. A caretaker can only see the profile
// of someone they added themselves, so everything is filtered on added_by.
// `archived` holds people who are no longer authorized for any child.
export async function getMyOtherCaretakers() {
  const user = await requireRole("caretaker");
  const caretakerId = await getCaretakerId(query, user.id);
  if (!caretakerId) return { children: [], active: [], archived: [] };

  const children = await query(
    "SELECT id, first_name, last_name FROM children WHERE primary_caretaker_id = ? AND archived_at IS NULL ORDER BY first_name, last_name, id",
    [caretakerId]
  );
  const rows = await query(
    `SELECT c.id, c.first_name, c.last_name, c.user_id, COALESCE(c.email_enc, u.email_enc) AS email_enc,
            c.phone_enc, c.address_enc, cc.child_id, cc.relationship,
            DATE_FORMAT(cc.removed_at, '%Y-%m-%d') AS removed_on,
            ch.first_name AS child_first_name, ch.last_name AS child_last_name
       FROM child_caretakers cc
       JOIN children ch ON ch.id = cc.child_id
       JOIN caretakers c ON c.id = cc.caretaker_id
       LEFT JOIN users u ON u.id = c.user_id
      WHERE cc.added_by = ? AND ch.primary_caretaker_id = ? AND ch.archived_at IS NULL
      ORDER BY c.first_name, c.last_name, c.id, ch.id`,
    [caretakerId, caretakerId]
  );

  const people = new Map();
  for (const row of rows) {
    if (!people.has(row.id)) {
      const address = decryptAddress(row.address_enc);
      people.set(row.id, {
        id: row.id,
        firstName: row.first_name,
        lastName: row.last_name,
        relationship: "",
        email: decrypt(row.email_enc),
        phone: formatPhone(decrypt(row.phone_enc)),
        ...address,
        address: address.street,
        hasAccount: row.user_id !== null,
        authorizedChildIds: [],
        authorizedChildren: [],
        formerChildren: [],
        archivedAt: null,
      });
    }
    const person = people.get(row.id);
    const child = { id: row.child_id, name: `${row.child_first_name} ${row.child_last_name}` };
    person.relationship ||= row.relationship ?? "";
    if (row.removed_on) {
      person.formerChildren.push(child);
      if (!person.archivedAt || row.removed_on > person.archivedAt) person.archivedAt = row.removed_on;
    } else {
      person.authorizedChildIds.push(child.id);
      person.authorizedChildren.push(child);
    }
  }
  const all = [...people.values()];
  return {
    children: children.map((row) => ({ id: row.id, firstName: row.first_name, lastName: row.last_name })),
    active: all.filter((person) => person.authorizedChildIds.length > 0),
    archived: all.filter((person) => person.authorizedChildIds.length === 0),
  };
}

// ---------------------------------------------------------------------------
// Changes. Each takes `run`, the query function of a transaction, and returns
// { error } when a rule stops it. The caller validates what the user typed.
// ---------------------------------------------------------------------------

// Finds the caretaker account of a person, by name and email. Several users may
// share one email address, so the name is what tells them apart.
export async function findCaretakerAccount(run, person) {
  const [account] = await run(
    `SELECT c.id FROM caretakers c JOIN users u ON u.id = c.user_id
      WHERE u.email_hash = ? AND u.role = 'caretaker' AND u.archived_at IS NULL AND c.archived_at IS NULL
        AND c.first_name = ? AND c.last_name = ?`,
    [hashEmail(person.email), person.firstName, person.lastName]
  );
  return account?.id ?? null;
}

// Authorizes `person` for drop-off and pick-up of a child, inside a transaction.
// Someone who has their own caretaker account is linked to it. Anyone else gets
// a record without a login that belongs to the primary caretaker who added them.
// Returns { registered } (whether they have an account), or { error } when a rule stops it.
export async function linkOtherCaretaker(run, childId, person, addedBy) {
  const emailHash = hashEmail(person.email);
  const accountId = await findCaretakerAccount(run, person);
  if (accountId === addedBy) return { error: "The primary caretaker cannot also be listed as another caretaker." };

  let caretakerId = accountId;
  if (!caretakerId) {
    const [own] = await run(
      `SELECT c.id FROM caretakers c
        WHERE c.user_id IS NULL AND c.email_hash = ? AND c.first_name = ? AND c.last_name = ?
          AND EXISTS (SELECT 1 FROM child_caretakers cc WHERE cc.caretaker_id = c.id AND cc.added_by = ?)`,
      [emailHash, person.firstName, person.lastName, addedBy]
    );
    const details = [person.firstName, person.lastName, encryptPhone(person.phone), hashPhone(person.phone), encryptAddress(person)];
    if (own) {
      caretakerId = own.id;
      await run(
        "UPDATE caretakers SET first_name = ?, last_name = ?, phone_enc = ?, phone_hash = ?, address_enc = ?, archived_at = NULL WHERE id = ?",
        [...details, caretakerId]
      );
    } else {
      const result = await run(
        `INSERT INTO caretakers (first_name, last_name, phone_enc, phone_hash, address_enc, email_enc, email_hash)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [...details, encrypt(person.email), emailHash]
      );
      caretakerId = result.insertId;
    }
  }

  await run(
    `INSERT INTO child_caretakers (child_id, caretaker_id, relationship, added_by) VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE relationship = VALUES(relationship), added_by = VALUES(added_by), added_at = NOW(), removed_at = NULL`,
    [childId, caretakerId, person.relationship || null, addedBy]
  );
  return { registered: accountId !== null };
}


// The IDs of the active children this caretaker is primary caretaker for, locked for the transaction.
async function getOwnChildIds(run, caretakerId) {
  const rows = await run(
    "SELECT id FROM children WHERE primary_caretaker_id = ? AND archived_at IS NULL FOR UPDATE",
    [caretakerId]
  );
  return rows.map((row) => row.id);
}

const NOT_YOUR_CHILD = { error: "You can only choose children you are the primary caretaker for." };
const NOT_FOUND = { error: "Caretaker not found." };

// Adds another caretaker to one or more of the primary caretaker's own children.
export async function addOtherCaretaker(run, caretakerId, childIds, person) {
  const own = await getOwnChildIds(run, caretakerId);
  if (childIds.length === 0 || !childIds.every((id) => own.includes(id))) return NOT_YOUR_CHILD;
  let linked = {};
  for (const childId of childIds) {
    linked = await linkOtherCaretaker(run, childId, person, caretakerId);
    if (linked.error) return linked;
  }
  return linked;
}

// Changes a caretaker's details and which children they are authorized for.
// Only whoever added the caretaker may do this. Someone with their own account
// keeps their own contact details; only an administrator can change those.
export async function updateOtherCaretaker(run, caretakerId, otherId, childIds, person) {
  const own = await getOwnChildIds(run, caretakerId);
  if (childIds.length === 0 || !childIds.every((id) => own.includes(id))) return NOT_YOUR_CHILD;

  const [other] = await run(
    `SELECT c.id, c.user_id FROM caretakers c
      WHERE c.id = ? AND EXISTS (SELECT 1 FROM child_caretakers cc WHERE cc.caretaker_id = c.id AND cc.added_by = ?)
        FOR UPDATE`,
    [otherId, caretakerId]
  );
  if (!other) return NOT_FOUND;

  if (other.user_id === null) {
    const emailHash = hashEmail(person.email);
    const [clash] = await run(
      `SELECT 1 FROM caretakers c
        WHERE c.user_id IS NULL AND c.email_hash = ? AND c.first_name = ? AND c.last_name = ? AND c.id <> ?
          AND EXISTS (SELECT 1 FROM child_caretakers cc WHERE cc.caretaker_id = c.id AND cc.added_by = ?)`,
      [emailHash, person.firstName, person.lastName, otherId, caretakerId]
    );
    if (clash) return { error: "You already have another caretaker with this name and email address." };
    await run(
      `UPDATE caretakers SET first_name = ?, last_name = ?, email_enc = ?, email_hash = ?, phone_enc = ?, phone_hash = ?, address_enc = ?
        WHERE id = ?`,
      [
        person.firstName, person.lastName, encrypt(person.email), emailHash,
        encryptPhone(person.phone), hashPhone(person.phone), encryptAddress(person), otherId,
      ]
    );
  }

  for (const childId of own) {
    if (childIds.includes(childId)) {
      await run(
        `INSERT INTO child_caretakers (child_id, caretaker_id, relationship, added_by) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE relationship = VALUES(relationship), removed_at = NULL`,
        [childId, otherId, person.relationship || null, caretakerId]
      );
    } else {
      await run(
        "UPDATE child_caretakers SET removed_at = NOW() WHERE child_id = ? AND caretaker_id = ? AND added_by = ? AND removed_at IS NULL",
        [childId, otherId, caretakerId]
      );
    }
  }
  return {};
}

// Takes away a caretaker's authorization for one child, or for all of the
// primary caretaker's children when childId is null. The record itself is kept.
export async function removeOtherCaretaker(run, caretakerId, otherId, childId = null) {
  const own = await getOwnChildIds(run, caretakerId);
  if (childId !== null && !own.includes(childId)) return NOT_YOUR_CHILD;
  let removed = 0;
  for (const id of childId === null ? own : [childId]) {
    const result = await run(
      "UPDATE child_caretakers SET removed_at = NOW() WHERE child_id = ? AND caretaker_id = ? AND added_by = ? AND removed_at IS NULL",
      [id, otherId, caretakerId]
    );
    removed += result.affectedRows;
  }
  return removed > 0 ? {} : NOT_FOUND;
}

// Gives a removed caretaker back the authorizations they had for the primary caretaker's children.
export async function restoreOtherCaretaker(run, caretakerId, otherId) {
  const own = await getOwnChildIds(run, caretakerId);
  let restored = 0;
  for (const id of own) {
    const result = await run(
      "UPDATE child_caretakers SET removed_at = NULL WHERE child_id = ? AND caretaker_id = ? AND added_by = ? AND removed_at IS NOT NULL",
      [id, otherId, caretakerId]
    );
    restored += result.affectedRows;
  }
  return restored > 0 ? {} : NOT_FOUND;
}
