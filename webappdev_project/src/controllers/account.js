"use server";

import { encrypt, hashEmail } from "../lib/crypto";
import { query } from "../lib/db";
import { redirect } from "next/navigation";
import { getCurrentUser } from "../lib/session";
import { encryptAddress, encryptPhone, ROLES } from "../models/users";
import { cleanPerson, getPersonError } from "../lib/validation";

// Public: anyone can ask for an account. An administrator reviews it.
export async function submitAccountRequest(data) {
  const person = cleanPerson(data);
  const error = getPersonError(person);
  if (error) return { error };

  const emailHash = hashEmail(person.email);
  const existing = await query(
    "SELECT 1 FROM account_requests WHERE status = 'Pending' AND email_hash = ? AND first_name = ? AND last_name = ?",
    [emailHash, person.firstName, person.lastName]
  );
  if (existing.length > 0) return { error: "You already have a request waiting for review." };

  const role = ROLES[person.userType];
  await query(
    `INSERT INTO account_requests (role, first_name, last_name, email_enc, email_hash, phone_enc, address_enc)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      role, person.firstName, person.lastName, encrypt(person.email), emailHash, encryptPhone(person.phone),
      role === "caretaker" ? encryptAddress(person) : null,
    ]
  );
  return {};
}

// Caretakers and staff ask for their own account to be removed.
export async function requestAccountRemoval(role, reason) {
  if (role === "admin") return { error: "Administrator accounts cannot be removed here." };
  const user = await getCurrentUser(role);
  if (!user) redirect("/login");
  const text = typeof reason === "string" ? reason.trim() : "";
  if (text.length > 500) return { error: "The reason must be 500 characters or fewer." };
  try {
    await query("INSERT INTO account_removal_requests (user_id, reason) VALUES (?, ?)", [user.id, text || null]);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return { error: "You already have a removal request waiting for review." };
    throw error;
  }
  return {};
}
