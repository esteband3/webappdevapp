"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuth } from "../utils/authStorage";

const links = [
  ["Home", "/caretaker"],
  ["My Children", "/caretaker/children"],
  ["Request Child", "/caretaker/children/add"],
  ["My Profile", "/caretaker/profile"],
];

export default function CaretakerNavBar() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <nav className="bg-red-700 text-white shadow-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4">
        <Link href="/caretaker">
          <h1 className="font-bold">Smart Children</h1>
          <p className="text-xs text-red-100">Caretaker Portal</p>
        </Link>
        <div className="flex flex-wrap items-center gap-1">
          {links.map(([label, href]) => (
            <Link
              key={href}
              href={href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-red-800 ${pathname === href ? "bg-red-800" : ""}`}
            >
              {label}
            </Link>
          ))}
          <button
            onClick={() => {
              clearAuth();
              router.push("/login");
            }}
            className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-red-800"
          >
            Log Out
          </button>
        </div>
      </div>
    </nav>
  );
}
