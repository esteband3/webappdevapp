"use client";

import { logout } from "../controllers/auth";

// Older versions kept data in the browser. Nothing does now, so clear what is left.
function clearOldBrowserData() {
  Object.keys(localStorage)
    .filter((key) => key.startsWith("smart_children_"))
    .forEach((key) => localStorage.removeItem(key));
}

export default function LogoutButton({ className }) {
  return (
    <form action={logout} onSubmit={clearOldBrowserData}>
      <button type="submit" className={className}>Log Out</button>
    </form>
  );
}
