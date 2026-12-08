import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { decrypt } from "./crypto";
import { query } from "./db";

// One cookie per role, so one browser can be signed in as an administrator, a
// staff member and a caretaker at the same time, each in its own tab. Each area
// (/admin, /staff, /caretaker) only ever reads its own cookie.
export const ROLES = ["admin", "staff", "caretaker"];
export const sessionCookie = (role) => `session_${role}`;
const SESSION_HOURS = 2;

export const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

const hashToken = (token) => createHash("sha256").update(token).digest();

// Signs the user in for their role. It replaces an earlier sign-in with the same role in this browser.
export async function createSession(userId, role) {
  const token = randomBytes(32).toString("base64url");
  await query("DELETE FROM sessions WHERE expires_at <= NOW()");
  await query(
    `INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, NOW() + INTERVAL ${SESSION_HOURS} HOUR)`,
    [hashToken(token), userId]
  );
  (await cookies()).set(sessionCookie(role), token, { ...COOKIE_OPTIONS, maxAge: SESSION_HOURS * 60 * 60 });
}

// Signs out of one role and leaves the other roles in this browser signed in.
export async function deleteSession(role) {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookie(role))?.value;
  if (token) await query("DELETE FROM sessions WHERE token_hash = ?", [hashToken(token)]);
  cookieStore.delete(sessionCookie(role));
}

// The user signed in for this role, or null. Only contains fields that are safe to send to their own browser.
export const getCurrentUser = cache(async (role) => {
  if (!ROLES.includes(role)) return null;
  const token = (await cookies()).get(sessionCookie(role))?.value;
  if (!token) return null;

  const [user] = await query(
    `SELECT u.id, u.username, u.role, u.email_enc, u.must_change_password,
            COALESCE(s.first_name, c.first_name) AS first_name,
            COALESCE(s.last_name, c.last_name) AS last_name
       FROM sessions se
       JOIN users u ON u.id = se.user_id
       LEFT JOIN staff s ON s.user_id = u.id
       LEFT JOIN caretakers c ON c.user_id = u.id
      WHERE se.token_hash = ? AND se.expires_at > NOW() AND u.archived_at IS NULL AND u.role = ?`,
    [hashToken(token), role]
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

// For pages every role shares, such as /change-password. `role` says which
// sign-in the page is for. Without it, the one that still has to change its
// password is used, or else whichever is signed in.
export async function requireUser(role) {
  if (ROLES.includes(role)) {
    const user = await getCurrentUser(role);
    if (!user) redirect("/login");
    return user;
  }
  const users = (await Promise.all(ROLES.map((each) => getCurrentUser(each)))).filter(Boolean);
  const user = users.find((each) => each.mustChangePassword) ?? users[0];
  if (!user) redirect("/login");
  return user;
}

// Call this in every layout, page or server action that is limited to one role.
// Role names match the URL of each area: /admin, /staff and /caretaker.
// Being signed in with a different role does not count: that visitor is sent to their own area.
export async function requireRole(role) {
  const user = await getCurrentUser(role);
  if (!user) {
    const others = await Promise.all(ROLES.filter((each) => each !== role).map((each) => getCurrentUser(each)));
    const other = others.find(Boolean);
    redirect(other ? `/${other.role}` : "/login");
  }
  if (user.mustChangePassword) redirect(`/change-password?as=${role}`);
  return user;
}
