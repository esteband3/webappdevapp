import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decrypt } from "./crypto";
import { query } from "./db";

export const SESSION_COOKIE = "session";
const SESSION_HOURS = 2;

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

const hashToken = (token) => createHash("sha256").update(token).digest();

export async function createSession(userId) {
  const token = randomBytes(32).toString("base64url");
  await query("DELETE FROM sessions WHERE expires_at <= NOW()");
  await query(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, NOW() + INTERVAL ${SESSION_HOURS} HOUR)`,
    [hashToken(token), userId]
  );
  (await cookies()).set(SESSION_COOKIE, token, { ...COOKIE_OPTIONS, maxAge: SESSION_HOURS * 60 * 60 });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  cookieStore.delete(SESSION_COOKIE);
}

// The signed-in user, or null. Only contains fields that are safe to send to their own browser.
export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const [user] = await query(
    `SELECT u.id, u.username, u.role, u.email_enc, u.must_change_password,
            COALESCE(s.first_name, c.first_name) AS first_name,
            COALESCE(s.last_name, c.last_name) AS last_name
       FROM sessions se
       JOIN users u ON u.id = se.user_id
       LEFT JOIN staff s ON s.user_id = u.id
       LEFT JOIN caretakers c ON c.user_id = u.id
      WHERE se.token_hash = ? AND se.expires_at > NOW() AND u.archived_at IS NULL`,
    [hashToken(token)]
  );
  if (!user) return null;

  const firstName = user.first_name ?? "Administrator";
  const lastName = user.last_name ?? "";
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    firstName,
    lastName,
    name: `${firstName} ${lastName}`.trim(),
    email: decrypt(user.email_enc),
    mustChangePassword: Boolean(user.must_change_password),
  };
});

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

// Call this in every layout, page or server action that is limited to one role.
// Role names match the URL of each area: /admin, /staff and /caretaker.
export async function requireRole(role) {
  const user = await requireUser();
  if (user.mustChangePassword) redirect("/change-password");
  if (user.role !== role) redirect(`/${user.role}`);
  return user;
}
