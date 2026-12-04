"use client";

import { logout } from "../actions/auth";
import { clearAuth } from "../utils/authStorage";

export default function LogoutButton({ className }) {
  return (
    <form action={logout} onSubmit={clearAuth}>
      <button type="submit" className={className}>Log Out</button>
    </form>
  );
}
