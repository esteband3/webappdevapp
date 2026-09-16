"use client";

const AUTH_KEY = "smart_children_auth_v1";

export const DEMO_ACCOUNTS = {
  admin: { username: "admin", password: "Admin123", role: "admin", name: "Admin", email: "admin@smartchildren.com" },
  staff: { username: "mlopez25", password: "Staff123", role: "staff", name: "Maria Lopez", email: "mlopez@example.com" },
  caretaker: { username: "jsmith10", password: "Care123", role: "caretaker", name: "John Smith", email: "jsmith@example.com" },
};

export function setAuth(user) {
  if (typeof window !== "undefined") localStorage.setItem(AUTH_KEY, JSON.stringify(user));
}
export function getAuth() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(AUTH_KEY) || "null"); } catch { return null; }
}
export function clearAuth() {
  if (typeof window !== "undefined") localStorage.removeItem(AUTH_KEY);
}
