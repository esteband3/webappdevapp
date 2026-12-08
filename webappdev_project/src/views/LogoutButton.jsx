"use client";

import { logout } from "../controllers/auth";

// Older versions kept data in the browser. Nothing does now, so clear what is left.
function clearOldBrowserData() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith("smart_children_"))
    .forEach((key) => localStorage.removeItem(key));
}

// `role` is the area this button is in: "admin", "staff" or "caretaker". Only that sign-in ends.
export default function LogoutButton({ className, role }) {
  return (
    <form action={logout.bind(null, role)} onSubmit={clearOldBrowserData}>
      <button type="submit" className={className}>Log Out</button>
    </form>
  );
}
