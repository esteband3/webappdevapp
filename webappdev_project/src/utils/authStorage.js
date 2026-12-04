"use client";

// A browser copy of the signed-in user's name and role, for display only.
// Login and permissions are handled on the server: see src/lib/session.js.
const AUTH_KEY = "smart_children_auth_v2";

// Older versions kept plaintext passwords here.
const OLD_CREDENTIALS_KEY = "smart_children_credentials_v1";

export function setAuth(user) {
  if (typeof window === "undefined") return;
  localStorage.setItem(AUTH_KEY, JSON.stringify(user));
  localStorage.removeItem(OLD_CREDENTIALS_KEY);
}

export function getAuth() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch { return null; }
}

export function clearAuth() {
  if (typeof window !== "undefined") localStorage.removeItem(AUTH_KEY);
}
