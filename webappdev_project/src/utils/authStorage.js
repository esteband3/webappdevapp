"use client";

import { getStoredUsers } from "./userStorage";

const AUTH_KEY = "smart_children_auth_v2";
const CREDENTIALS_KEY = "smart_children_credentials_v1";

export const DEMO_ACCOUNTS = {
  admin: { username: "admin", password: "Admin123", role: "admin", name: "System Administrator", firstName: "System", lastName: "Administrator", email: "admin@smartchildren.com", mustChangePassword: false },
  staff: { username: "mlopez25", password: "Staff123", role: "staff", name: "Maria Lopez", firstName: "Maria", lastName: "Lopez", email: "mlopez@example.com", mustChangePassword: false },
  caretaker: { username: "jsmith10", password: "Care123", role: "caretaker", name: "John Smith", firstName: "John", lastName: "Smith", email: "jsmith@example.com", mustChangePassword: false },
};

function readCredentials() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CREDENTIALS_KEY);
    if (!raw) {
      const initial = [
        { username: DEMO_ACCOUNTS.staff.username, password: DEMO_ACCOUNTS.staff.password, role: "staff", mustChangePassword: false },
        { username: DEMO_ACCOUNTS.caretaker.username, password: DEMO_ACCOUNTS.caretaker.password, role: "caretaker", mustChangePassword: false },
      ];
      localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCredentials(credentials) {
  if (typeof window !== "undefined") {
    localStorage.setItem(CREDENTIALS_KEY, JSON.stringify(credentials));
  }
}

export function registerCredentials(user, temporaryPassword) {
  const credentials = readCredentials().filter((c) => c.username !== user.username);
  credentials.push({
    username: user.username,
    password: temporaryPassword,
    role: user.userType === "Staff Member" ? "staff" : "caretaker",
    mustChangePassword: true,
  });
  saveCredentials(credentials);
}

export function authenticate(username, password) {
  const normalized = username.trim().toLowerCase();

  const admin = DEMO_ACCOUNTS.admin;
  if (normalized === admin.username && password === admin.password) return admin;

  const credentials = readCredentials();
  const credential = credentials.find((c) => c.username.toLowerCase() === normalized && c.password === password);
  if (!credential) return null;

  const users = getStoredUsers();
  const user = users.find((u) => u.username?.toLowerCase() === normalized);
  if (!user || user.status !== "Active") return null;

  return {
    ...user,
    role: credential.role,
    name: `${user.firstName} ${user.lastName}`,
    mustChangePassword: credential.mustChangePassword,
  };
}

export function changePassword(username, newPassword) {
  const credentials = readCredentials();
  const index = credentials.findIndex((c) => c.username.toLowerCase() === username.toLowerCase());
  if (index === -1) {
    credentials.push({
      username: username,
      password: newPassword,
      role: "caretaker",
      mustChangePassword: false,
    });
    saveCredentials(credentials);
    return true;
  }
  credentials[index] = { ...credentials[index], password: newPassword, mustChangePassword: false };
  saveCredentials(credentials);
  return true;
}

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
