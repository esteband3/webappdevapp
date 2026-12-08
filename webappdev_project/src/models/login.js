import "server-only";
import { randomInt, timingSafeEqual } from "node:crypto";
import { decrypt, hashPassword, hmac, verifyPassword } from "../lib/crypto";
import { query } from "../lib/db";
import { sendSecurityCode } from "../lib/mail";

export const CODE_MINUTES = 10;
const MAX_CODE_ATTEMPTS = 5;
const MAX_CODES = 5;
const MAX_PASSWORD_FAILURES = 5;
const LOCK_MINUTES = 15;

// Failed passwords per username, kept in memory: they reset when the server restarts.
const failures = (globalThis.loginFailures ??= new Map());

function isLocked(username) {
  const entry = failures.get(username);
  if (entry && entry.until <= Date.now()) failures.delete(username);
  return (failures.get(username)?.count ?? 0) >= MAX_PASSWORD_FAILURES;
}

function recordFailure(username) {
  const now = Date.now();
  for (const [name, entry] of failures) if (entry.until <= now) failures.delete(name);
  failures.set(username, {
    count: (failures.get(username)?.count ?? 0) + 1,
    until: now + LOCK_MINUTES * 60 * 1000,
  });
}

// Unknown usernames are checked against this, so they take as long as real ones.
let dummyHash;
const getDummyHash = () => (dummyHash ??= hashPassword("not a real password"));

const hashCode = (userId, code) => hmac("login-code", `${userId}:${code}`);

function maskEmail(email) {
  const [name, domain] = email.split("@");
  return `${name[0]}•••@${domain}`;
}

// Step 1: check the password and email a code.
export async function startLogin(usernameInput, password) {
  const username = usernameInput.trim().toLowerCase();
  if (isLocked(username)) {
    return { error: `Too many failed attempts. Try again in ${LOCK_MINUTES} minutes.` };
  }
  // Counted before the slow check, so parallel guesses cannot get past the limit.
  recordFailure(username);

  const [user] = await query(
    "SELECT id, password_hash, email_enc FROM users WHERE username = ? AND archived_at IS NULL",
    [username]
  );
  const valid = await verifyPassword(password, user?.password_hash ?? (await getDummyHash()));
  if (!user || !valid) return { error: "Invalid username or password." };
  failures.delete(username);

  const [{ recent }] = await query(
    `SELECT COUNT(*) AS recent FROM login_codes WHERE user_id = ? AND created_at > NOW() - INTERVAL ${LOCK_MINUTES} MINUTE`,
    [user.id]
  );
  if (recent >= MAX_CODES) {
    return { error: `Too many security codes requested. Try again in ${LOCK_MINUTES} minutes.` };
  }

  // Only the newest code works.
  await query("UPDATE login_codes SET used_at = NOW() WHERE user_id = ? AND used_at IS NULL", [user.id]);
  const code = String(randomInt(10000)).padStart(4, "0");
  const { insertId } = await query(
    `INSERT INTO login_codes (user_id, code_hash, expires_at) VALUES (?, ?, NOW() + INTERVAL ${CODE_MINUTES} MINUTE)`,
    [user.id, hashCode(user.id, code)]
  );

  const email = decrypt(user.email_enc);
  let emailed;
  try {
    emailed = await sendSecurityCode(email, code, CODE_MINUTES);
  } catch (error) {
    console.error("Could not send the security code:", error.message);
    return { error: "We could not send your security code. Please try again later." };
  }
  return { codeId: insertId, email: emailed ? maskEmail(email) : null };
}

// Step 2: check the code. Returns the user's ID, or null if the code is wrong or no longer valid.
export async function finishLogin(codeId, code) {
  // Counting the attempt first means parallel guesses cannot get past the limit.
  const attempt = await query(
    `UPDATE login_codes SET attempts = attempts + 1
      WHERE id = ? AND used_at IS NULL AND expires_at > NOW() AND attempts < ${MAX_CODE_ATTEMPTS}`,
    [codeId]
  );
  if (attempt.affectedRows !== 1) return null;

  const [row] = await query("SELECT user_id, code_hash FROM login_codes WHERE id = ?", [codeId]);
  if (!timingSafeEqual(row.code_hash, hashCode(row.user_id, code))) return null;

  const used = await query("UPDATE login_codes SET used_at = NOW() WHERE id = ? AND used_at IS NULL", [codeId]);
  return used.affectedRows === 1 ? row.user_id : null;
}
