import "server-only";
import { randomInt } from "node:crypto";
import { decrypt, encrypt, hashEmail, hashPassword, hmac } from "../lib/crypto";
import { query } from "../lib/db";
import { requireRole, requireUser } from "../lib/session";
import { formatPhone, getDigits, getUsernameBase } from "../lib/validation";

export const USER_TYPES = { caretaker: "Caretaker", staff: "Staff Member" };
export const ROLES = { Caretaker: "caretaker", "Staff Member": "staff" };

export const encryptPhone = (phone) => encrypt(getDigits(phone));
export const hashPhone = (phone) => hmac("phone", getDigits(phone));
export const encryptAddress = ({ street, city, state, zipCode }) =>
  encrypt(JSON.stringify({ street, city, state, zipCode }));

const NO_ADDRESS = { street: "", city: "", state: "", zipCode: "" };
export const decryptAddress = (buffer) => (buffer ? { ...NO_ADDRESS, ...JSON.parse(decrypt(buffer)) } : NO_ADDRESS);

const SELECT_USERS = `
  SELECT u.id, u.username, u.role, u.email_enc,
         DATE_FORMAT(u.created_at, '%Y-%m-%d') AS created_at,
         DATE_FORMAT(u.archived_at, '%Y-%m-%d') AS archived_at,
         COALESCE(s.first_name, c.first_name) AS first_name,
         COALESCE(s.last_name, c.last_name) AS last_name,
         COALESCE(s.phone_enc, c.phone_enc) AS phone_enc,
         c.address_enc
    FROM users u
    LEFT JOIN staff s ON s.user_id = u.id
    LEFT JOIN caretakers c ON c.user_id = u.id
   WHERE u.role <> 'admin'`;

const toUser = (row) => ({
  id: row.id,
  username: row.username,
  userType: USER_TYPES[row.role],
  firstName: row.first_name,
  lastName: row.last_name,
  email: decrypt(row.email_enc),
  phone: formatPhone(decrypt(row.phone_enc)),
  ...decryptAddress(row.address_enc),
  status: row.archived_at ? "Archived" : "Active",
  createdAt: row.created_at,
  archivedAt: row.archived_at,
});

export async function getActiveUsers() {
  await requireRole("admin");
  return (await query(`${SELECT_USERS} AND u.archived_at IS NULL ORDER BY u.id DESC`)).map(toUser);
}

export async function getArchivedUsers() {
  await requireRole("admin");
  return (await query(`${SELECT_USERS} AND u.archived_at IS NOT NULL ORDER BY u.archived_at DESC, u.id DESC`)).map(toUser);
}

export async function getActiveUser(id) {
  await requireRole("admin");
  if (!/^\d{1,9}$/.test(id)) return null;
  const [row] = await query(`${SELECT_USERS} AND u.archived_at IS NULL AND u.id = ?`, [id]);
  return row ? toUser(row) : null;
}

// The signed-in caretaker's or staff member's own details.
export async function getMyProfile() {
  const user = await requireUser();
  const [row] = await query(`${SELECT_USERS} AND u.id = ?`, [user.id]);
  return row ? toUser(row) : null;
}

export async function getPendingRequests() {
  await requireRole("admin");
  const adds = await query(
    `SELECT id, role, first_name, last_name, email_enc, phone_enc, address_enc,
            DATE_FORMAT(submitted_at, '%Y-%m-%d') AS submitted_at
       FROM account_requests WHERE status = 'Pending' ORDER BY id DESC`
  );
  const removals = await query(
    `SELECT r.id, r.reason, DATE_FORMAT(r.submitted_at, '%Y-%m-%d') AS submitted_at,
            u.username, u.role, u.email_enc,
            COALESCE(s.first_name, c.first_name) AS first_name,
            COALESCE(s.last_name, c.last_name) AS last_name
       FROM account_removal_requests r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN staff s ON s.user_id = u.id
       LEFT JOIN caretakers c ON c.user_id = u.id
      WHERE r.status = 'Pending' ORDER BY r.id DESC`
  );
  return {
    addRequests: adds.map((row) => ({
      id: row.id,
      userType: USER_TYPES[row.role],
      firstName: row.first_name,
      lastName: row.last_name,
      email: decrypt(row.email_enc),
      phone: formatPhone(decrypt(row.phone_enc)),
      ...decryptAddress(row.address_enc),
      submittedAt: row.submitted_at,
    })),
    removeRequests: removals.map((row) => ({
      id: row.id,
      username: row.username,
      userType: USER_TYPES[row.role],
      firstName: row.first_name,
      lastName: row.last_name,
      email: decrypt(row.email_enc),
      reason: row.reason,
      submittedAt: row.submitted_at,
    })),
  };
}

export async function getRequestHistory() {
  await requireRole("admin");
  const rows = await query(
    `SELECT 'ADD' AS type, r.id, r.role, r.first_name, r.last_name, r.status, r.reviewed_at, u.username
       FROM account_requests r
       LEFT JOIN users u ON u.id = r.created_user_id
      WHERE r.status <> 'Pending'
      UNION ALL
     SELECT 'REMOVE', r.id, u.role, COALESCE(s.first_name, c.first_name), COALESCE(s.last_name, c.last_name),
            r.status, r.reviewed_at, u.username
       FROM account_removal_requests r
       JOIN users u ON u.id = r.user_id
       LEFT JOIN staff s ON s.user_id = u.id
       LEFT JOIN caretakers c ON c.user_id = u.id
      WHERE r.status <> 'Pending'
      ORDER BY reviewed_at DESC, id DESC`
  );
  const details = {
    ADD: { Approved: (row) => `Account created (${row.username})`, Rejected: () => "Account request rejected." },
    REMOVE: {
      Approved: (row) => `Account archived (${row.username})`,
      Rejected: (row) => `Removal rejected; account stayed active (${row.username})`,
    },
  };
  return rows.map((row) => ({
    id: `${row.type}-${row.id}`,
    type: row.type,
    userName: `${row.first_name} ${row.last_name}`,
    role: USER_TYPES[row.role],
    action: row.status,
    processedAt: row.reviewed_at.toLocaleDateString("en-CA"),
    details: details[row.type][row.status](row),
  }));
}

export async function hasPendingRemoval(userId) {
  const rows = await query("SELECT 1 FROM account_removal_requests WHERE pending_user_id = ?", [userId]);
  return rows.length > 0;
}

// Leaves out characters that are easy to mix up, such as 0/O and 1/l.
function generatePassword() {
  const sets = ["ABCDEFGHJKMNPQRSTUVWXYZ", "abcdefghjkmnpqrstuvwxyz", "23456789"];
  const pick = (chars) => chars[randomInt(chars.length)];
  const result = [...sets.map(pick), ...Array.from({ length: 9 }, () => pick(sets.join("")))];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result.join("");
}

// Creates the login and the staff or caretaker profile. `run` is the query function
// of a transaction. Returns the temporary password so it can be emailed, never shown.
export async function createUser(run, person) {
  const role = ROLES[person.userType];
  const password = generatePassword();
  const passwordHash = await hashPassword(password);
  const base = getUsernameBase(person.firstName, person.lastName);

  const taken = new Set(
    (await run("SELECT username FROM users WHERE username REGEXP ?", [`^${base}[0-9]{2}$`])).map((row) => row.username)
  );
  let id;
  let username;
  for (let number = 10; number <= 99 && !id; number++) {
    username = `${base}${number}`;
    if (taken.has(username)) continue;
    try {
      const result = await run(
        "INSERT INTO users (username, password_hash, role, email_enc, email_hash) VALUES (?, ?, ?, ?, ?)",
        [username, passwordHash, role, encrypt(person.email), hashEmail(person.email)]
      );
      id = result.insertId;
    } catch (error) {
      // Another admin took this username a moment ago, so try the next one.
      if (error.code !== "ER_DUP_ENTRY") throw error;
    }
  }
  if (!id) throw new Error(`No usernames left for ${base}`);

  if (role === "staff") {
    await run("INSERT INTO staff (user_id, first_name, last_name, phone_enc, phone_hash) VALUES (?, ?, ?, ?, ?)", [
      id, person.firstName, person.lastName, encryptPhone(person.phone), hashPhone(person.phone),
    ]);
  } else {
    await run(
      "INSERT INTO caretakers (user_id, first_name, last_name, phone_enc, phone_hash, address_enc) VALUES (?, ?, ?, ?, ?, ?)",
      [id, person.firstName, person.lastName, encryptPhone(person.phone), hashPhone(person.phone), encryptAddress(person)]
    );
  }
  return { id, username, password };
}

// Archives an account and signs it out. Returns an error message, or null when it worked.
export async function archiveUserInTransaction(run, userId, adminId) {
  const [user] = await run("SELECT role, archived_at FROM users WHERE id = ? FOR UPDATE", [userId]);
  if (!user || user.role === "admin") return "User not found.";
  if (user.archived_at) return "This user is already archived.";

  if (user.role === "caretaker") {
    // Locked so a child cannot be admitted under this caretaker at the same time.
    const [caretaker] = await run("SELECT id FROM caretakers WHERE user_id = ? FOR UPDATE", [userId]);
    const children = await run(
      "SELECT first_name, last_name FROM children WHERE primary_caretaker_id = ? AND archived_at IS NULL",
      [caretaker.id]
    );
    if (children.length > 0) {
      const names = children.map((child) => `${child.first_name} ${child.last_name}`).join(", ");
      return `This user is the primary caretaker for ${names}. Remove the child from the system first.`;
    }
    await run("UPDATE caretakers SET archived_at = NOW() WHERE id = ?", [caretaker.id]);
  }

  await run("UPDATE users SET archived_at = NOW() WHERE id = ?", [userId]);
  await run("DELETE FROM sessions WHERE user_id = ?", [userId]);
  await run(
    "UPDATE account_removal_requests SET status = 'Approved', reviewed_by = ?, reviewed_at = NOW() WHERE user_id = ? AND status = 'Pending'",
    [adminId, userId]
  );
  return null;
}
