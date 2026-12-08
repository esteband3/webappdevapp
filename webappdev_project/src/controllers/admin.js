"use server";

import { revalidatePath } from "next/cache";
import { decrypt, encrypt, hashEmail } from "../lib/crypto";
import { transaction } from "../lib/db";
import { sendNewAccount } from "../lib/mail";
import { requireRole } from "../lib/session";
import {
  archiveUserInTransaction,
  createUser,
  decryptAddress,
  encryptAddress,
  encryptPhone,
  hashPhone,
  USER_TYPES,
} from "../models/users";
import { cleanPerson, getContactError, getPersonError } from "../lib/validation";

const ALREADY_REVIEWED = "This request has already been reviewed.";

// Thrown to roll back a transaction and show the message to the admin.
class ActionError extends Error {}

// Checks the role, runs the work in a transaction and refreshes the admin pages.
async function adminAction(work) {
  const admin = await requireRole("admin");
  try {
    const result = await transaction((run) => work(run, admin));
    revalidatePath("/admin", "layout");
    return result ?? {};
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    console.error("Admin action failed:", error);
    return { error: "Something went wrong and nothing was changed. Please try again." };
  }
}

// The email is sent before the transaction commits, so an account is never
// created without its owner receiving the temporary password.
async function createAndEmail(run, person) {
  const { id, username, password } = await createUser(run, person);
  try {
    await sendNewAccount(person.email, { firstName: person.firstName, username, password });
  } catch (error) {
    console.error("Could not send the new account email:", error.message);
    throw new ActionError("The account was not created because the email with the login details could not be sent.");
  }
  const { firstName, lastName, email, userType } = person;
  return { id, username, firstName, lastName, email, userType };
}

export async function addUser(data) {
  return adminAction(async (run) => {
    const person = cleanPerson(data);
    const error = getPersonError(person);
    if (error) throw new ActionError(error);
    return { createdUser: await createAndEmail(run, person) };
  });
}

export async function updateUser(id, data) {
  return adminAction(async (run) => {
    const [user] = await run("SELECT role FROM users WHERE id = ? AND archived_at IS NULL FOR UPDATE", [Number(id) || 0]);
    if (!user || user.role === "admin") throw new ActionError("User not found.");

    const person = { ...cleanPerson(data), userType: USER_TYPES[user.role] };
    const error = getContactError(person);
    if (error) throw new ActionError(error);

    await run("UPDATE users SET email_enc = ?, email_hash = ? WHERE id = ?", [
      encrypt(person.email), hashEmail(person.email), Number(id),
    ]);
    if (user.role === "staff") {
      await run("UPDATE staff SET phone_enc = ?, phone_hash = ? WHERE user_id = ?", [
        encryptPhone(person.phone), hashPhone(person.phone), Number(id),
      ]);
    } else {
      await run("UPDATE caretakers SET phone_enc = ?, phone_hash = ?, address_enc = ? WHERE user_id = ?", [
        encryptPhone(person.phone), hashPhone(person.phone), encryptAddress(person), Number(id),
      ]);
    }
  });
}

export async function archiveUser(id) {
  return adminAction(async (run, admin) => {
    const error = await archiveUserInTransaction(run, Number(id) || 0, admin.id);
    if (error) throw new ActionError(error);
  });
}

export async function restoreUser(id) {
  return adminAction(async (run) => {
    const result = await run(
      "UPDATE users SET archived_at = NULL WHERE id = ? AND role <> 'admin' AND archived_at IS NOT NULL",
      [Number(id) || 0]
    );
    if (result.affectedRows !== 1) throw new ActionError("This user is not in the archive.");
    await run("UPDATE caretakers SET archived_at = NULL WHERE user_id = ?", [Number(id)]);
  });
}

export async function approveAddRequest(id) {
  return adminAction(async (run, admin) => {
    const [row] = await run("SELECT * FROM account_requests WHERE id = ? AND status = 'Pending' FOR UPDATE", [Number(id) || 0]);
    if (!row) throw new ActionError(ALREADY_REVIEWED);

    const createdUser = await createAndEmail(run, {
      userType: USER_TYPES[row.role],
      firstName: row.first_name,
      lastName: row.last_name,
      email: decrypt(row.email_enc),
      phone: decrypt(row.phone_enc),
      ...decryptAddress(row.address_enc),
    });
    await run(
      "UPDATE account_requests SET status = 'Approved', reviewed_by = ?, reviewed_at = NOW(), created_user_id = ? WHERE id = ?",
      [admin.id, createdUser.id, row.id]
    );
    return { createdUser };
  });
}

export async function approveRemoveRequest(id) {
  return adminAction(async (run, admin) => {
    const [row] = await run(
      "SELECT user_id FROM account_removal_requests WHERE id = ? AND status = 'Pending' FOR UPDATE",
      [Number(id) || 0]
    );
    if (!row) throw new ActionError(ALREADY_REVIEWED);
    const error = await archiveUserInTransaction(run, row.user_id, admin.id);
    if (error) throw new ActionError(error);
  });
}

async function reject(table, id) {
  return adminAction(async (run, admin) => {
    const result = await run(
      `UPDATE ${table} SET status = 'Rejected', reviewed_by = ?, reviewed_at = NOW() WHERE id = ? AND status = 'Pending'`,
      [admin.id, Number(id) || 0]
    );
    if (result.affectedRows !== 1) throw new ActionError(ALREADY_REVIEWED);
  });
}

export async function rejectAddRequest(id) {
  return reject("account_requests", id);
}

export async function rejectRemoveRequest(id) {
  return reject("account_removal_requests", id);
}
