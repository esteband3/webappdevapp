"use client";

import { useState, useSyncExternalStore } from "react";
import { setAuth } from "../utils/authStorage";

const subscribe = () => () => {};

// The server has already checked the user. This copies their name and role to
// localStorage for pages that still read it with getAuth(), and renders those
// pages only in the browser. Remove it once every page loads its data from MySQL.
export default function ClientSession({ user, children }) {
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false);
  useState(() => setAuth(user));

  if (!isBrowser) {
    return <main className="min-h-screen bg-slate-50 p-10 text-center text-slate-500">Loading...</main>;
  }
  return <>{children}</>;
}
