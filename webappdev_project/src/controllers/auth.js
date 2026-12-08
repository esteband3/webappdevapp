"use server";

import { timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hashPassword, hmac, verifyPassword } from "../lib/crypto";
import { query, transaction } from "../lib/db";
import { CODE_MINUTES, finishLogin, startLogin } from "../models/login";
import { getPasswordError } from "../lib/passwordPolicy";
import { COOKIE_OPTIONS, createSession, deleteSession, getCurrentUser, ROLES } from "../lib/session";

// Between the two login steps, a signed cookie remembers which code was sent.
const PENDING_COOKIE = "login_pending";
const sign = (codeId) => hmac("login-pending", codeId).toString("base64url");

function readPendingCodeId(value) {
  const [codeId, signature] = (value ?? "").split(".");
  if (!codeId || !signature) return null;
  const actual = Buffer.from(signature);
  const expected = Buffer.from(sign(codeId));
  return actual.length === expected.length && timingSafeEqual(actual, expected) ? codeId : null;
}

export async function submitPassword(username, password) {
  if (typeof username !== "string" || typeof password !== "string" || !username.trim() || !password) {
    return { error: "Please enter your username and password." };
  }
  if (username.length > 60 || password.length > 128) return { error: "Invalid username or password." };

  const result = await startLogin(username, password);
  if (result.error) return { error: result.error };

  (await cookies()).set(PENDING_COOKIE, `${result.codeId}.${sign(String(result.codeId))}`, {
    ...COOKIE_OPTIONS,
    maxAge: CODE_MINUTES * 60,
  });
  return { email: result.email };
}

export async function submitCode(code) {
  const cookieStore = await cookies();
  const codeId = readPendingCodeId(cookieStore.get(PENDING_COOKIE)?.value);
  const valid = codeId && typeof code === "string" && /^\d{4}$/.test(code);
  const userId = valid ? await finishLogin(codeId, code) : null;
  if (!userId) return { error: "Invalid or expired security code. Try again, or go back to get a new code." };

  cookieStore.delete(PENDING_COOKIE);
  const [user] = await query("SELECT role, must_change_password FROM users WHERE id = ?", [userId]);
  await createSession(userId, user.role);
  return { destination: user.must_change_password ? `/change-password?as=${user.role}` : `/${user.role}` };
}

// Signs out of one role. Other roles signed in from the same browser stay signed in.
export async function logout(role) {
  if (ROLES.includes(role)) await deleteSession(role);
  redirect("/login");
}

export async function changePassword(role, currentPassword, newPassword) {
  const user = await getCurrentUser(role);
  if (!user) redirect("/login");
  const error = getPasswordError(newPassword);
  if (error) return { error };
  if (typeof currentPassword !== "string" || currentPassword.length > 128) {
    return { error: "Your current password is incorrect." };
  }

  const [row] = await query("SELECT password_hash FROM users WHERE id = ?", [user.id]);
  if (!(await verifyPassword(currentPassword, row.password_hash))) {
    return { error: "Your current password is incorrect." };
  }
  if (newPassword === currentPassword) {
    return { error: "Your new password must be different from your current password." };
  }

  const passwordHash = await hashPassword(newPassword);
  await transaction(async (run) => {
    await run("UPDATE users SET password_hash = ?, must_change_password = FALSE WHERE id = ?", [passwordHash, user.id]);
    await run("DELETE FROM sessions WHERE user_id = ?", [user.id]);
  });
  // Every device is signed out; this one gets a new session.
  await createSession(user.id, user.role);
  return { destination: `/${user.role}` };
}
